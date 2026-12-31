<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Support\PublicUrl;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IdCardController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if (! $user->member) {
            return redirect()->route('member.dashboard')->with('info', 'Digital Alumni ID is only available for alumni member accounts.');
        }

        $member = $user->member->load(['user', 'college', 'profile.industry']);

        return Inertia::render('member/id-card', [
            'member' => $member,
            'photoUrl' => $user->avatar_path ? PublicUrl::asset('storage/'.ltrim($user->avatar_path, '/')) : null,
            'qrImage' => $this->qrImage($this->qrText($member)),
        ]);
    }

    /** Plain text, so any phone camera shows it on scan without a network. */
    private function qrText(Member $member): string
    {
        $lines = [
            'INTAKE97 ALUMNI ID',
            'College Name: '.($member->college->name ?? '-'),
            'Cadet Name: '.($member->profile->cadet_name ?? '-'),
            'Cadet No: '.($member->college_cadet_no ?: '-'),
            'House: '.($member->house_name ?: '-'),
            'Member No: '.($member->member_code ?: '-'),
        ];

        // An unverified card must not read like a verified one.
        if ($member->verification_status !== 'verified') {
            $lines[] = 'Status: NOT VERIFIED';
        }

        return implode("\n", $lines);
    }

    private function qrImage(string $text): string
    {
        $svg = (new Writer(new ImageRenderer(new RendererStyle(240, 1), new SvgImageBackEnd)))
            ->writeString($text, 'UTF-8');

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
