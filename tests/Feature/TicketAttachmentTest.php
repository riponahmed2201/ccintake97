<?php

namespace Tests\Feature;

use App\Models\SupportTicket;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TicketAttachmentTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role): User
    {
        $user = User::factory()->create(['account_status' => 'active']);
        $user->assignRole($role);

        return $user;
    }

    public function test_images_are_private_to_the_owner_and_admins(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('local');
        $owner = $this->user('regular_member');
        $data = ['category' => 'technical', 'subject' => 'Broken page', 'message' => 'See images', 'priority' => 'medium'];

        $this->actingAs($owner)->post('/member/tickets', $data + ['attachments' => [
            UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.png'),
        ]])->assertSessionHasNoErrors();

        $ticket = SupportTicket::sole();
        $message = $ticket->messages()->sole();
        $this->assertCount(2, $message->attachments);
        Storage::disk('local')->assertExists($message->attachments);

        $url = "tickets/{$ticket->id}/attachments/{$message->id}/1";
        $this->get("/member/{$url}")->assertOk();
        $this->get("/member/tickets/{$ticket->id}/attachments/{$message->id}/9")->assertNotFound();
        $this->actingAs($this->user('regular_member'))->get("/member/{$url}")->assertNotFound();
        $this->actingAs($this->user('regular_member'))->get("/admin/{$url}")->assertForbidden();
        $this->actingAs($this->user('super_admin'))->get("/admin/{$url}")->assertOk();
    }

    public function test_bad_files_and_too_many_files_are_refused(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('local');
        $data = ['category' => 'technical', 'subject' => 'x', 'message' => 'y', 'priority' => 'medium'];
        $this->actingAs($this->user('regular_member'));

        $this->post('/member/tickets', $data + ['attachments' => [UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')]])
            ->assertSessionHasErrors('attachments.0');
        $this->post('/member/tickets', $data + ['attachments' => array_map(fn ($i) => UploadedFile::fake()->image("{$i}.jpg"), range(1, 6))])
            ->assertSessionHasErrors('attachments');
        $this->assertSame(0, SupportTicket::count());
    }

    public function test_internal_notes_are_not_sent_to_the_member(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $owner = $this->user('regular_member');
        $ticket = SupportTicket::create(['ticket_no' => 'T-1', 'user_id' => $owner->id, 'category' => 'general', 'subject' => 's']);
        $ticket->messages()->create(['sender_id' => $owner->id, 'message' => 'hello']);
        $ticket->messages()->create(['sender_id' => $owner->id, 'message' => 'secret note', 'is_internal_note' => true]);

        $messages = $this->actingAs($owner)->get("/member/tickets/{$ticket->id}")->viewData('page')['props']['ticket']['messages'];

        $this->assertSame(['hello'], array_column($messages, 'message'));
    }

    public function test_a_reply_reopens_a_resolved_ticket_but_a_closed_one_takes_none(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $owner = $this->user('regular_member');
        $ticket = SupportTicket::create(['ticket_no' => 'T-2', 'user_id' => $owner->id, 'category' => 'general', 'subject' => 's', 'status' => 'resolved']);
        $this->actingAs($owner);

        $this->post("/member/tickets/{$ticket->id}/reply", ['message' => 'still broken'])->assertSessionHasNoErrors();
        $this->assertSame('open', $ticket->refresh()->status);

        $ticket->update(['status' => 'closed']);
        $this->post("/member/tickets/{$ticket->id}/reply", ['message' => 'again'])->assertSessionHasErrors('message');
        $this->assertSame('closed', $ticket->refresh()->status);
        $this->assertSame(1, $ticket->messages()->count());
    }

    public function test_a_reply_can_carry_images_and_sender_details_stay_private(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('local');
        $owner = $this->user('regular_member');
        $admin = $this->user('super_admin');
        $ticket = SupportTicket::create(['ticket_no' => 'T-3', 'user_id' => $owner->id, 'category' => 'general', 'subject' => 's']);
        $ticket->messages()->create(['sender_id' => $admin->id, 'message' => 'hi']);
        $this->actingAs($owner);

        $this->post("/member/tickets/{$ticket->id}/reply", ['message' => 'look', 'attachments' => [UploadedFile::fake()->image('a.jpg')]])
            ->assertSessionHasNoErrors();

        $messages = $this->get("/member/tickets/{$ticket->id}")->viewData('page')['props']['ticket']['messages'];
        $this->assertCount(1, $messages[1]['attachments']);
        $this->assertArrayNotHasKey('email', $messages[0]['sender']);
    }

    public function test_a_members_reply_hands_a_waiting_ticket_back_to_the_admins(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $owner = $this->user('regular_member');
        $ticket = SupportTicket::create(['ticket_no' => 'T-4', 'user_id' => $owner->id, 'category' => 'general', 'subject' => 's', 'status' => 'waiting_member']);
        $this->actingAs($owner);

        $this->post("/member/tickets/{$ticket->id}/reply", ['message' => 'here it is'])->assertSessionHasNoErrors();
        $this->assertSame('open', $ticket->refresh()->status);

        // Work already under way stays that way.
        $ticket->update(['status' => 'in_progress']);
        $this->post("/member/tickets/{$ticket->id}/reply", ['message' => 'one more thing']);
        $this->assertSame('in_progress', $ticket->refresh()->status);
    }
}
