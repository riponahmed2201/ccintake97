<?php

namespace App\Support;

/**
 * College details supplied by each college's batch representative (CC Intake 97 folder):
 * the college's own intake (batch) number, its ex-cadet association website and its cadet
 * houses with their colours. Used to seed fresh installs; admins can edit everything afterwards
 * in Admin → Cadet Colleges.
 *
 * House colours must be one of CadetProfileOptions::HOUSE_COLORS (null when not supplied).
 */
class CollegeReferenceData
{
    /**
     * @var array<string, array{intake_number: int, association_url: string|null, houses: array<string, string|null>}>
     */
    public const DATA = [
        'BCC' => [
            'intake_number' => 20,
            'association_url' => null,
            'houses' => ['Sher-e-Bangla' => 'Green', 'Suhrawardy' => 'Red', 'Shariatullah' => 'Blue'],
        ],
        'CCC' => [
            'intake_number' => 18,
            'association_url' => 'https://www.acoc-bd.com/',
            'houses' => ['Meghna' => 'Blue', 'Gomati' => 'Red', 'Titas' => 'Green'],
        ],
        'CCR' => [
            'intake_number' => 23,
            'association_url' => null,
            'houses' => ['Omar Faruque' => 'Blue', 'Titumir' => 'Yellow', 'Birshrestho Jahangir' => 'Green'],
        ],
        'FCC' => [
            'intake_number' => 44,
            'association_url' => 'https://www.oldfaujians.com',
            // The FCC representative gave no colours; these are from Wikipedia (editable in the admin).
            'houses' => ['Shahidullah' => 'Red', 'Rabindra' => 'Yellow', 'Nazrul' => 'Blue', 'Fazlul Haque' => 'Green'],
        ],
        'JCC' => [
            'intake_number' => 34,
            'association_url' => null,
            'houses' => ['Hunayn' => 'Red', 'Badr' => 'Green', 'Khaybar' => 'Blue'],
        ],
        'MCC' => [
            'intake_number' => 35,
            'association_url' => null,
            'houses' => ['Fazlul Haque' => 'Blue', 'Suhrawardy' => 'Red', 'Nazrul' => 'Green'],
        ],
        'MGCC' => [
            'intake_number' => 18,
            'association_url' => null,
            'houses' => ['Shanti' => 'Red', 'Sadachar' => 'Blue', 'Satya' => 'Green'],
        ],
        'PCC' => [
            'intake_number' => 20,
            'association_url' => 'https://www.apec-pcc.org',
            'houses' => ['Titumir' => 'Green', 'Bhashani' => 'Blue', 'Siraji' => 'Red'],
        ],
        'RCC' => [
            'intake_number' => 34,
            'association_url' => null,
            'houses' => ['Khalid' => 'Green', 'Qasim' => 'Blue', 'Tariq' => 'Red'],
        ],
        'SCC' => [
            'intake_number' => 22,
            'association_url' => null,
            'houses' => ['Hazrat Shahjalal (R)' => 'Red', 'Titumir' => 'Blue', 'Surma' => 'Green'],
        ],
    ];

    /**
     * Each college's main picture, a file bundled in public/ (an admin upload replaces it).
     *
     * @var array<string, string>
     */
    public const COVERS = [
        'FCC' => '/images/campus/fcc.jpg',
        'JCC' => '/images/colleges/jcc-card.jpg',
        'MCC' => '/images/colleges/mcc-card.jpg',
        'RCC' => '/images/colleges/rcc-card.jpg',
        'SCC' => '/images/campus/scc.jpg',
        'CCR' => '/images/colleges/ccr-card.jpg',
        'BCC' => '/images/colleges/bcc-card.jpg',
        'PCC' => '/images/colleges/pcc-card.jpg',
        'MGCC' => '/images/colleges/mgcc-card.jpg',
        'CCC' => '/images/colleges/ccc-card.jpg',
    ];

    /**
     * House pictures: college => house => [bundled file, credit line or null]. Wikimedia Commons
     * pictures carry their author and licence.
     *
     * @var array<string, array<string, array{0: string, 1: string|null}>>
     */
    public const HOUSE_PHOTOS = [
        'FCC' => ['Rabindra' => ['/images/houses/fcc-rabindra.jpg', 'Pabon2585, CC BY-SA 3.0, via Wikimedia Commons']],
        'MCC' => [
            'Nazrul' => ['/images/houses/mcc-nazrul.jpg', 'Rafi2252, CC BY-SA 3.0, via Wikimedia Commons'],
            'Suhrawardy' => ['/images/houses/mcc-suhrawardy.jpg', 'Rafi2252, CC BY-SA 3.0, via Wikimedia Commons'],
            'Fazlul Haque' => ['/images/houses/mcc-fazlul-haque.jpg', 'Rafi2252, CC BY-SA 3.0, via Wikimedia Commons'],
        ],
        'CCC' => ['Meghna' => ['/images/houses/ccc-meghna.jpg', 'Ibrahim Husain Meraj, CC BY-SA 4.0, via Wikimedia Commons']],
        'JCC' => ['Hunayn' => ['/images/houses/jcc-hunayn.jpg', null]],
    ];

    /**
     * House names per college short name.
     *
     * @return array<string, array<int, string>>
     */
    public static function houseNames(): array
    {
        return array_map(fn (array $college): array => array_keys($college['houses']), self::DATA);
    }
}
