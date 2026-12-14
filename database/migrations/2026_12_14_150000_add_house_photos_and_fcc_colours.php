<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Pictures for five houses, and the colours of FCC's four houses.
 *
 * - JCC Hunayn: from the JCC batch folder (a batch photograph in front of Hunayn House).
 * - FCC Rabindra: "Rabindra House, FCC.jpg" by Pabon2585, CC BY-SA 3.0, Wikimedia Commons.
 * - MCC Nazrul / Suhrawardy / Fazlul Haque: cropped from "MCC house flags.JPG" by Rafi2252,
 *   CC BY-SA 3.0, Wikimedia Commons. The flag colours match the colours the MCC representative gave.
 * - FCC colours: the FCC representative gave none; Wikipedia lists Shahidullah red, Fazlul Huq
 *   green, Nazrul blue and Rabindra yellow (the Rabindra photo confirms yellow). Editable in the admin.
 *
 * Only empty fields are filled, so anything an admin has set is kept.
 */
return new class extends Migration
{
    private const CC = 'CC BY-SA 3.0, via Wikimedia Commons';

    /** @var array<int, array{0: string, 1: string, 2: string, 3: string|null}> college, house, image, credit */
    private const PHOTOS = [
        ['FCC', 'Rabindra', '/images/houses/fcc-rabindra.jpg', 'Pabon2585, '.self::CC],
        ['MCC', 'Nazrul', '/images/houses/mcc-nazrul.jpg', 'Rafi2252, '.self::CC],
        ['MCC', 'Suhrawardy', '/images/houses/mcc-suhrawardy.jpg', 'Rafi2252, '.self::CC],
        ['MCC', 'Fazlul Haque', '/images/houses/mcc-fazlul-haque.jpg', 'Rafi2252, '.self::CC],
        ['JCC', 'Hunayn', '/images/houses/jcc-hunayn.jpg', null],
    ];

    private const FCC_COLOURS = [
        'Shahidullah' => 'Red',
        'Fazlul Haque' => 'Green',
        'Nazrul' => 'Blue',
        'Rabindra' => 'Yellow',
    ];

    public function up(): void
    {
        $colleges = DB::table('colleges')->pluck('id', 'short_name');

        foreach (self::PHOTOS as [$college, $house, $image, $credit]) {
            if (! isset($colleges[$college])) {
                continue;
            }

            DB::table('college_houses')
                ->where('college_id', $colleges[$college])
                ->where('name', $house)
                ->whereNull('image_path')
                ->update(['image_path' => $image, 'image_credit' => $credit]);
        }

        if (isset($colleges['FCC'])) {
            foreach (self::FCC_COLOURS as $house => $colour) {
                DB::table('college_houses')
                    ->where('college_id', $colleges['FCC'])
                    ->where('name', $house)
                    ->whereNull('color')
                    ->update(['color' => $colour]);
            }
        }
    }

    public function down(): void
    {
        foreach (self::PHOTOS as [, , $image]) {
            DB::table('college_houses')->where('image_path', $image)->update(['image_path' => null, 'image_credit' => null]);
        }
    }
};
