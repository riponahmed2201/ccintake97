<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\College;
use App\Models\Member;
use App\Models\MemberConnection;
use App\Models\ProfessionCategory;
use App\Support\PeerView;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DirectoryController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user()->member;

        if (! $viewer || $viewer->verification_status !== 'verified') {
            abort(403, 'Alumni directory access requires a verified 1997 intake membership.');
        }

        $query = Member::with(['user', 'college', 'profile.industry', 'privacySettings'])
            ->where('verification_status', 'verified')
            ->where('membership_status', 'approved');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"))
                    ->orWhere('member_code', 'like', "%{$search}%")
                    ->orWhereHas('profile', function ($pq) use ($search) {
                        $pq->where('designation', 'like', "%{$search}%")
                            ->orWhere('organization', 'like', "%{$search}%")
                            ->orWhere('city', 'like', "%{$search}%");
                    });
            });
        }

        if ($collegeId = $request->input('college_id')) {
            $query->where('college_id', $collegeId);
        }

        if ($profession = $request->input('profession')) {
            $query->whereHas('profile', fn ($q) => $q->where('job_type', $profession));
        }

        if ($country = $request->input('country')) {
            $query->whereHas('profile', fn ($q) => $q->where('country_code', $country));
        }

        $members = $query->paginate(12)->withQueryString();

        // Get connected member IDs for the viewer
        $connectedMemberIds = MemberConnection::where(function ($q) use ($viewer) {
            $q->where('requester_id', $viewer->id)->orWhere('addressee_id', $viewer->id);
        })->where('status', 'accepted')
            ->get()
            ->map(fn ($c) => $c->requester_id === $viewer->id ? $c->addressee_id : $c->requester_id)
            ->toArray();

        // Apply privacy masking to each member
        $members->getCollection()->transform(function ($m) use ($viewer, $connectedMemberIds) {
            $isConnected = in_array($m->id, $connectedMemberIds);
            $m->setAttribute('is_connected', $isConnected);
            PeerView::member($m, $viewer, $isConnected, ['is_connected']);

            return $m;
        });

        $colleges = College::where('is_participating', true)->orderBy('display_order')->get(['id', 'name', 'short_name', 'display_order']);

        return Inertia::render('member/directory/index', [
            'members' => $members,
            'colleges' => $colleges,
            'professions' => ProfessionCategory::options(),
            'filters' => $request->only(['search', 'college_id', 'profession', 'country']),
        ]);
    }

    /**
     * The member's own college and the batchmates from it. Like the directory, the list of
     * members is for verified members only; anyone else sees the college and a notice.
     */
    public function myCollege(Request $request): Response
    {
        $viewer = $request->user()->member;
        $college = $viewer?->college;
        $canSeeMembers = $viewer?->verification_status === 'verified';
        $search = trim((string) $request->input('search'));
        $members = null;

        if ($college && $canSeeMembers) {
            $connectedIds = MemberConnection::where('status', 'accepted')
                ->where(fn ($q) => $q->where('requester_id', $viewer->id)->orWhere('addressee_id', $viewer->id))
                ->get()
                ->map(fn ($c) => $c->requester_id === $viewer->id ? $c->addressee_id : $c->requester_id)
                ->all();

            $members = Member::with(['user', 'profile', 'privacySettings'])
                ->where('college_id', $college->id)
                ->where('verification_status', 'verified')
                ->where('membership_status', 'approved')
                ->when($search !== '', fn ($query) => $query->where(fn ($q) => $q
                    ->whereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('profile', fn ($p) => $p->where('cadet_name', 'like', "%{$search}%"))
                    ->orWhere('college_cadet_no', 'like', "%{$search}%")))
                ->orderBy('college_cadet_no')
                ->orderBy('id')
                ->paginate(24)
                ->withQueryString()
                // Only what the cards show leaves the server.
                ->through(function (Member $m) use ($viewer, $connectedIds): array {
                    PeerView::applyPrivacy($m, $viewer, in_array($m->id, $connectedIds));

                    return [
                        'id' => $m->id,
                        'is_me' => $m->id === $viewer->id,
                        'name' => $m->user?->name,
                        'avatar_path' => $m->user?->avatar_path,
                        'cadet_name' => $m->profile?->cadet_name,
                        'cadet_no' => $m->college_cadet_no,
                        'house_name' => $m->house_name,
                        'designation' => $m->profile?->designation,
                        'organization' => $m->profile?->organization,
                    ];
                });
        }

        return Inertia::render('member/my-college', [
            'college' => $college?->only(['id', 'name', 'short_name', 'location', 'established_year', 'logo_url']),
            'members' => $members,
            'canSeeMembers' => $canSeeMembers,
            'search' => $search,
        ]);
    }

    public function show(Request $request, int $id): Response
    {
        $viewer = $request->user()->member;

        if (! $viewer || $viewer->verification_status !== 'verified') {
            abort(403, 'Alumni directory access requires a verified 1997 intake membership.');
        }

        $member = Member::with(['user', 'college', 'profile.industry', 'privacySettings', 'businesses', 'mentorshipProfile'])
            ->where('verification_status', 'verified')
            ->where('membership_status', 'approved')
            ->findOrFail($id);

        $isConnected = false;
        $connectionStatus = null;
        $conn = MemberConnection::where(function ($q) use ($viewer, $member) {
            $q->where('requester_id', $viewer->id)->where('addressee_id', $member->id);
        })->orWhere(function ($q) use ($viewer, $member) {
            $q->where('requester_id', $member->id)->where('addressee_id', $viewer->id);
        })->first();

        if ($conn) {
            $connectionStatus = $conn->status;
            $isConnected = $conn->status === 'accepted';
        }

        PeerView::member(
            $member,
            $viewer,
            $isConnected,
            ['businesses', 'mentorshipProfile'],
            ['cadet_name', 'blood_group', 'whatsapp_no', 'linkedin_url', 'website_url', 'professional_bio'],
        );
        $member->setRelation('businesses', $member->businesses->where('status', 'approved')->values());

        return Inertia::render('member/directory/show', [
            'member' => $member,
            'isConnected' => $isConnected,
            'connectionStatus' => $connectionStatus,
        ]);
    }
}
