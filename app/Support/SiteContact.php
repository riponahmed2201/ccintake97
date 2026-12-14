<?php

namespace App\Support;

use App\Models\SystemSetting;

/**
 * Public contact details, edited in Admin → Settings. One source of truth for the contact page,
 * the footer, structured data and the address contact-form messages are delivered to.
 */
class SiteContact
{
    public const DEFAULT_EMAIL = 'ccintake97@gmail.com';

    /**
     * @return array{email: string, phone: string, phones: array<int, string>, address: string, hours: string}
     */
    public static function get(): array
    {
        $settings = SystemSetting::whereIn('key', ['contact_email', 'contact_phone', 'office_address', 'contact_hours'])
            ->pluck('value', 'key');

        $value = fn (string $key, string $default): string => trim((string) ($settings[$key] ?? '')) !== '' ? trim((string) $settings[$key]) : $default;

        $phone = $value('contact_phone', '01817181781, 01926662227');

        return [
            'email' => $value('contact_email', self::DEFAULT_EMAIL),
            'phone' => $phone,
            // Several numbers can be saved in one field, separated by commas or new lines.
            'phones' => array_values(array_filter(array_map('trim', preg_split('/[,\n;]+/', $phone) ?: []))),
            'address' => $value('office_address', ''),
            'hours' => $value('contact_hours', ''),
        ];
    }

    public static function email(): string
    {
        return self::get()['email'];
    }
}
