<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Master list of professions a member can pick. Profiles store the name in `job_type`,
 * so renaming a category also renames it on the profiles (see ProfessionController).
 */
class ProfessionCategory extends Model
{
    public const ICONS = ['shield', 'stethoscope', 'cpu', 'globe', 'coins', 'scale', 'briefcase'];

    protected $fillable = [
        'name', 'description', 'highlight', 'icon', 'show_on_home', 'is_active', 'display_order',
    ];

    protected function casts(): array
    {
        return [
            'show_on_home' => 'boolean',
            'is_active' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    /**
     * Names offered in forms. A member's current value stays selectable even if it was deactivated.
     *
     * @return array<int, string>
     */
    public static function options(?string $current = null): array
    {
        $names = self::where('is_active', true)->orderBy('display_order')->orderBy('name')->pluck('name')->all();

        if ($current && ! in_array($current, $names, true)) {
            $names[] = $current;
        }

        return $names;
    }

    /**
     * Home page cards, with the number of verified members in each profession.
     *
     * @return array<int, array<string, string|null>>
     */
    public static function landingCards(): array
    {
        $counts = Member::query()
            ->where('verification_status', 'verified')
            ->where('membership_status', 'approved')
            ->join('member_profiles', 'member_profiles.member_id', '=', 'members.id')
            ->selectRaw('member_profiles.job_type as name, count(*) as total')
            ->groupBy('member_profiles.job_type')
            ->pluck('total', 'name');

        return self::where('is_active', true)
            ->where('show_on_home', true)
            ->orderBy('display_order')
            ->orderBy('name')
            ->get()
            ->map(function (self $category) use ($counts) {
                $total = (int) ($counts[$category->name] ?? 0);

                return [
                    'title' => $category->name,
                    'count' => $total > 0 ? (string) $total : '',
                    'unit' => $total === 1 ? 'Member' : 'Members',
                    'description' => $category->description,
                    'highlight' => $category->highlight,
                    'icon' => $category->icon,
                ];
            })
            ->all();
    }
}
