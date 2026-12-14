<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\College;
use App\Models\Committee;
use App\Models\GalleryItem;
use App\Models\StoryPhoto;
use Illuminate\Database\Eloquent\Collection;
use Inertia\Inertia;
use Inertia\Response;

class MarketingPageController extends Controller
{
    public function about(): Response
    {
        return Inertia::render('public/marketing', [
            'page' => 'about',
            'colleges' => $this->collegeList(),
            'storyPhotos' => StoryPhoto::forSite(),
        ]);
    }

    public function colleges(): Response
    {
        return Inertia::render('public/marketing', [
            'page' => 'colleges',
            'colleges' => $this->collegeList(),
        ]);
    }

    public function committee(): Response
    {
        return Inertia::render('public/marketing', [
            'page' => 'committee',
            'colleges' => $this->collegeList(),
            'committee' => $this->executiveCommittee(),
        ]);
    }

    public function welfare(): Response
    {
        return Inertia::render('public/marketing', [
            'page' => 'welfare',
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('public/marketing', [
            'page' => 'contact',
        ]);
    }

    public function gallery(): Response
    {
        $items = GalleryItem::where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('id')
            ->get()
            ->map(fn (GalleryItem $g) => [
                'id' => $g->id,
                'title' => $g->title,
                'place_label' => $g->place_label,
                'category' => $g->category,
                'image_url' => $g->image_url,
            ])
            ->values();

        return Inertia::render('public/gallery', [
            'items' => $items,
        ]);
    }

    /** @return Collection<int, College> */
    private function collegeList()
    {
        return College::withCount('members')
            ->with('houses')
            ->orderBy('display_order')
            ->get();
    }

    private function executiveCommittee(): ?Committee
    {
        return Committee::with(['members.member.user', 'members.member.college'])
            ->where('status', 'active')
            ->orderBy('display_order')
            ->first();
    }
}
