<?php

namespace App\Support;

use App\Models\Member;

/**
 * What one member (or a visitor) may receive about another. Models are trimmed to a short list of
 * fields before they are sent to the browser, so private details never leave the server.
 */
class PeerView
{
    private const MEMBER_FIELDS = ['id', 'member_code', 'college_id', 'intake_year', 'college_cadet_no', 'house_name', 'user', 'college', 'profile'];

    private const PROFILE_FIELDS = ['designation', 'organization', 'job_type', 'city', 'country_code', 'industry'];

    /**
     * @param  list<string>  $extraMember
     * @param  list<string>  $extraProfile
     */
    public static function member(?Member $member, ?Member $viewer = null, bool $isConnected = false, array $extraMember = [], array $extraProfile = []): ?Member
    {
        if (! $member) {
            return null;
        }

        self::applyPrivacy($member, $viewer, $isConnected);

        $member->setVisible([...self::MEMBER_FIELDS, ...$extraMember]);
        $member->user?->setVisible(['id', 'name', 'avatar_path']);

        if ($member->relationLoaded('profile')) {
            $member->profile?->setVisible([...self::PROFILE_FIELDS, ...$extraProfile]);
        }

        return $member;
    }

    /**
     * Mask fields the member has not shared with this viewer (private, or connections-only
     * when the viewer is not connected). Members always see their own full record.
     */
    public static function applyPrivacy(Member $m, ?Member $viewer, bool $isConnected): void
    {
        if ($viewer && $m->id === $viewer->id) {
            return;
        }

        $privacy = $m->privacySettings->pluck('visibility', 'field_key')->toArray();
        $hidden = fn (string $key): bool => isset($privacy[$key])
            && ($privacy[$key] === 'private' || ($privacy[$key] === 'connections' && ! $isConnected));

        if ($hidden('photo') && $m->user) {
            $m->user->avatar_path = null;
        }

        $profile = $m->relationLoaded('profile') ? $m->profile : null;
        if (! $profile) {
            return;
        }

        if (($privacy['organization'] ?? null) === 'private') {
            $profile->organization = 'Confidential';
        }
        if ($hidden('designation')) {
            $profile->designation = null;
        }
        if ($hidden('country')) {
            $profile->setAttribute('country_code', null);
        }
        if ($hidden('city')) {
            $profile->city = null;
        }
        if ($hidden('linkedin')) {
            $profile->linkedin_url = null;
        }
        if ($hidden('whatsapp')) {
            $profile->whatsapp_no = null;
        }
    }
}
