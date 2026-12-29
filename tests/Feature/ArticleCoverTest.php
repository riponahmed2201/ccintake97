<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ArticleCoverTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('public');
        $admin = User::factory()->create();
        $admin->assignRole('super_admin');
        $this->actingAs($admin);
    }

    private function fields(array $extra = []): array
    {
        return [
            'category_id' => ArticleCategory::firstOrFail()->id,
            'title' => 'Reunion news',
            'body' => 'Details.',
            'status' => 'published',
            ...$extra,
        ];
    }

    public function test_cover_can_be_added_kept_replaced_and_removed(): void
    {
        $this->post('/admin/articles', $this->fields(['cover_image' => UploadedFile::fake()->image('a.jpg')]))
            ->assertSessionHasNoErrors();
        $article = Article::where('title', 'Reunion news')->firstOrFail();
        $first = $article->cover_image_path;
        Storage::disk('public')->assertExists($first);

        $this->put("/admin/articles/{$article->id}", $this->fields())->assertSessionHasNoErrors();
        $this->assertSame($first, $article->fresh()->cover_image_path);

        $this->post("/admin/articles/{$article->id}", $this->fields([
            '_method' => 'put',
            'cover_image' => UploadedFile::fake()->image('b.jpg'),
        ]))->assertSessionHasNoErrors();
        $second = $article->fresh()->cover_image_path;
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->put("/admin/articles/{$article->id}", $this->fields(['remove_cover' => true]))->assertSessionHasNoErrors();
        $this->assertNull($article->fresh()->cover_image_path);
        Storage::disk('public')->assertMissing($second);
    }

    public function test_removing_a_shared_seeded_picture_leaves_the_file(): void
    {
        Storage::disk('public')->put('articles/shared.jpg', 'x');
        $this->post('/admin/articles', $this->fields());
        $article = Article::where('title', 'Reunion news')->firstOrFail();
        $article->update(['cover_image_path' => 'articles/shared.jpg']);

        $this->put("/admin/articles/{$article->id}", $this->fields(['remove_cover' => true]));

        Storage::disk('public')->assertExists('articles/shared.jpg');
    }

    public function test_cover_must_be_a_picture(): void
    {
        $this->post('/admin/articles', $this->fields(['cover_image' => UploadedFile::fake()->create('a.pdf', 10)]))
            ->assertSessionHasErrors('cover_image');
    }
}
