<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Business;
use App\Models\College;
use App\Models\Committee;
use App\Models\Event;
use App\Models\Member;
use App\Support\PeerView;
use App\Support\WebsiteCmsData;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        // All colleges are listed on the homepage (with their crests); the
        // participation flag only drives the headline metric.
        $colleges = College::withCount('members')
            ->with('houses')
            ->orderBy('display_order')
            ->get();

        $featuredEvents = Event::with('category')
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->where('starts_on', '>=', now()->toDateString())
            ->orderBy('starts_on')
            ->limit(3)
            ->get();

        $latestArticles = Article::with('category')
            ->where('status', 'published')
            ->latest('published_at')
            ->limit(4)
            ->get();

        $executiveCommittee = Committee::with(['members.member.user', 'members.member.college', 'members.member.privacySettings'])
            ->with(['members' => fn ($query) => $query->whereHas('member')])
            ->where('status', 'active')
            ->orderBy('display_order')
            ->first();

        $businesses = Business::with(['industry', 'category', 'owner.college', 'owner.user', 'owner.privacySettings'])
            ->whereHas('owner')
            ->where('status', 'approved')
            ->limit(4)
            ->get();

        $executiveCommittee?->members->each(fn ($cm) => PeerView::member($cm->member));
        $businesses->each(fn (Business $b) => PeerView::member($b->owner));

        $metrics = [
            'total_members' => Member::count(),
            'verified_members' => Member::where('verification_status', 'verified')->count(),
            'total_colleges' => $colleges->where('is_participating', true)->count(),
            'intake_year' => 1997,
        ];

        return Inertia::render('welcome', [
            'colleges' => $colleges,
            'events' => $featuredEvents,
            'articles' => $latestArticles,
            'committee' => $executiveCommittee,
            'businesses' => $businesses,
            'metrics' => $metrics,
            ...WebsiteCmsData::forLanding(),
        ]);
    }
}
