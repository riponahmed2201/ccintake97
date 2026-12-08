<?php

namespace App\Support;

use App\Models\SystemSetting;

/**
 * Public contact details, edited in Admin → Settings. One source of truth for the contact page,
 * the footer, structured data and the address contact-form messages are delivered to.
 */
class SiteContact
{
    public const DEFAULT_EMAIL = 'secretariat@intake97.com';

    /**
     * @return array{email: string, phone: string, address: string, hours: string}
     */
    public static function get(): array
    {
        $settings = SystemSetting::whereIn('key', ['contact_email', 'contact_phone', 'office_address', 'contact_hours'])
            ->pluck('value', 'key');

        $value = fn (string $key, string $default): string => trim((string) ($settings[$key] ?? '')) !== '' ? trim((string) $settings[$key]) : $default;

        return [
            'email' => $value('contact_email', self::DEFAULT_EMAIL),
            'phone' => $value('contact_phone', '+880 1711 000097'),
            'address' => $value('office_address', 'Dhaka, Bangladesh'),
            'hours' => $value('contact_hours', 'Sun – Thu · 10:00 – 18:00 (Dhaka time)'),
        ];
    }

    public static function email(): string
    {
        return self::get()['email'];
    }
}
