<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ScopesPhotosToCollege;
use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\GalleryItem;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    use ScopesPhotosToCollege;

    public function index(Request $request): Response
    {
        $ownCollegeId = $this->ownCollegeId($request);
        $query = $this->visibleItems($request);

        $college = $ownCollegeId === null ? (string) $request->input('college', '') : '';
        if ($college === 'none') {
            $query->whereNull('college_id');
        } elseif (ctype_digit($college)) {
            $query->where('college_id', (int) $college);
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('place_label', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        $status = in_array($request->input('status'), ['shown', 'hidden'], true) ? $request->input('status') : 'all';
        if ($status !== 'all') {
            $query->where('is_active', $status === 'shown');
        }

        $perPage = in_array((int) $request->input('per_page', 20), [10, 20, 50, 100])
            ? (int) $request->input('per_page', 20)
            : 20;

        $items = $query->orderBy('display_order')->orderBy('id')->paginate($perPage)->withQueryString();

        return Inertia::render('admin/gallery/index', [
            'items' => $items,
            'colleges' => $this->collegeOptions(GalleryItem::class, $ownCollegeId),
            'ownCollegeId' => $ownCollegeId,
            'maxPerCollege' => GalleryItem::MAX_PER_COLLEGE,
            'nextOrder' => min(999, (int) GalleryItem::max('display_order') + 1),
            // Totals for everything this user manages, whatever is filtered.
            'stats' => [
                'total' => $this->visibleItems($request)->count(),
                'shown' => $this->visibleItems($request)->where('is_active', true)->count(),
            ],
            'filters' => [
                'status' => $status,
                'college' => $college,
                'search' => $request->input('search', ''),
                'category' => $request->input('category', ''),
                'per_page' => (string) $perPage,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validated($request, imageRequired: true);
        $collegeId = $this->targetCollegeId($request, $validated);

        $item = DB::transaction(function () use ($request, $validated, $collegeId) {
            $this->ensureRoomFor(GalleryItem::class, $collegeId);

            return GalleryItem::create([
                ...$this->attributes($request, $validated, $collegeId),
                'image_path' => $this->storeImage($request),
            ]);
        });

        AuditLog::log('gallery.created', 'gallery', $item->id, null, ['title' => $item->title]);

        return back()->with('success', 'Gallery photo added.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $item = $this->visibleItems($request)->findOrFail($id);
        $validated = $this->validated($request, imageRequired: false);
        $collegeId = $this->targetCollegeId($request, $validated, $item->college_id);

        DB::transaction(function () use ($request, $validated, $collegeId, $item) {
            if ($collegeId !== $item->college_id) {
                $this->ensureRoomFor(GalleryItem::class, $collegeId);
            }

            $previousPath = $item->image_path;
            $item->fill($this->attributes($request, $validated, $collegeId));

            if ($request->hasFile('image')) {
                $item->image_path = $this->storeImage($request);
                $this->deleteImage($previousPath);
            }

            $item->save();
        });

        AuditLog::log('gallery.updated', 'gallery', $item->id, null, ['title' => $item->title]);

        return back()->with('success', 'Gallery photo updated.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $item = $this->visibleItems($request)->findOrFail($id);
        $this->deleteImage($item->image_path);
        $title = $item->title;
        $item->delete();

        AuditLog::log('gallery.deleted', 'gallery', $id, ['title' => $title], null);

        return back()->with('success', 'Gallery photo deleted.');
    }

    /** @return Builder<GalleryItem> */
    private function visibleItems(Request $request): Builder
    {
        $ownCollegeId = $this->ownCollegeId($request);

        return GalleryItem::query()->when($ownCollegeId, fn (Builder $q) => $q->where('college_id', $ownCollegeId));
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, bool $imageRequired): array
    {
        return $request->validate([
            'title' => 'required|string|max:160',
            'college_id' => 'nullable|integer|exists:colleges,id',
            'place_label' => 'nullable|string|max:60',
            'category' => 'required|in:campus_life,reunion,events',
            'display_order' => 'required|integer|min:0|max:999',
            'is_active' => 'boolean',
            'image' => [$imageRequired ? 'required' : 'nullable', 'image', 'max:5120'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributes(Request $request, array $validated, ?int $collegeId): array
    {
        return [
            'title' => $validated['title'],
            'college_id' => $collegeId,
            'place_label' => $this->placeLabel($collegeId, $validated['place_label'] ?? null),
            'category' => $validated['category'],
            'display_order' => $validated['display_order'],
            'is_active' => $request->boolean('is_active', true),
        ];
    }

    private function storeImage(Request $request): string
    {
        $path = $request->file('image')->store('cms/gallery', 'public');
        if ($path === false) {
            throw new \RuntimeException('The uploaded image could not be stored.');
        }

        return $path;
    }

    private function deleteImage(?string $path): void
    {
        if ($path && ! str_starts_with($path, '/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
