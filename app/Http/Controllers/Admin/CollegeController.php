<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\College;
use App\Models\CollegeHouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CollegeController extends Controller
{
    private const RULES = [
        'name' => 'required|string|max:255',
        'short_name' => 'nullable|string|max:50',
        'website' => 'nullable|url:http,https|max:255',
        'established_year' => 'nullable|integer|min:1900|max:2099',
        'location' => 'nullable|string|max:255',
        'description' => 'nullable|string',
        'tagline' => 'nullable|string|max:255',
        'intake_number' => 'nullable|integer|min:1|max:200',
        'cadet_count' => 'nullable|integer|min:1|max:2000',
        'ex_cadet_association_url' => 'nullable|url:http,https|max:255',
        'houses' => 'nullable|array|max:20',
        'houses.*.id' => 'nullable|integer',
        'houses.*.name' => 'required|string|max:100|distinct',
        'houses.*.color' => 'nullable|string|max:50',
        'is_participating' => 'boolean',
        'display_order' => 'nullable|integer|min:1|max:999',
    ];

    public function index(Request $request): Response
    {
        $query = College::withCount('members')
            ->with('houses')
            ->orderBy('display_order');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_name', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%");
            });
        }

        if (($status = $request->input('status')) !== null && $status !== '') {
            if ($status === 'participating') {
                $query->where('is_participating', true);
            } elseif ($status === 'inactive') {
                $query->where('is_participating', false);
            }
        }

        $perPage = (int) $request->input('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $colleges = $query->paginate($perPage)->withQueryString();

        return Inertia::render('admin/colleges/index', [
            'colleges' => $colleges,
            'filters' => array_merge(
                $request->only(['search', 'status']),
                ['per_page' => (string) $perPage]
            ),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/colleges/form', ['college' => null]);
    }

    public function edit(int $id): Response
    {
        return Inertia::render('admin/colleges/form', [
            'college' => College::with('houses')->findOrFail($id),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'logo' => 'nullable|image|mimes:png,jpg,jpeg,webp|max:2048',
            ...self::RULES,
        ]);

        $validated['slug'] = Str::slug($validated['name']);
        // A new college goes to the end of the list unless an order number is given.
        $validated['display_order'] ??= ((int) College::max('display_order')) + 1;
        unset($validated['logo']);
        if ($request->hasFile('logo')) {
            $validated['logo_path'] = $request->file('logo')->store('college-logos', 'public');
        }

        $houses = $validated['houses'] ?? null;
        unset($validated['houses']);

        $college = College::create($validated);
        $this->syncHouses($college, $houses);
        AuditLog::log('college.created', 'colleges', $college->id, null, $college->toArray());

        return redirect()->route('admin.colleges.index')->with('success', "College {$college->name} added successfully.");
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $college = College::findOrFail($id);
        $previous = $college->load('houses')->toArray();

        $validated = $request->validate([
            ...self::RULES,
        ]);

        $houses = $validated['houses'] ?? null;
        unset($validated['houses']);
        if (($validated['display_order'] ?? null) === null) {
            unset($validated['display_order']);
        }

        $college->update($validated);
        $this->syncHouses($college, $houses);
        AuditLog::log('college.updated', 'colleges', $college->id, $previous, $college->fresh('houses')->toArray());

        return redirect()->route('admin.colleges.index')->with('success', "College {$college->name} updated.");
    }

    public function destroy(int $id): RedirectResponse
    {
        $college = College::withCount(['members', 'applications'])->findOrFail($id);

        // Members and applications keep a reference to their college, so a college in use
        // cannot be removed without orphaning them. It can be marked inactive instead.
        if ($college->members_count > 0 || $college->applications_count > 0) {
            return back()->with('error', "{$college->name} cannot be deleted: {$college->members_count} member(s) and {$college->applications_count} application(s) belong to it. Mark it inactive instead.");
        }

        $snapshot = $college->load('houses')->toArray();
        $name = $college->name;

        if ($college->logo_path) {
            Storage::disk('public')->delete($college->logo_path);
        }
        $this->deleteStoredCover($college->cover_image_path);
        foreach ($college->houses as $house) {
            $this->deleteStoredFile($house->image_path);
        }
        $college->delete();

        AuditLog::log('college.deleted', 'colleges', $id, $snapshot, null);

        return back()->with('success', "College {$name} deleted.");
    }

    public function toggleParticipation(int $id): RedirectResponse
    {
        $college = College::findOrFail($id);
        $previous = $college->is_participating;
        $college->update(['is_participating' => ! $previous]);

        AuditLog::log('college.toggled_participation', 'colleges', $college->id, ['is_participating' => $previous], ['is_participating' => ! $previous]);

        return back()->with('success', "Participation status updated for {$college->name}.");
    }

    public function uploadLogo(Request $request, int $id): RedirectResponse
    {
        $college = College::findOrFail($id);

        $request->validate([
            // SVG intentionally excluded: it can carry script when served from our origin.
            'logo' => 'required|image|mimes:png,jpg,jpeg,webp|max:2048',
        ]);

        $previous = $college->logo_path;
        $path = $request->file('logo')->store('college-logos', 'public');
        $college->update(['logo_path' => $path]);

        if ($previous && $previous !== $path) {
            Storage::disk('public')->delete($previous);
        }

        AuditLog::log('college.logo_updated', 'colleges', $college->id, ['logo_path' => $previous], ['logo_path' => $path]);

        return back()->with('success', "Logo updated for {$college->name}.");
    }

    public function uploadCover(Request $request, int $id): RedirectResponse
    {
        $college = College::findOrFail($id);

        $request->validate([
            // SVG intentionally excluded: it can carry script when served from our origin.
            'cover' => 'required|image|mimes:png,jpg,jpeg,webp|max:5120',
        ], [
            'cover.max' => 'The picture is larger than 5 MB. Please choose a smaller image.',
        ]);

        $previous = $college->cover_image_path;
        $path = $request->file('cover')->store('college-covers', 'public');
        if ($path === false) {
            throw new \RuntimeException('The uploaded image could not be stored.');
        }
        $college->update(['cover_image_path' => $path]);

        $this->deleteStoredCover($previous);

        AuditLog::log('college.cover_updated', 'colleges', $college->id, ['cover_image_path' => $previous], ['cover_image_path' => $path]);

        return back()->with('success', "Main picture updated for {$college->name}.");
    }

    public function removeCover(int $id): RedirectResponse
    {
        $college = College::findOrFail($id);
        $previous = $college->cover_image_path;

        if ($previous) {
            $this->deleteStoredCover($previous);
            $college->update(['cover_image_path' => null]);
            AuditLog::log('college.cover_removed', 'colleges', $college->id, ['cover_image_path' => $previous], ['cover_image_path' => null]);
        }

        return back()->with('success', "Main picture removed for {$college->name}. The site's built-in photo is used instead.");
    }

    /** Only uploads are deleted; a path starting with "/" is a file bundled with the app. */
    private function deleteStoredCover(?string $path): void
    {
        if ($path && ! str_starts_with($path, '/')) {
            Storage::disk('public')->delete($path);
        }
    }

    public function removeLogo(int $id): RedirectResponse
    {
        $college = College::findOrFail($id);
        $previous = $college->logo_path;

        if ($previous) {
            Storage::disk('public')->delete($previous);
            $college->update(['logo_path' => null]);
            AuditLog::log('college.logo_removed', 'colleges', $college->id, ['logo_path' => $previous], ['logo_path' => null]);
        }

        return back()->with('success', "Logo removed for {$college->name}.");
    }

    /**
     * Make the college's houses match the submitted list. Houses are matched by id so a rename or
     * reorder keeps the house's photo; houses missing from the list are removed along with their
     * uploaded photo. A null list leaves the houses untouched.
     *
     * @param  array<int, array{id?: int|null, name: string, color?: string|null}>|null  $houses
     */
    private function syncHouses(College $college, ?array $houses): void
    {
        if ($houses === null) {
            return;
        }

        $existing = $college->houses()->get()->keyBy('id');
        $kept = [];

        foreach (array_values($houses) as $order => $house) {
            $attributes = [
                'name' => trim($house['name']),
                'color' => ($house['color'] ?? null) ?: null,
                'display_order' => $order + 1,
            ];

            $current = isset($house['id']) ? $existing->get((int) $house['id']) : null;

            if ($current) {
                $current->update($attributes);
                $kept[] = $current->id;
            } else {
                $kept[] = $college->houses()->create($attributes)->id;
            }
        }

        foreach ($existing->except($kept) as $removed) {
            $this->deleteStoredFile($removed->image_path);
            $removed->delete();
        }
    }

    public function uploadHousePhoto(Request $request, int $id, int $houseId): RedirectResponse
    {
        $house = CollegeHouse::where('college_id', $id)->findOrFail($houseId);

        $request->validate([
            'photo' => 'required|image|mimes:png,jpg,jpeg,webp|max:5120',
        ], [
            'photo.max' => 'The picture is larger than 5 MB. Please choose a smaller image.',
        ]);

        $path = $request->file('photo')->store('college-houses', 'public');
        if ($path === false) {
            throw new \RuntimeException('The uploaded image could not be stored.');
        }

        $previous = $house->image_path;
        // An uploaded photo has no credit line of its own; clear any from the replaced picture.
        $house->update(['image_path' => $path, 'image_credit' => null]);
        $this->deleteStoredFile($previous);

        AuditLog::log('college.house_photo_updated', 'colleges', $id, ['house' => $house->name, 'image_path' => $previous], ['image_path' => $path]);

        return back()->with('success', "Photo updated for {$house->name} house.");
    }

    public function removeHousePhoto(int $id, int $houseId): RedirectResponse
    {
        $house = CollegeHouse::where('college_id', $id)->findOrFail($houseId);
        $previous = $house->image_path;

        if ($previous) {
            $this->deleteStoredFile($previous);
            $house->update(['image_path' => null, 'image_credit' => null]);
            AuditLog::log('college.house_photo_removed', 'colleges', $id, ['house' => $house->name, 'image_path' => $previous], null);
        }

        return back()->with('success', "Photo removed for {$house->name} house.");
    }

    /** Only uploads are deleted; a path starting with "/" is a file bundled with the app. */
    private function deleteStoredFile(?string $path): void
    {
        if ($path && ! str_starts_with($path, '/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
