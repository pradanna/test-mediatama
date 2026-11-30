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

class AdminVideoTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_upload_video_to_private_storage_and_view_index(): void
    {
        Storage::fake('local');
        $admin = User::factory()->admin()->create();
        $file = UploadedFile::fake()->create('a.mp4', 1000, 'video/mp4');

        $response = $this->actingAs($admin)->post(route('admin.videos.store'), [
            'title' => 'Tutorial Laravel',
            'description' => 'Materi dasar',
            'file' => $file,
        ]);

        $response->assertRedirect(route('admin.videos.index'));
        $response->assertSessionHas('success', 'Video berhasil diunggah.');

        $video = Video::firstOrFail();
        $this->assertSame('Tutorial Laravel', $video->title);
        $this->assertSame('a.mp4', $video->original_name);
        $this->assertSame($admin->id, $video->uploaded_by);
        $this->assertStringStartsWith('videos/', $video->file_path);
        Storage::disk('local')->assertExists($video->file_path);

        // File is not accessible via public /storage URL
        $this->get('/storage/'.$video->file_path)->assertNotFound();

        $this->actingAs($admin)
            ->get(route('admin.videos.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Videos/Index', false)
                ->has('videos.data', 1)
                ->where('videos.data.0.id', $video->id)
                ->where('videos.data.0.title', 'Tutorial Laravel')
                ->where('videos.data.0.stream_url', route('videos.stream', $video))
                ->missing('videos.data.0.file_path')
            );
    }

    public function test_upload_rejects_oversized_or_non_video_files(): void
    {
        Storage::fake('local');
        $admin = User::factory()->admin()->create();

        $maxKb = config('video.max_size_mb') * 1024;
        $tooBig = UploadedFile::fake()->create('big.mp4', $maxKb + 100, 'video/mp4');

        $this->actingAs($admin)
            ->post(route('admin.videos.store'), [
                'title' => 'Terlalu Besar',
                'file' => $tooBig,
            ])
            ->assertSessionHasErrors('file');

        $nonVideo = UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf');

        $this->actingAs($admin)
            ->post(route('admin.videos.store'), [
                'title' => 'Bukan Video',
                'file' => $nonVideo,
            ])
            ->assertSessionHasErrors('file');

        $this->assertDatabaseCount('videos', 0);
    }

    public function test_admin_can_update_video_and_replacing_file_deletes_old_file(): void
    {
        Storage::fake('local');
        $admin = User::factory()->admin()->create();
        $oldFile = UploadedFile::fake()->create('old.mp4', 500, 'video/mp4');
        $oldPath = $oldFile->store('videos', 'local');

        $video = Video::factory()->create([
            'title' => 'Judul Lama',
            'file_path' => $oldPath,
            'original_name' => 'old.mp4',
            'uploaded_by' => $admin->id,
        ]);

        // Update metadata without replacing file
        $this->actingAs($admin)
            ->post(route('admin.videos.update', $video), [
                '_method' => 'PUT',
                'title' => 'Judul Baru',
                'description' => 'Deskripsi Baru',
            ])
            ->assertRedirect(route('admin.videos.index'));

        $video->refresh();
        $this->assertSame('Judul Baru', $video->title);
        $this->assertSame($oldPath, $video->file_path);
        Storage::disk('local')->assertExists($oldPath);

        // Update with a new file -> old file deleted
        $newFile = UploadedFile::fake()->create('new.webm', 800, 'video/webm');
        $this->actingAs($admin)
            ->post(route('admin.videos.update', $video), [
                '_method' => 'PUT',
                'title' => 'Judul Final',
                'file' => $newFile,
            ])
            ->assertRedirect(route('admin.videos.index'));

        $video->refresh();
        $this->assertSame('Judul Final', $video->title);
        $this->assertSame('new.webm', $video->original_name);
        $this->assertNotSame($oldPath, $video->file_path);
        Storage::disk('local')->assertMissing($oldPath);
        Storage::disk('local')->assertExists($video->file_path);
    }

    public function test_admin_soft_deletes_video_keeps_file_and_closes_open_access_and_requests(): void
    {
        Storage::fake('local');
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $file = UploadedFile::fake()->create('keep.mp4', 500, 'video/mp4');
        $path = $file->store('videos', 'local');

        $video = Video::factory()->create([
            'file_path' => $path,
            'uploaded_by' => $admin->id,
        ]);

        $activeAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'granted_by' => $admin->id,
        ]);

        $pendingRequest = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.videos.destroy', $video))
            ->assertRedirect(route('admin.videos.index'))
            ->assertSessionHas('success', 'Video berhasil dihapus.');

        $this->assertSoftDeleted($video);
        Storage::disk('local')->assertExists($path);

        $activeAccess->refresh();
        $this->assertNotNull($activeAccess->revoked_at);

        $pendingRequest->refresh();
        $this->assertSame(VideoRequestStatus::Rejected, $pendingRequest->status);
        $this->assertSame('Video dihapus oleh admin.', $pendingRequest->admin_note);
        $this->assertSame($admin->id, $pendingRequest->reviewed_by);
        $this->assertNotNull($pendingRequest->reviewed_at);

        // Deleted video does not appear in admin index
        $this->actingAs($admin)
            ->get(route('admin.videos.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('videos.data', 0)
            );
    }
}
