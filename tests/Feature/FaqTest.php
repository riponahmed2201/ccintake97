<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Faq;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FaqTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        $this->admin = User::factory()->create();
        $this->admin->assignRole('super_admin');
    }

    private function save(array $items)
    {
        return $this->actingAs($this->admin)->post('/admin/cms/sections/config', ['section' => 'faq', 'items' => $items]);
    }

    public function test_about_page_shows_the_default_questions_until_an_admin_saves(): void
    {
        $this->get('/about')->assertInertia(fn ($page) => $page->has('faq', count(Faq::DEFAULTS)));
    }

    public function test_admin_changes_appear_on_the_about_page_and_all_can_be_removed(): void
    {
        $this->save([['q' => 'New question?', 'a' => 'New answer.']])->assertSessionHasNoErrors();
        $this->get('/about')->assertInertia(fn ($page) => $page
            ->has('faq', 1)
            ->where('faq.0.q', 'New question?'));

        $this->save([])->assertSessionHasNoErrors();
        $this->get('/about')->assertInertia(fn ($page) => $page->has('faq', 0));
    }

    public function test_a_question_needs_an_answer(): void
    {
        $this->save([['q' => 'Only a question?', 'a' => '']])->assertSessionHasErrors('items.0.a');
        $this->assertSame(Faq::DEFAULTS, Faq::items());
    }
}
