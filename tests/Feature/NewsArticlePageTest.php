<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\User;
use App\Support\SafeHtml;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NewsArticlePageTest extends TestCase
{
    use RefreshDatabase;

    private function article(string $slug, string $body, ?int $categoryId = null): Article
    {
        $author = User::factory()->create();
        $categoryId ??= ArticleCategory::create(['name' => 'News', 'slug' => 'news'])->id;

        return Article::create([
            'category_id' => $categoryId,
            'title' => 'Title '.$slug,
            'slug' => $slug,
            'excerpt' => 'Excerpt',
            'body' => $body,
            'author_id' => $author->id,
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);
    }

    public function test_safe_html_strips_scripts_handlers_and_unsafe_urls(): void
    {
        $clean = SafeHtml::clean('<p onclick="x()">Hi <a href="javascript:alert(1)">link</a></p><script>alert(1)</script><img src="x" onerror="alert(1)"><a href="https://example.org">ok</a>');

        $this->assertStringNotContainsString('script', $clean);
        $this->assertStringNotContainsString('onclick', $clean);
        $this->assertStringNotContainsString('onerror', $clean);
        $this->assertStringNotContainsString('javascript:', $clean);
        $this->assertStringContainsString('<p>Hi', $clean);
        $this->assertStringContainsString('href="https://example.org"', $clean);
    }

    public function test_plain_text_becomes_paragraphs(): void
    {
        $this->assertSame('<p>One</p><p>Two &amp; three</p>', SafeHtml::clean("One\n\nTwo & three"));
    }

    public function test_show_page_sanitizes_body_and_lists_related_articles(): void
    {
        $main = $this->article('main', '<p>'.str_repeat('word ', 450).'</p><script>alert(1)</script>');
        $this->article('other', '<p>Other</p>', $main->category_id);

        $this->get('/news/main')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('news/show')
                ->where('readingMinutes', 3)
                ->has('related', 1)
                ->where('related.0.slug', 'other')
                ->where('article.body', fn ($body) => ! str_contains($body, 'script')));
    }

    public function test_unpublished_article_is_not_found(): void
    {
        $article = $this->article('draft', '<p>x</p>');
        $article->update(['status' => 'draft']);

        $this->get('/news/draft')->assertNotFound();
    }
}
