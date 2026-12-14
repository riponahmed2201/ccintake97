<?php

namespace Tests\Feature;

use App\Models\SystemSetting;
use App\Support\SiteContact;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AssociationContactEmailTest extends TestCase
{
    use RefreshDatabase;

    private function runMigration(): void
    {
        (require database_path('migrations/2026_12_14_190000_set_association_contact_email.php'))->up();
    }

    public function test_placeholder_contact_email_is_replaced(): void
    {
        SystemSetting::set('contact_email', 'contact@intake97.com', 'general');

        $this->runMigration();

        $this->assertSame('ccintake97@gmail.com', DB::table('system_settings')->where('key', 'contact_email')->value('value'));
    }

    public function test_an_address_set_by_an_admin_is_kept(): void
    {
        SystemSetting::set('contact_email', 'desk@example.org', 'general');

        $this->runMigration();

        $this->assertSame('desk@example.org', DB::table('system_settings')->where('key', 'contact_email')->value('value'));
    }

    public function test_site_uses_the_association_address_by_default(): void
    {
        DB::table('system_settings')->where('key', 'contact_email')->delete();

        $this->assertSame('ccintake97@gmail.com', SiteContact::email());
    }

    public function test_placeholder_office_address_is_cleared_but_a_real_one_is_kept(): void
    {
        $run = fn () => (require database_path('migrations/2026_12_14_200000_clear_placeholder_office_address.php'))->up();

        SystemSetting::set('office_address', 'Intake 97 Secretariat, Dhaka, Bangladesh', 'general');
        $run();
        $this->assertSame('', DB::table('system_settings')->where('key', 'office_address')->value('value'));
        $this->assertSame('', SiteContact::get()['address']);

        SystemSetting::set('office_address', 'House 5, Road 3, Dhanmondi', 'general');
        $run();
        $this->assertSame('House 5, Road 3, Dhanmondi', SiteContact::get()['address']);
    }

    public function test_phone_numbers_are_split_and_the_placeholder_is_replaced(): void
    {
        SystemSetting::set('contact_phone', '+880 1711 000097', 'general');
        (require database_path('migrations/2026_12_14_210000_set_association_phone_numbers.php'))->up();

        $this->assertSame(['01817181781', '01926662227'], SiteContact::get()['phones']);

        SystemSetting::set('contact_phone', '01700000000', 'general');
        (require database_path('migrations/2026_12_14_210000_set_association_phone_numbers.php'))->up();

        $this->assertSame(['01700000000'], SiteContact::get()['phones']);
    }

    public function test_placeholder_helpline_hours_are_cleared_but_real_hours_are_kept(): void
    {
        $run = fn () => (require database_path('migrations/2026_12_14_220000_clear_placeholder_helpline_hours.php'))->up();

        SystemSetting::set('contact_hours', 'Sun – Thu · 10:00 – 18:00 (Dhaka time)', 'general');
        $run();
        $this->assertSame('', SiteContact::get()['hours']);

        SystemSetting::set('contact_hours', 'Every day 9–5', 'general');
        $run();
        $this->assertSame('Every day 9–5', SiteContact::get()['hours']);
    }
}
