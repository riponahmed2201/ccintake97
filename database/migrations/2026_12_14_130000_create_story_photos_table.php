<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cadet photographs from the batch representatives' folders, bundled in public/images/story.
     * Captions only say what is visible; admins can edit them in Admin → Our Story Photos.
     *
     * @var array<int, array{0: string, 1: string, 2: string}> [image, title, college code]
     */
    private const PHOTOS = [
        ['mcc-classroom.jpg', 'In the classroom', 'MCC'],
        ['ccc-batch.jpg', 'Batch photograph', 'CCC'],
        ['ccr-parade.jpg', 'On parade', 'CCR'],
        ['jcc-lake.jpg', 'By the lake', 'JCC'],
        ['jcc-hunayn-house.jpg', 'In front of Hunayn House', 'JCC'],
        ['bcc-batch.jpg', 'Batch photograph', 'BCC'],
        ['bcc-sports.jpg', 'Sports team', 'BCC'],
        ['pcc-grounds.jpg', 'On the college grounds', 'PCC'],
        ['scc-parade.jpg', 'On parade', 'SCC'],
        ['scc-group.jpg', 'Group photograph', 'SCC'],
    ];

    public function up(): void
    {
        Schema::create('story_photos', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('place_label', 60)->nullable();
            $table->string('image_path');
            $table->unsignedSmallInteger('width')->nullable();
            $table->unsignedSmallInteger('height')->nullable();
            $table->unsignedInteger('display_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        foreach (self::PHOTOS as $i => [$file, $title, $college]) {
            $size = @getimagesize(public_path('images/story/'.$file));

            DB::table('story_photos')->insert([
                'title' => $title,
                'place_label' => $college,
                'image_path' => '/images/story/'.$file,
                'width' => $size[0] ?? null,
                'height' => $size[1] ?? null,
                'display_order' => $i + 1,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('story_photos');
    }
};
