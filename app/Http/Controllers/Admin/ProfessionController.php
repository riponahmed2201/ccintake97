<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProfessionCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfessionController extends Controller
{
    public function index(): Response
    {
        $counts = DB::table('member_profiles')
            ->selectRaw('job_type, count(*) as total')
            ->groupBy('job_type')
            ->pluck('total', 'job_type');

        return Inertia::render('admin/professions/index', [
            'professions' => ProfessionCategory::orderBy('display_order')->orderBy('name')->get()
                ->map(fn (ProfessionCategory $p) => $p->toArray() + ['members_count' => (int) ($counts[$p->name] ?? 0)]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/professions/form', [
            'profession' => null,
            'icons' => ProfessionCategory::ICONS,
            'nextOrder' => (int) ProfessionCategory::max('display_order') + 1,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $profession = ProfessionCategory::create($this->validated($request));

        return redirect()->route('admin.professions.index')->with('success', "Profession {$profession->name} added.");
    }

    public function edit(int $id): Response
    {
        return Inertia::render('admin/professions/form', [
            'profession' => ProfessionCategory::findOrFail($id),
            'icons' => ProfessionCategory::ICONS,
            'nextOrder' => null,
        ]);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $profession = ProfessionCategory::findOrFail($id);
        $data = $this->validated($request, $profession);

        DB::transaction(function () use ($profession, $data) {
            DB::table('member_profiles')->where('job_type', $profession->name)->update(['job_type' => $data['name']]);
            $profession->update($data);
        });

        return redirect()->route('admin.professions.index')->with('success', "Profession {$profession->name} updated.");
    }

    public function destroy(int $id): RedirectResponse
    {
        $profession = ProfessionCategory::findOrFail($id);
        $used = DB::table('member_profiles')->where('job_type', $profession->name)->count();

        if ($used > 0) {
            return back()->with('error', "{$profession->name} cannot be deleted: {$used} member(s) use it. Mark it inactive instead.");
        }

        $profession->delete();

        return back()->with('success', "Profession {$profession->name} deleted.");
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?ProfessionCategory $current = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80', Rule::unique('profession_categories', 'name')->ignore($current?->id)],
            'description' => 'nullable|string|max:400',
            'highlight' => 'nullable|string|max:120',
            'icon' => ['nullable', Rule::in(ProfessionCategory::ICONS)],
            'show_on_home' => 'required|boolean',
            'is_active' => 'required|boolean',
            'display_order' => 'required|integer|min:0|max:9999',
        ]);
    }
}
