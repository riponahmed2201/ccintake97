<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\AuditLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ArticleCategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $name = $this->validatedName($request);

        $slug = Str::slug($name) ?: 'category';
        if (ArticleCategory::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(5));
        }

        $category = ArticleCategory::create([
            'name' => $name,
            'slug' => $slug,
            'display_order' => (int) ArticleCategory::max('display_order') + 1,
        ]);
        AuditLog::log('article_category.created', 'articles', $category->id, null, ['name' => $name]);

        return back()->with('success', 'Category added.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $category = ArticleCategory::findOrFail($id);
        $previous = $category->name;
        // The slug stays, so existing links keep working.
        $category->update(['name' => $this->validatedName($request, $category->id)]);
        AuditLog::log('article_category.updated', 'articles', $category->id, ['name' => $previous], ['name' => $category->name]);

        return back()->with('success', 'Category renamed.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $category = ArticleCategory::findOrFail($id);

        // Deleted articles still point at their category.
        if (Article::withTrashed()->where('category_id', $category->id)->exists()) {
            return back()->withErrors(['name' => "\"{$category->name}\" has articles, so it cannot be deleted."]);
        }

        $category->delete();
        AuditLog::log('article_category.deleted', 'articles', $id, ['name' => $category->name], null);

        return back()->with('success', 'Category deleted.');
    }

    private function validatedName(Request $request, ?int $ignoreId = null): string
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:60', Rule::unique('article_categories', 'name')->ignore($ignoreId)],
        ], [
            'name.required' => 'Write a category name.',
            'name.unique' => 'There is already a category with this name.',
        ])['name'];
    }
}
