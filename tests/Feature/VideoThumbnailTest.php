<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VideoThumbnailTest extends TestCase
{
    use RefreshDatabase;

    public function test_upload_replace_remove_and_soft_delete_keeps_thumbnail(): void
    {
        Storage::fake(config('video.disk'));
        $admin = User::factory()->admin()->create();

        // Create with thumbnail
        $this->actingAs($admin)
            ->post(route('admin.videos.store'), [
                'title' => 'Video Dengan Thumbnail',
                'description' => 'Deskripsi',
                'file' => UploadedFile::fake()->create('video.mp4', 500, 'video/mp4'),
                'thumbnail' => UploadedFile::fake()->image('thumb1.jpg', 320, 180),
            ])
            ->assertRedirect(route('admin.videos.index'));

        $video = Video::where('title', 'Video Dengan Thumbnail')->firstOrFail();
        $firstThumb = $video->thumbnail_path;

        $this->assertNotNull($firstThumb);
        $this->assertStringStartsWith('thumbnails/', $firstThumb);
        Storage::disk(config('video.disk'))->assertExists($firstThumb);

        // Update with new thumbnail -> old thumbnail deleted
        $this->actingAs($admin)
            ->post(route('admin.videos.update', $video), [
                '_method' => 'PUT',
                'title' => 'Video Dengan Thumbnail',
                'description' => 'Deskripsi',
                'thumbnail' => UploadedFile::fake()->image('thumb2.png', 320, 180),
            ])
            ->assertRedirect(route('admin.videos.index'));

        $secondThumb = $video->fresh()->thumbnail_path;
        $this->assertNotNull($secondThumb);
        $this->assertNotSame($firstThumb, $secondThumb);
        Storage::disk(config('video.disk'))->assertMissing($firstThumb);
        Storage::disk(config('video.disk'))->assertExists($secondThumb);

        // remove_thumbnail = true deletes thumbnail and sets null
        $this->actingAs($admin)
            ->post(route('admin.videos.update', $video), [
                '_method' => 'PUT',
                'title' => 'Video Tanpa Thumbnail',
                'description' => 'Deskripsi',
                'remove_thumbnail' => true,
            ])
            ->assertRedirect(route('admin.videos.index'));

        $this->assertNull($video->fresh()->thumbnail_path);
        Storage::disk(config('video.disk'))->assertMissing($secondThumb);

        // Soft delete keeps thumbnail file
        $thirdThumb = UploadedFile::fake()->image('thumb3.webp', 320, 180)
            ->store(config('video.thumbnail_directory'), config('video.disk'));
        $video->update(['thumbnail_path' => $thirdThumb]);

        $this->actingAs($admin)
            ->delete(route('admin.videos.destroy', $video))
            ->assertRedirect(route('admin.videos.index'));

        $this->assertSoftDeleted($video);
        Storage::disk(config('video.disk'))->assertExists($thirdThumb);
    }

    public function test_thumbnail_validation_rejects_non_image_or_oversized_file(): void
    {
        Storage::fake(config('video.disk'));
        $admin = User::factory()->admin()->create();

        // Non-image
        $this->actingAs($admin)
            ->post(route('admin.videos.store'), [
                'title' => 'Invalid Thumb',
                'file' => UploadedFile::fake()->create('video.mp4', 500, 'video/mp4'),
                'thumbnail' => UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf'),
            ])
            ->assertSessionHasErrors('thumbnail');

        // > 2 MB (2048 KB)
        $this->actingAs($admin)
            ->post(route('admin.videos.store'), [
                'title' => 'Oversized Thumb',
                'file' => UploadedFile::fake()->create('video.mp4', 500, 'video/mp4'),
                'thumbnail' => UploadedFile::fake()->image('big.jpg')->size(3000),
            ])
            ->assertSessionHasErrors('thumbnail');
    }

    public function test_thumbnail_route_permissions_caching_and_404s(): void
    {
        Storage::fake(config('video.disk'));
        $admin = User::factory()->admin()->create();
        $customerWithoutAccess = User::factory()->customer()->create();

        $thumbFile = UploadedFile::fake()->image('thumb.jpg', 320, 180);
        $thumbPath = $thumbFile->store(config('video.thumbnail_directory'), config('video.disk'));

        $videoWithThumb = Video::factory()->create([
            'uploaded_by' => $admin->id,
            'thumbnail_path' => $thumbPath,
        ]);
        $videoWithoutThumb = Video::factory()->create([
            'uploaded_by' => $admin->id,
            'thumbnail_path' => null,
        ]);

        // Guest -> login
        $this->get(route('videos.thumbnail', $videoWithThumb))
            ->assertRedirect(route('login'));

        // Admin -> 200 + headers + 304 Not Modified
        $adminResponse = $this->actingAs($admin)
            ->get(route('videos.thumbnail', $videoWithThumb));

        $adminResponse->assertOk();
        $this->assertStringContainsString('private', (string) $adminResponse->headers->get('Cache-Control'));
        $this->assertStringContainsString('max-age=86400', (string) $adminResponse->headers->get('Cache-Control'));
        $etag = $adminResponse->headers->get('ETag');
        $this->assertNotNull($etag);
        $this->assertNotNull($adminResponse->headers->get('Last-Modified'));

        $this->actingAs($admin)
            ->get(route('videos.thumbnail', $videoWithThumb), ['If-None-Match' => $etag])
            ->assertStatus(304);

        // Customer without video access -> 200
        $this->actingAs($customerWithoutAccess)
            ->get(route('videos.thumbnail', $videoWithThumb))
            ->assertOk();

        // Video without thumbnail -> 404
        $this->actingAs($admin)
            ->get(route('videos.thumbnail', $videoWithoutThumb))
            ->assertNotFound();

        // Soft-deleted video -> 404
        $videoWithThumb->delete();
        $this->actingAs($admin)
            ->get(route('videos.thumbnail', $videoWithThumb))
            ->assertNotFound();
    }

    public function test_thumbnail_url_is_present_across_all_video_props(): void
    {
        Storage::fake(config('video.disk'));
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        $thumbPath = UploadedFile::fake()->image('thumb.jpg', 320, 180)
            ->store(config('video.thumbnail_directory'), config('video.disk'));

        $videoWithoutThumb = Video::factory()->create([
            'uploaded_by' => $admin->id,
            'title' => 'Alpha',
            'thumbnail_path' => null,
        ]);
        $videoWithThumb = Video::factory()->create([
            'uploaded_by' => $admin->id,
            'title' => 'Beta',
            'thumbnail_path' => $thumbPath,
        ]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoWithThumb->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoWithThumb->id,
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        $expectedUrl = $videoWithThumb->thumbnailUrl();
        $this->assertNotNull($expectedUrl);
        $this->assertNull($videoWithoutThumb->thumbnailUrl());

        // Customer dashboard
        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.0.id', $videoWithThumb->id)
                ->where('videos.0.thumbnail_url', $expectedUrl)
                ->where('videos.1.id', $videoWithoutThumb->id)
                ->where('videos.1.thumbnail_url', null)
            );

        // Customer watch
        $this->actingAs($customer)
            ->get(route('videos.watch', $videoWithThumb))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('video.thumbnail_url', $expectedUrl)
            );

        // Admin videos index
        $this->actingAs($admin)
            ->get(route('admin.videos.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.data.0.thumbnail_url', $expectedUrl)
                ->where('videos.data.1.thumbnail_url', null)
            );

        // Admin videos edit
        $this->actingAs($admin)
            ->get(route('admin.videos.edit', $videoWithThumb))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('video.thumbnail_url', $expectedUrl)
            );

        // Admin dashboard popular_videos
        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('popular_videos.0.id', $videoWithThumb->id)
                ->where('popular_videos.0.thumbnail_url', $expectedUrl)
            );
    }
}
