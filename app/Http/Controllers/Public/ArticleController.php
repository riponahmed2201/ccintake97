<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Support\SafeHtml;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function index(): Response
    {
        $articles = Article::with(['category', 'author:id,name'])
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->orderByDesc('published_at')
            ->get();

        return Inertia::render('news/index', [
            'articles' => $articles,
        ]);
    }

    public function show(string $slug): Response
    {
        $article = Article::with(['category', 'author:id,name'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->firstOrFail();

        $article->body = SafeHtml::clean($article->body);

        $related = Article::with('category')
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->where('id', '!=', $article->id)
            ->orderByRaw('category_id = ? desc', [$article->category_id])
            ->orderByDesc('published_at')
            ->limit(3)
            ->get(['id', 'category_id', 'title', 'slug', 'excerpt', 'cover_image_path', 'published_at']);

        return Inertia::render('news/show', [
            'article' => $article,
            'related' => $related,
            'readingMinutes' => max(1, (int) ceil(str_word_count(strip_tags($article->body)) / 200)),
        ]);
    }
}
