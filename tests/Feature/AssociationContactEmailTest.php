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
}
