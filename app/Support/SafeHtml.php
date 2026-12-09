<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Cleans article HTML before it is rendered on the public site: keeps ordinary
 * formatting, drops scripts, event handlers and unsafe URLs. Plain text (no tags)
 * is turned into paragraphs.
 */
class SafeHtml
{
    private const ALLOWED_TAGS = [
        'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'a', 'ul', 'ol', 'li', 'blockquote',
        'h2', 'h3', 'h4', 'img', 'figure', 'figcaption', 'hr', 'table', 'thead', 'tbody',
        'tr', 'th', 'td', 'span', 'div', 'sub', 'sup',
    ];

    private const DROP_WITH_CONTENT = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'noscript', 'template'];

    private const ALLOWED_ATTRS = [
        'a' => ['href', 'title'],
        'img' => ['src', 'alt', 'title'],
    ];

    public static function clean(?string $html): string
    {
        $html = trim((string) $html);
        if ($html === '') {
            return '';
        }

        if (! preg_match('/<[a-z][\s\S]*>/i', $html)) {
            $paragraphs = preg_split('/\R{2,}/', $html) ?: [];

            return implode('', array_map(
                fn (string $p) => '<p>'.nl2br(e(trim($p))).'</p>',
                array_filter($paragraphs, fn (string $p) => trim($p) !== ''),
            ));
        }

        $doc = new DOMDocument;
        $previous = libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="utf-8"?><div id="__root">'.$html.'</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = $doc->getElementById('__root');
        if (! $root) {
            return e(strip_tags($html));
        }

        self::sanitizeChildren($root);

        $out = '';
        foreach ($root->childNodes as $child) {
            $out .= $doc->saveHTML($child);
        }

        return $out;
    }

    private static function sanitizeChildren(DOMNode $parent): void
    {
        foreach (iterator_to_array($parent->childNodes) as $node) {
            if (! $node instanceof DOMElement) {
                if ($node->nodeType === XML_COMMENT_NODE) {
                    $parent->removeChild($node);
                }

                continue;
            }

            $tag = strtolower($node->tagName);

            if (in_array($tag, self::DROP_WITH_CONTENT, true)) {
                $parent->removeChild($node);

                continue;
            }

            self::sanitizeChildren($node);

            if (! in_array($tag, self::ALLOWED_TAGS, true)) {
                // Unknown wrapper: keep its (already cleaned) children, drop the tag.
                while ($node->firstChild) {
                    $parent->insertBefore($node->firstChild, $node);
                }
                $parent->removeChild($node);

                continue;
            }

            $allowed = self::ALLOWED_ATTRS[$tag] ?? [];
            foreach (iterator_to_array($node->attributes) as $attr) {
                if (! in_array($attr->name, $allowed, true)) {
                    $node->removeAttribute($attr->name);
                }
            }

            foreach (['href', 'src'] as $urlAttr) {
                if ($node->hasAttribute($urlAttr) && ! self::safeUrl($node->getAttribute($urlAttr), $urlAttr === 'src')) {
                    $node->removeAttribute($urlAttr);
                }
            }

            if ($tag === 'a' && $node->hasAttribute('href')) {
                $node->setAttribute('rel', 'noopener noreferrer');
                if (preg_match('#^https?://#i', $node->getAttribute('href'))) {
                    $node->setAttribute('target', '_blank');
                }
            }
        }
    }

    private static function safeUrl(string $url, bool $image): bool
    {
        $url = trim($url);
        if (str_starts_with($url, '/') && ! str_starts_with($url, '//')) {
            return true;
        }
        if (preg_match('#^https?://#i', $url)) {
            return true;
        }

        return ! $image && (bool) preg_match('#^(mailto:|tel:|\#)#i', $url);
    }
}
