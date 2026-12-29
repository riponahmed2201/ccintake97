<?php

namespace App\Support;

use App\Models\SystemSetting;

/**
 * The questions shown on the About page. Edited in Admin → Landing Sections → FAQ; until something
 * is saved there, the defaults below are used.
 */
class Faq
{
    public const DEFAULTS = [
        [
            'q' => 'Who can join?',
            'a' => 'Membership is exclusive to cadets of the 1997 intake from our ten cadet colleges. Every application is reviewed before it is approved.',
        ],
        [
            'q' => 'How are members verified?',
            'a' => 'You declare your cadet college and cadet number when you apply. The Secretariat reviews them and either approves your membership or asks for more information. You can follow the status in your member portal.',
        ],
        [
            'q' => 'What is the membership ID?',
            'a' => 'A code such as CCR 97 23 1092: your college abbreviation, 97 for the universal 1997 intake, your college’s own intake number, and your cadet number.',
        ],
        [
            'q' => 'Who can see my details?',
            'a' => 'Only signed-in, verified members can browse the directory; visitors see nothing about members. For each detail, such as phone, email or workplace, you choose whether it is private, visible to your connections, or visible to all verified members.',
        ],
        [
            'q' => 'My college or details look wrong. What should I do?',
            'a' => 'Write to the Secretariat from the Contact page and we will help you correct them.',
        ],
    ];

    /** @return array<int, array{q: string, a: string}> */
    public static function items(): array
    {
        $saved = SystemSetting::get('cms_faq');

        return is_array($saved) ? $saved : self::DEFAULTS;
    }
}
