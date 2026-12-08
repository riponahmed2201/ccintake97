<?php

namespace Tests\Feature;

use App\Mail\ContactInquiryReceived;
use App\Models\ContactInquiry;
use App\Models\SystemSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicContactTest extends TestCase
{
    use RefreshDatabase;

    public function test_contact_inquiry_is_stored_and_emailed(): void
    {
        Mail::fake();

        $response = $this->post('/contact', [
            'name' => 'Test Batchmate',
            'email' => 'batchmate@example.test',
            'subject' => 'Membership question',
            'message' => 'How do I verify my cadet number?',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_inquiries', 1);
        $inquiry = ContactInquiry::first();
        $this->assertSame('batchmate@example.test', $inquiry->email);
        Mail::assertSent(ContactInquiryReceived::class, fn ($mail) => $mail->inquiry->is($inquiry));
    }

    public function test_contact_requires_valid_fields(): void
    {
        $response = $this->post('/contact', []);

        $response->assertSessionHasErrors(['name', 'email', 'subject', 'message']);
        $this->assertDatabaseCount('contact_inquiries', 0);
    }

    public function test_filled_honeypot_is_silently_dropped(): void
    {
        Mail::fake();

        $this->post('/contact', [
            'name' => 'Bot',
            'email' => 'bot@example.test',
            'subject' => 'Cheap pills',
            'message' => 'Buy now',
            'website' => 'http://spam.example',
        ])->assertRedirect();

        $this->assertDatabaseCount('contact_inquiries', 0);
        Mail::assertNothingSent();
    }

    public function test_messages_go_to_the_address_shown_on_the_site(): void
    {
        Mail::fake();
        SystemSetting::set('contact_email', 'desk@intake97.test');

        $this->get('/contact')->assertInertia(fn (Assert $page) => $page->where('site.email', 'desk@intake97.test'));

        $this->post('/contact', [
            'name' => 'Test Batchmate',
            'email' => 'batchmate@example.test',
            'subject' => 'Hello',
            'message' => 'Hi there',
        ]);

        Mail::assertSent(ContactInquiryReceived::class, fn ($mail) => $mail->hasTo('desk@intake97.test'));
    }

    public function test_site_contact_falls_back_to_defaults_when_unset(): void
    {
        $this->get('/contact')->assertInertia(fn (Assert $page) => $page
            ->where('site.email', 'secretariat@intake97.com')
            ->has('site.phone')
            ->has('site.hours'));
    }
}
