<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ArticleCategoryTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        $this->admin = User::factory()->create();
        $this->admin->assignRole('super_admin');
        $this->actingAs($this->admin);
    }

    public function test_admin_can_add_rename_and_delete_a_category(): void
    {
        $this->post('/admin/articles/categories', ['name' => 'Sports'])->assertSessionHasNoErrors();
        $category = ArticleCategory::where('name', 'Sports')->firstOrFail();

        $this->post('/admin/articles/categories', ['name' => 'Sports'])->assertSessionHasErrors('name');

        $this->put("/admin/articles/categories/{$category->id}", ['name' => 'Games'])->assertSessionHasNoErrors();
        $this->assertSame('Games', $category->fresh()->name);
        $this->assertSame('sports', $category->fresh()->slug);

        $this->delete("/admin/articles/categories/{$category->id}")->assertSessionHasNoErrors();
        $this->assertModelMissing($category);
    }

    public function test_a_category_with_articles_even_deleted_ones_is_kept(): void
    {
        $category = ArticleCategory::firstOrFail();
        Article::create([
            'category_id' => $category->id,
            'title' => 'Old',
            'slug' => 'old',
            'body' => 'x',
            'author_id' => $this->admin->id,
            'status' => 'draft',
        ])->delete();

        $this->delete("/admin/articles/categories/{$category->id}")->assertSessionHasErrors('name');
        $this->assertModelExists($category);
    }
}
