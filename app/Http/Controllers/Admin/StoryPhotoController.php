<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\StoryPhoto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class StoryPhotoController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/story-photos/index', [
            'photos' => StoryPhoto::query()->ordered()->get()->map(fn (StoryPhoto $p): array => [
                ...$p->toArray(),
                'file_missing' => ! $p->fileExists(),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:160',
            'place_label' => 'nullable|string|max:60',
            'display_order' => 'required|integer|min:0|max:999',
            'is_active' => 'boolean',
            'image' => 'required|image|mimes:png,jpg,jpeg,webp|max:5120',
        ], $this->messages());

        $photo = StoryPhoto::create([
            'title' => $validated['title'],
            'place_label' => ($validated['place_label'] ?? null) ?: null,
            'display_order' => $validated['display_order'],
            'is_active' => $request->boolean('is_active', true),
            ...$this->storeImage($request->file('image')),
        ]);

        AuditLog::log('story_photo.created', 'story_photos', $photo->id, null, ['title' => $photo->title]);

        return back()->with('success', 'Story photo added.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $photo = StoryPhoto::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:160',
            'place_label' => 'nullable|string|max:60',
            'display_order' => 'required|integer|min:0|max:999',
            'is_active' => 'boolean',
            'image' => 'nullable|image|mimes:png,jpg,jpeg,webp|max:5120',
        ], $this->messages());

        if ($request->hasFile('image')) {
            $this->deleteStored($photo->image_path);
            $photo->fill($this->storeImage($request->file('image')));
        }

        $photo->fill([
            'title' => $validated['title'],
            'place_label' => ($validated['place_label'] ?? null) ?: null,
            'display_order' => $validated['display_order'],
            'is_active' => $request->boolean('is_active', true),
        ])->save();

        AuditLog::log('story_photo.updated', 'story_photos', $photo->id, null, ['title' => $photo->title]);

        return back()->with('success', 'Story photo updated.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $photo = StoryPhoto::findOrFail($id);
        $title = $photo->title;

        $this->deleteStored($photo->image_path);
        $photo->delete();

        AuditLog::log('story_photo.deleted', 'story_photos', $id, ['title' => $title], null);

        return back()->with('success', 'Story photo deleted.');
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
