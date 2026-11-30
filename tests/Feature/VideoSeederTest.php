<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Video;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\VideoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class VideoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_video_seeder_seeds_five_videos_with_thumbnails_idempotently(): void
    {
        Storage::fake(config('video.disk'));

        $this->seed(DatabaseSeeder::class);
        $this->seed(VideoSeeder::class);

        $this->assertDatabaseCount('videos', 5);

        $videos = Video::all();
        $disk = Storage::disk(config('video.disk'));

        foreach ($videos as $video) {
            $disk->assertExists($video->file_path);
            $this->assertNotNull($video->thumbnail_path);
            $disk->assertExists($video->thumbnail_path);
        }

        $admin = User::where('email', 'admin@mediatama.test')->firstOrFail();
        $firstVideo = $videos->first();

        $this->actingAs($admin)
            ->get(route('videos.thumbnail', $firstVideo))
            ->assertOk();
    }
}
