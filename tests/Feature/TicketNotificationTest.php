<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\SupportTicket;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TicketNotificationTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role): User
    {
        $user = User::factory()->create(['account_status' => 'active']);
        $user->assignRole($role);

        return $user;
    }

    /** @return list<string> */
    private function messagesFor(User $user): array
    {
        return DB::table('notifications')->where('notifiable_id', $user->id)->pluck('data')
            ->map(fn (string $data) => json_decode($data, true)['message'])->all();
    }

    public function test_both_sides_hear_about_what_the_other_does(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $member = $this->user('regular_member');
        $admin = $this->user('super_admin');

        $this->actingAs($member)->post('/member/tickets', ['category' => 'general', 'subject' => 'Help', 'message' => 'm', 'priority' => 'medium']);
        $ticket = SupportTicket::sole();
        $this->post("/member/tickets/{$ticket->id}/reply", ['message' => 'more']);
        $this->assertCount(2, $this->messagesFor($admin));
        $this->assertSame([], $this->messagesFor($member));

        $this->actingAs($admin)->post("/admin/tickets/{$ticket->id}/reply", ['message' => 'secret', 'is_internal_note' => true]);
        $this->assertSame([], $this->messagesFor($member));
        $this->post("/admin/tickets/{$ticket->id}/reply", ['message' => 'answer']);
        $this->put("/admin/tickets/{$ticket->id}/status", ['status' => 'resolved']);
        $this->put("/admin/tickets/{$ticket->id}/status", ['status' => 'resolved']);
        $this->assertCount(2, $this->messagesFor($member));
        $this->assertCount(2, $this->messagesFor($admin));
    }

    public function test_opening_a_notification_marks_it_read_and_only_its_owner_can(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $member = $this->user('regular_member');
        $admin = $this->user('super_admin');
        $this->actingAs($member)->post('/member/tickets', ['category' => 'general', 'subject' => 'Help', 'message' => 'm', 'priority' => 'medium']);
        $id = DB::table('notifications')->where('notifiable_id', $admin->id)->value('id');

        $this->post("/member/notifications/{$id}/open")->assertNotFound();

        $this->actingAs($admin)->get('/admin/notifications')->assertOk();
        $this->post("/admin/notifications/{$id}/open")->assertRedirect('/admin/tickets/'.SupportTicket::sole()->id);
        $this->assertNotNull(DB::table('notifications')->where('id', $id)->value('read_at'));
    }

    public function test_a_resolved_ticket_closes_after_seven_quiet_days(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $member = $this->user('regular_member');
        $admin = $this->user('super_admin');
        $make = fn (string $no) => SupportTicket::create(['ticket_no' => $no, 'user_id' => $member->id, 'category' => 'general', 'subject' => 's', 'status' => 'resolved']);
        [$quiet, $reopened, $answered] = [$make('A-1'), $make('A-2'), $make('A-3')];
        $this->assertNotNull($quiet->closes_at);

        $this->travel(5)->days();
        $this->actingAs($member)->post("/member/tickets/{$reopened->id}/reply", ['message' => 'still']);
        $this->actingAs($admin)->post("/admin/tickets/{$answered->id}/reply", ['message' => 'one more tip']);
        $this->artisan('tickets:close-resolved');
        $this->assertSame('resolved', $quiet->refresh()->status);

        $this->travel(3)->days();
        $this->artisan('tickets:close-resolved');
        $this->assertSame('closed', $quiet->refresh()->status);
        $this->assertSame('open', $reopened->refresh()->status);
        $this->assertNull($reopened->closes_at);
        $this->assertSame('resolved', $answered->refresh()->status);
    }

    public function test_the_admin_sees_who_raised_the_ticket(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $member = $this->user('regular_member');
        $record = Member::create(['user_id' => $member->id, 'college_cadet_no' => '1001', 'intake_year' => 1997, 'membership_status' => 'pending', 'verification_status' => 'unverified']);
        $record->profile()->create(['cadet_name' => 'Rahim']);
        $ticket = SupportTicket::create(['ticket_no' => 'B-1', 'user_id' => $member->id, 'category' => 'general', 'subject' => 's']);

        $props = $this->actingAs($this->user('super_admin'))->get("/admin/tickets/{$ticket->id}")->assertOk()->viewData('page')['props'];

        $this->assertSame(['Rahim', '1001'], [$props['member']['cadet_name'], $props['member']['cadet_no']]);
        $this->assertSame(1, $props['ticketCount']);
    }

    public function test_an_admin_can_open_a_ticket_for_a_member(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $member = $this->user('regular_member');
        $record = Member::create(['user_id' => $member->id, 'intake_year' => 1997, 'membership_status' => 'pending', 'verification_status' => 'unverified']);
        $admin = $this->user('super_admin');
        $data = ['member_id' => $record->id, 'category' => 'general', 'priority' => 'high', 'subject' => 'Called us', 'message' => 'Noted from a call'];

        $this->actingAs($member)->post('/admin/tickets', $data)->assertForbidden();
        $this->actingAs($admin)->post('/admin/tickets', [...$data, 'member_id' => ''])->assertSessionHasErrors('member_id');
        $this->post('/admin/tickets', $data)->assertSessionHasNoErrors();

        $ticket = SupportTicket::sole();
        $this->assertSame([$member->id, 'high', $admin->id], [$ticket->user_id, $ticket->priority, $ticket->messages()->sole()->sender_id]);
        $this->assertCount(1, $this->messagesFor($member));
        $this->actingAs($member)->get("/member/tickets/{$ticket->id}")->assertOk();
    }
}
