<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    private const COVER_RULE = 'nullable|image|mimes:png,jpg,jpeg,webp|max:5120';

    private const COVER_FOLDER = 'cms/articles';

    public function index(Request $request): Response
    {
        $query = Article::with(['category', 'author', 'publisher'])
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($categoryId = $request->input('category_id')) {
            $query->where('category_id', $categoryId);
        }

        $perPage = (int) $request->input('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $articles = $query->paginate($perPage)->withQueryString();
        $categories = ArticleCategory::orderBy('display_order')->get(['id', 'name']);

        return Inertia::render('admin/articles/index', [
            'articles' => $articles,
            'categories' => $categories,
            'filters' => array_merge(
                $request->only(['search', 'status', 'category_id']),
                ['per_page' => (string) $perPage]
            ),
        ]);
    }

    public function create(): Response
    {
        $categories = $this->editableCategories();

        return Inertia::render('admin/articles/create', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:article_categories,id',
            'title' => 'required|string|max:255',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'required|string',
            'status' => 'required|in:draft,pending_review,approved,published',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'cover_image' => self::COVER_RULE,
        ]);

        $this->guardPublishing($request, $validated['status']);

        unset($validated['cover_image']);
        if ($request->hasFile('cover_image')) {
            $validated['cover_image_path'] = $this->storeCover($request);
        }

        $validated['slug'] = Str::slug($validated['title']).'-'.Str::random(5);
        $validated['author_id'] = auth()->id();

        if ($validated['status'] === 'published') {
            $validated['published_by'] = auth()->id();
            $validated['published_at'] = now();
        }

        $article = Article::create($validated);
        AuditLog::log('article.created', 'articles', $article->id, null, $article->toArray());

        return redirect()->route('admin.articles.index')->with('success', 'Article created.');
    }

    public function edit(int $id): Response
    {
        $article = Article::findOrFail($id);
        $categories = $this->editableCategories();

        return Inertia::render('admin/articles/edit', [
            'article' => $article,
            'categories' => $categories,
        ]);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $article = Article::findOrFail($id);
        $previous = $article->toArray();

        $validated = $request->validate([
            'category_id' => 'required|exists:article_categories,id',
            'title' => 'required|string|max:255',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'required|string',
            'status' => 'required|in:draft,pending_review,approved,published,archived',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'cover_image' => self::COVER_RULE,
            'remove_cover' => 'boolean',
        ]);

        $this->guardPublishing($request, $validated['status'], $article->status);

        unset($validated['cover_image'], $validated['remove_cover']);
        $previousCover = $article->cover_image_path;
        if ($request->hasFile('cover_image')) {
            $validated['cover_image_path'] = $this->storeCover($request);
        } elseif ($request->boolean('remove_cover')) {
            $validated['cover_image_path'] = null;
        }

        if ($validated['status'] === 'published' && ! $article->published_at) {
            $validated['published_by'] = auth()->id();
            $validated['published_at'] = now();
        }

        $article->update($validated);
        if ($previousCover !== $article->cover_image_path) {
            $this->deleteCover($previousCover);
        }
        AuditLog::log('article.updated', 'articles', $article->id, $previous, $article->fresh()->toArray());

        return redirect()->route('admin.articles.index')->with('success', 'Article updated.');
    }

    public function publish(int $id): RedirectResponse
    {
        $article = Article::findOrFail($id);
        $article->update([
            'status' => 'published',
            'published_by' => auth()->id(),
            'published_at' => now(),
        ]);

        AuditLog::log('article.published', 'articles', $article->id, ['status' => 'pending_review'], ['status' => 'published']);

        return back()->with('success', "Article '{$article->title}' published.");
    }

    public function destroy(int $id): RedirectResponse
    {
        $article = Article::findOrFail($id);
        $article->delete();

        AuditLog::log('article.deleted', 'articles', $id);

        return back()->with('success', 'Article deleted.');
    }

    private function guardPublishing(Request $request, string $status, ?string $current = null): void
    {
        $user = $request->user();

        abort_if(
            in_array($status, ['approved', 'published'], true) && $status !== $current
                && ! ($user->hasRole('super_admin') || $user->can('articles.publish')),
            403,
            'You do not have permission to publish articles.',
        );
    }

    private function storeCover(Request $request): string
    {
        $path = $request->file('cover_image')->store(self::COVER_FOLDER, 'public');
        if ($path === false) {
            throw new \RuntimeException('The uploaded image could not be stored.');
        }

        return $path;
    }

    /** Only pictures uploaded here are deleted; seeded ones are shared with events and other articles. */
    private function deleteCover(?string $path): void
    {
        if ($path && str_starts_with($path, self::COVER_FOLDER.'/')) {
            Storage::disk('public')->delete($path);
        }
    }

    /**
     * Categories with how many articles (deleted ones too) use each, so only unused ones can go.
     *
     * @return Collection<int, ArticleCategory>
     */
    private function editableCategories(): Collection
    {
        return ArticleCategory::withCount(['articles' => fn ($query) => $query->withTrashed()])
            ->orderBy('display_order')
            ->orderBy('id')
            ->get(['id', 'name']);
    }
}
