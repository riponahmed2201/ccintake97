<?php

namespace App\Support;

use App\Models\GalleryItem;
use App\Models\HeroSlide;
use App\Models\Initiative;
use App\Models\SystemSetting;
use App\Models\TimelineMilestone;

class WebsiteCmsData
{
    /**
     * @return array<string, mixed>
     */
    public static function forLanding(): array
    {
        $settings = SystemSetting::where('key', 'like', 'cms_%')
            ->orWhereIn('key', ['site_name', 'site_tagline', 'contact_email', 'contact_phone', 'office_address', 'contact_hours'])
            ->pluck('value', 'key');

        $heroSlides = HeroSlide::where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('id')
            ->get()
            ->map(fn (HeroSlide $s) => [
                'src' => $s->image_url,
                'college' => $s->college_code ?: '',
                'caption' => $s->title,
                'position' => $s->object_position ?: 'center 50%',
                'dim' => (float) $s->overlay_dim,
            ])
            ->values();

        $milestones = TimelineMilestone::where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('id')
            ->get(['year', 'title', 'tagline', 'description', 'is_highlighted']);

        $galleryItems = GalleryItem::where('is_active', true)
            ->where('category', 'campus_life')
            ->orderBy('display_order')
            ->orderBy('id')
            ->get()
            ->map(fn (GalleryItem $g) => [
                'src' => $g->image_url,
                'title' => $g->title,
                'place' => $g->place_label ?: '',
            ])
            ->values();

        $initiatives = Initiative::where('status', 'active')
            ->latest('id')
            ->limit(6)
            ->get(['id', 'title', 'slug', 'category', 'description', 'target_amount', 'raised_amount']);

        return [
            'cms' => [
                'heroSlides' => $heroSlides,
                'heroConfig' => [
                    'headline' => $settings['cms_hero_headline'] ?? null,
                    'highlight' => $settings['cms_hero_highlight'] ?? null,
                    'subtitle' => $settings['cms_hero_subtitle'] ?? null,
                    'primary_cta' => $settings['cms_hero_primary_cta'] ?? null,
                    'secondary_cta' => $settings['cms_hero_secondary_cta'] ?? null,
                ],
                'aboutConfig' => [
                    'eyebrow' => $settings['cms_about_eyebrow'] ?? null,
                    'title' => $settings['cms_about_title'] ?? null,
                    'body' => $settings['cms_about_body'] ?? null,
                    'mosaic_1_caption' => $settings['cms_about_mosaic_1_caption'] ?? null,
                    'mosaic_2_caption' => $settings['cms_about_mosaic_2_caption'] ?? null,
                    'mosaic_3_caption' => $settings['cms_about_mosaic_3_caption'] ?? null,
                    'mosaic_1_image' => self::resolveOptionalUrl($settings['cms_about_mosaic_1_image'] ?? null),
                    'mosaic_2_image' => self::resolveOptionalUrl($settings['cms_about_mosaic_2_image'] ?? null),
                    'mosaic_3_image' => self::resolveOptionalUrl($settings['cms_about_mosaic_3_image'] ?? null),
                ],
                'milestones' => $milestones,
                'galleryItems' => $galleryItems,
                'reunionConfig' => [
                    'eyebrow' => $settings['cms_reunion_eyebrow'] ?? null,
                    'title' => $settings['cms_reunion_title'] ?? null,
                    'subtitle' => $settings['cms_reunion_subtitle'] ?? null,
                    'target_date' => $settings['cms_reunion_target_date'] ?? null,
                    'venue' => $settings['cms_reunion_venue'] ?? null,
                    'cta_label' => $settings['cms_reunion_cta_label'] ?? null,
                    'bg_image' => self::resolveOptionalUrl($settings['cms_reunion_bg_image'] ?? null),
                ],
                'footerConfig' => [
                    'description' => $settings['cms_footer_description'] ?? null,
                    'facebook_url' => $settings['cms_footer_facebook_url'] ?? null,
                    'linkedin_url' => $settings['cms_footer_linkedin_url'] ?? null,
                    'youtube_url' => $settings['cms_footer_youtube_url'] ?? null,
                ],
                'initiatives' => $initiatives,
                'sectors' => self::jsonList($settings['cms_sectors'] ?? null),
                'welfare' => self::jsonList($settings['cms_welfare'] ?? null),
                'visibility' => [
                    'reunion' => ($settings['cms_show_reunion'] ?? '0') === '1',
                    'committee' => ($settings['cms_show_committee'] ?? '0') === '1',
                ],
            ],
        ];
    }

    /**
     * Footer copy and social links, shared with every page (the footer appears site-wide).
     *
     * @return array{description: ?string, facebook_url: ?string, linkedin_url: ?string, youtube_url: ?string}
     */
    public static function footer(): array
    {
        $settings = SystemSetting::whereIn('key', ['cms_footer_description', 'cms_footer_facebook_url', 'cms_footer_linkedin_url', 'cms_footer_youtube_url'])
            ->pluck('value', 'key');
        $value = fn (string $key): ?string => trim((string) ($settings[$key] ?? '')) !== '' ? trim((string) $settings[$key]) : null;

        return [
            'description' => $value('cms_footer_description'),
            'facebook_url' => $value('cms_footer_facebook_url'),
            'linkedin_url' => $value('cms_footer_linkedin_url'),
            'youtube_url' => $value('cms_footer_youtube_url'),
        ];
    }

    /**
     * Decode a JSON list stored in settings; null when unset or invalid so the page keeps its defaults.
     *
     * @return list<array<string, mixed>>|null
     */
    private static function jsonList(?string $raw): ?array
    {
        if (! $raw) {
            return null;
        }
        $decoded = json_decode($raw, true);

        return is_array($decoded) && array_is_list($decoded) ? $decoded : null;
    }

    private static function resolveOptionalUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, '/') || preg_match('#^(https?:)?//#', $path)) {
            return PublicUrl::asset(ltrim($path, '/'));
        }

        return PublicUrl::asset('storage/'.ltrim($path, '/'));
    }
}
