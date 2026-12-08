<?php

namespace App\Console\Commands;

use App\Models\Member;
use App\Services\MemberCodeService;
use Illuminate\Console\Command;

class RegenerateMemberCodes extends Command
{
    protected $signature = 'members:regenerate-codes {--dry-run : List the changes without saving them}';

    protected $description = 'Convert legacy sequential member codes (M97-0001) to the CCR 97 23 1092 format where college intake number and cadet number are known';

    public function handle(): int
    {
        $changed = 0;

        Member::with('college')
            ->where('member_code', 'like', 'M97-%')
            ->each(function (Member $member) use (&$changed) {
                $code = MemberCodeService::format($member);

                if ($code === null || Member::where('member_code', $code)->where('id', '!=', $member->id)->exists()) {
                    return;
                }

                $this->line("{$member->member_code} -> {$code}");

                if (! $this->option('dry-run')) {
                    $member->update(['member_code' => $code]);
                }

                $changed++;
            });

        $this->info(($this->option('dry-run') ? 'Would update ' : 'Updated ').$changed.' member code(s).');

        return self::SUCCESS;
    }
}
