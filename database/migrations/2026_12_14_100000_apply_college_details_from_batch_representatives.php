<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Applies the details sent by each college's batch representative: the college's intake (batch)
 * number, ex-cadet association website and cadet houses with colours.
 *
 * Edits made in Admin → Cadet Colleges are never overwritten: intake number and website are only
 * filled in when empty, and houses are only replaced while they are still the original unreviewed
 * seed. (Data is inlined on purpose so this migration keeps working if the seed data changes later.)
 */
return new class extends Migration
{
    /** @var array<string, array<int, string>> The houses this app was originally seeded with. */
    private const OLD_SEEDED_HOUSES = [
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

    /** @var array<string, array{0: int, 1: string|null, 2: array<string, string|null>}> */
    private const DATA = [
        'BCC' => [20, null, ['Sher-e-Bangla' => 'Green', 'Suhrawardy' => 'Red', 'Shariatullah' => 'Blue']],
        'CCC' => [18, 'https://www.acoc-bd.com/', ['Meghna' => 'Blue', 'Gomati' => 'Red', 'Titas' => 'Green']],
        'CCR' => [23, null, ['Omar Faruque' => 'Blue', 'Titumir' => 'Yellow', 'Birshrestho Jahangir' => 'Green']],
        'FCC' => [44, 'https://www.oldfaujians.com', ['Shahidullah' => null, 'Rabindra' => null, 'Nazrul' => null, 'Fazlul Haque' => null]],
        'JCC' => [34, null, ['Hunayn' => 'Red', 'Badr' => 'Green', 'Khaybar' => 'Blue']],
        'MCC' => [35, null, ['Fazlul Haque' => 'Blue', 'Suhrawardy' => 'Red', 'Nazrul' => 'Green']],
        'MGCC' => [18, null, ['Shanti' => 'Red', 'Sadachar' => 'Blue', 'Satya' => 'Green']],
        'PCC' => [20, 'https://www.apec-pcc.org', ['Titumir' => 'Green', 'Bhashani' => 'Blue', 'Siraji' => 'Red']],
        'RCC' => [34, null, ['Khalid' => 'Green', 'Qasim' => 'Blue', 'Tariq' => 'Red']],
        'SCC' => [22, null, ['Hazrat Shahjalal (R)' => 'Red', 'Titumir' => 'Blue', 'Surma' => 'Green']],
    ];

    public function up(): void
    {
        foreach (self::DATA as $short => [$intake, $url, $houses]) {
            $college = DB::table('colleges')->where('short_name', $short)->first();
            if (! $college) {
                continue;
            }

            if ($college->intake_number === null) {
                DB::table('colleges')->where('id', $college->id)->update(['intake_number' => $intake]);
            }
            if ($url && empty($college->ex_cadet_association_url)) {
                DB::table('colleges')->where('id', $college->id)->update(['ex_cadet_association_url' => $url]);
            }

            $current = DB::table('college_houses')->where('college_id', $college->id)->pluck('name')->all();
            $original = self::OLD_SEEDED_HOUSES[$short];
            sort($current);
            sort($original);

            // Replace only an untouched seed (or an empty list).
            if ($current !== [] && $current !== $original) {
                continue;
            }

            DB::table('college_houses')->where('college_id', $college->id)->delete();
            $order = 0;
            foreach ($houses as $name => $color) {
                DB::table('college_houses')->insert([
                    'college_id' => $college->id,
                    'name' => $name,
                    'color' => $color,
                    'display_order' => ++$order,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        // Reference data; there is nothing safe to restore.
    }
};
