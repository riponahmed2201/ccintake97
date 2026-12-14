<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\User;
use App\Services\MemberCodeService;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MemberCodeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
    }

    private function member(string $short, ?string $cadetNo, ?string $code = null): Member
    {
        return Member::create([
            'user_id' => User::factory()->create()->id,
            'college_id' => College::where('short_name', $short)->value('id'),
            'college_cadet_no' => $cadetNo,
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
            'member_code' => $code,
        ]);
    }

    public function test_code_uses_college_universal_intake_college_intake_and_cadet_number(): void
    {
        College::where('short_name', 'CCR')->update(['intake_number' => 23]);

        $this->assertSame('CCR 97 23 1092', MemberCodeService::generate($this->member('CCR', '1092')));
    }

    public function test_falls_back_to_sequence_when_intake_number_or_cadet_number_missing(): void
    {
        College::where('short_name', 'CCR')->update(['intake_number' => null]);
        $this->assertStringStartsWith('M97-', MemberCodeService::generate($this->member('CCR', '1092')));

        College::where('short_name', 'CCR')->update(['intake_number' => 23]);
        $this->assertStringStartsWith('M97-', MemberCodeService::generate($this->member('CCR', null)));
    }

    public function test_duplicate_formatted_code_falls_back_to_sequence(): void
    {
        College::where('short_name', 'CCR')->update(['intake_number' => 23]);
        $this->member('CCR', '1092', 'CCR 97 23 1092');

        $this->assertStringStartsWith('M97-', MemberCodeService::generate($this->member('CCR', '1092')));
    }

    public function test_regenerate_command_converts_legacy_codes(): void
    {
        College::where('short_name', 'CCR')->update(['intake_number' => 23]);
        College::where('short_name', 'FCC')->update(['intake_number' => null]);
        $ready = $this->member('CCR', '1092', 'M97-0001');
        $notReady = $this->member('FCC', '55', 'M97-0002');

        $this->artisan('members:regenerate-codes')->assertSuccessful();

        $this->assertSame('CCR 97 23 1092', $ready->fresh()->member_code);
        $this->assertSame('M97-0002', $notReady->fresh()->member_code);
    }
}
