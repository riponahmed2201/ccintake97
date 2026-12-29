<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Models\College;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

/**
 * Shared by the photo sections that are split by college: full admins manage everything, a college
 * admin only their own college, and each college has a limited number of places per section.
 */
trait ScopesPhotosToCollege
{
    /** The college this user is limited to, or null when they may manage every photo. */
    private function ownCollegeId(Request $request): ?int
    {
        $user = $request->user();

        if (! $user->isCollegeGalleryAdmin()) {
            return null;
        }

        abort_if($user->managed_college_id === null, 403, 'No college has been assigned to your account yet.');

        return (int) $user->managed_college_id;
    }

    /**
     * A college admin's photos always belong to their college, whatever the request says.
     *
     * @param  array<string, mixed>  $validated
     */
    private function targetCollegeId(Request $request, array $validated, ?int $currentCollegeId = null): ?int
    {
        $ownCollegeId = $this->ownCollegeId($request);
        if ($ownCollegeId !== null) {
            return $ownCollegeId;
        }

        if (! $request->has('college_id')) {
            return $currentCollegeId;
        }

        return isset($validated['college_id']) ? (int) $validated['college_id'] : null;
    }

    /**
     * Must run inside a transaction: the college row is locked so two uploads cannot both take the last place.
     *
     * @param  class-string<Model>  $model
     */
    private function ensureRoomFor(string $model, ?int $collegeId): void
    {
        if ($collegeId === null) {
            return;
        }

        $college = College::whereKey($collegeId)->lockForUpdate()->firstOrFail();

        if ($model::query()->where('college_id', $collegeId)->count() >= $model::MAX_PER_COLLEGE) {
            throw ValidationException::withMessages([
                'college_id' => "{$college->short_name} already has ".$model::MAX_PER_COLLEGE.' photos. Delete one before adding another.',
            ]);
        }
    }

    /** College photos are labelled with the college; only association-wide ones take free text. */
    private function placeLabel(?int $collegeId, ?string $typed): ?string
    {
        return $collegeId ? College::whereKey($collegeId)->value('short_name') : ($typed ?: null);
    }

    /**
     * The colleges this user can file photos under, with how many each already has.
     *
     * @param  class-string<Model>  $model
     * @return Collection<int, array{id: int, name: string, short_name: string|null, display_order: int, photos: int}>
     */
    private function collegeOptions(string $model, ?int $ownCollegeId): Collection
    {
        $counts = $model::query()
            ->whereNotNull('college_id')
            ->selectRaw('college_id, count(*) as total')
            ->groupBy('college_id')
            ->pluck('total', 'college_id');

        return College::query()
            ->when(
                $ownCollegeId,
                fn (Builder $q) => $q->whereKey($ownCollegeId),
                fn (Builder $q) => $q->where('is_participating', true)->orWhereIn('id', $counts->keys()),
            )
            ->orderBy('display_order')
            ->orderBy('id')
            ->get(['id', 'name', 'short_name', 'display_order'])
            ->map(fn (College $c): array => [
                'id' => $c->id,
                'name' => $c->name,
                'short_name' => $c->short_name,
                'display_order' => $c->display_order,
                'photos' => (int) ($counts[$c->id] ?? 0),
            ])
            ->values();
    }
}
