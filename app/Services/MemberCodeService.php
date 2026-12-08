<?php

namespace App\Services;

use App\Models\Member;

class MemberCodeService
{
    /** Universal intake year shared by every CC Intake 97 member. */
    public const UNIVERSAL_INTAKE = 97;

    /**
     * Build the membership ID, e.g. "CCR 97 23 1092":
     * college abbreviation, universal intake year (97), college-specific intake number, cadet number.
     *
     * Returns null when any component is missing.
     */
    public static function format(Member $member): ?string
    {
        $member->load('college');
        $college = $member->college;
        $cadetNo = trim((string) $member->college_cadet_no);

        if (! $college || ! $college->short_name || ! $college->intake_number || $cadetNo === '') {
            return null;
        }

        return sprintf('%s %d %d %s', strtoupper($college->short_name), self::UNIVERSAL_INTAKE, $college->intake_number, $cadetNo);
    }

    /**
     * Membership ID for a member. Falls back to the legacy sequential code (M97-0001) while the
     * college intake number or cadet number is unknown, or if the formatted ID is already taken.
     */
    public static function generate(Member $member): string
    {
        $code = self::format($member);

        if ($code !== null && ! Member::where('member_code', $code)->where('id', '!=', $member->id)->exists()) {
            return $code;
        }

        return SequenceService::next('member_code');
    }
}
