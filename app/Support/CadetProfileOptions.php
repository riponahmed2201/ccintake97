<?php

namespace App\Support;

use App\Models\College;
use Closure;

class CadetProfileOptions
{
    public const JOB_TYPES = [
        'Government Service',
        'Private Service',
        'Business',
        'Self-Employed',
        'Banking & Finance',
        'Education & Research',
        'Medical & Healthcare',
        'Engineering & Technology',
        'Legal Profession',
        'Armed Forces',
        'Police & Law Enforcement',
        'NGO & Development Sector',
        'Journalism & Media',
        'Consultancy',
        'Freelancer',
        'Entrepreneur',
        'Homemaker',
        'Others',
    ];

    public const BLOOD_GROUPS = [
        'A+',
        'A-',
        'B+',
        'B-',
        'AB+',
        'AB-',
        'O+',
        'O-',
    ];

    public const HOUSE_COLORS = [
        'Red',
        'Blue',
        'Green',
        'Yellow',
        'Maroon',
        'White',
        'Orange',
        'Purple',
        'Black',
    ];

    public const HOUSES = [
        'FCC' => ['Babur', 'Fazlul Huq', 'Rab', 'Qasim'],
        'JCC' => ['Badr', 'Khaybar', 'Hunain'],
        'MCC' => ['Fazlul Huq', 'Suhrawardy', 'Nazrul', 'Qudrat-i-Khuda'],
        'RCC' => ['Qasim', 'Tariq', 'Khalid'],
        'SCC' => ['Surma', 'Kushiyara', 'Titumir'],
        'CCR' => ['Bir Sreshtho Mustafa', 'Omar', 'Teesta'],
        'BCC' => ['Sher-e-Bangla', 'Suhrawardy', 'Kirtankhola'],
        'PCC' => ['Siraj-ud-Daula', 'Bhashani'],
        'MGCC' => ['Begum Rokeya', 'Pritilata'],
        'CCC' => ['Shanti', 'Mukti', 'Bijoy'],
    ];

    /**
     * Houses per college short name, from the database (admin-editable). Colleges without
     * houses in the database fall back to the built-in list.
     *
     * @return array<string, array<int, string>>
     */
    public static function housesByCollege(): array
    {
        $result = self::HOUSES;

        foreach (College::with('houses')->get() as $college) {
            if ($college->short_name && $college->houses->isNotEmpty()) {
                $result[strtoupper($college->short_name)] = $college->houses->pluck('name')->all();
            }
        }

        return $result;
    }

    /**
     * House colour per college and house, limited to colours the profile form accepts.
     *
     * @return array<string, array<string, string>>
     */
    public static function houseColorMap(): array
    {
        $result = [];

        foreach (College::with('houses')->get() as $college) {
            foreach ($college->houses as $house) {
                if ($college->short_name && $house->color && in_array($house->color, self::HOUSE_COLORS, true)) {
                    $result[strtoupper($college->short_name)][$house->name] = $house->color;
                }
            }
        }

        return $result;
    }

    /**
     * Validation rule: the house must belong to the selected college. Colleges without
     * houses accept free text, and a member's existing value is kept so old records still save.
     */
    public static function houseRule(?int $collegeId, ?string $currentValue = null): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($collegeId, $currentValue): void {
            if ($value === null || $value === '' || $value === $currentValue) {
                return;
            }

            $short = $collegeId ? strtoupper((string) College::whereKey($collegeId)->value('short_name')) : '';
            $allowed = self::housesByCollege()[$short] ?? [];

            if ($allowed !== [] && ! in_array($value, $allowed, true)) {
                $fail('Choose a house that belongs to the selected college.');
            }
        };
    }
}
