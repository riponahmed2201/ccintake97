<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ScopesPhotosToCollege;
use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\StoryPhoto;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class StoryPhotoController extends Controller
{
    use ScopesPhotosToCollege;

    public function index(Request $request): Response
    {
        $ownCollegeId = $this->ownCollegeId($request);

        return Inertia::render('admin/story-photos/index', [
            'colleges' => $this->collegeOptions(StoryPhoto::class, $ownCollegeId),
            'ownCollegeId' => $ownCollegeId,
            'maxPerCollege' => StoryPhoto::MAX_PER_COLLEGE,
            'nextOrder' => min(999, (int) StoryPhoto::max('display_order') + 1),
            'photos' => $this->visiblePhotos($request)->ordered()->get()->map(fn (StoryPhoto $p): array => [
                ...$p->toArray(),
                'file_missing' => ! $p->fileExists(),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:160',
            'college_id' => 'nullable|integer|exists:colleges,id',
            'place_label' => 'nullable|string|max:60',
            'display_order' => 'required|integer|min:0|max:999',
            'is_active' => 'boolean',
            'image' => 'required|image|mimes:png,jpg,jpeg,webp|max:5120',
        ], $this->messages());

        $collegeId = $this->targetCollegeId($request, $validated);

        $photo = DB::transaction(function () use ($request, $validated, $collegeId) {
            $this->ensureRoomFor(StoryPhoto::class, $collegeId);

            return StoryPhoto::create([
                'title' => $validated['title'],
                'college_id' => $collegeId,
                'place_label' => $this->placeLabel($collegeId, $validated['place_label'] ?? null),
                'display_order' => $validated['display_order'],
                'is_active' => $request->boolean('is_active', true),
                ...$this->storeImage($request->file('image')),
            ]);
        });

        AuditLog::log('story_photo.created', 'story_photos', $photo->id, null, ['title' => $photo->title]);

        return back()->with('success', 'Story photo added.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $photo = $this->visiblePhotos($request)->findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:160',
            'college_id' => 'nullable|integer|exists:colleges,id',
            'place_label' => 'nullable|string|max:60',
            'display_order' => 'required|integer|min:0|max:999',
            'is_active' => 'boolean',
            'image' => 'nullable|image|mimes:png,jpg,jpeg,webp|max:5120',
        ], $this->messages());

        $collegeId = $this->targetCollegeId($request, $validated, $photo->college_id);

        DB::transaction(function () use ($request, $validated, $collegeId, $photo) {
            if ($collegeId !== $photo->college_id) {
                $this->ensureRoomFor(StoryPhoto::class, $collegeId);
            }

            if ($request->hasFile('image')) {
                $this->deleteStored($photo->image_path);
                $photo->fill($this->storeImage($request->file('image')));
            }

            $photo->fill([
                'title' => $validated['title'],
                'college_id' => $collegeId,
                'place_label' => $this->placeLabel($collegeId, $validated['place_label'] ?? null),
                'display_order' => $validated['display_order'],
                'is_active' => $request->boolean('is_active', true),
            ])->save();
        });

        AuditLog::log('story_photo.updated', 'story_photos', $photo->id, null, ['title' => $photo->title]);

        return back()->with('success', 'Story photo updated.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $photo = $this->visiblePhotos($request)->findOrFail($id);
        $title = $photo->title;

        $this->deleteStored($photo->image_path);
        $photo->delete();

        AuditLog::log('story_photo.deleted', 'story_photos', $id, ['title' => $title], null);

        return back()->with('success', 'Story photo deleted.');
    }

    /** @return Builder<StoryPhoto> */
    private function visiblePhotos(Request $request): Builder
    {
        $ownCollegeId = $this->ownCollegeId($request);

        return StoryPhoto::query()->when($ownCollegeId, fn (Builder $q) => $q->where('college_id', $ownCollegeId));
    }

    /**
     * @return array{image_path: string, width: int|null, height: int|null}
     */
    private function storeImage(UploadedFile $file): array
    {
        $size = @getimagesize($file->getRealPath());
        $path = $file->store('story-photos', 'public');

        if ($path === false) {
            throw new \RuntimeException('The uploaded image could not be stored.');
        }

        return [
            'image_path' => $path,
            'width' => $size[0] ?? null,
            'height' => $size[1] ?? null,
        ];
    }

    /** Only uploads are deleted; a path starting with "/" is a file bundled with the app. */
    private function deleteStored(?string $path): void
    {
        if ($path && ! str_starts_with($path, '/') && ! preg_match('#^(https?:)?//#', $path)) {
            Storage::disk('public')->delete($path);
        }
    }

    /** @return array<string, string> */
    private function messages(): array
    {
        return ['image.max' => 'The picture is larger than 5 MB. Please choose a smaller image.'];
    }
}
