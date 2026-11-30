<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class VideoStreamTest extends TestCase
{
    use RefreshDatabase;

    private function createVideoWithFile(User $admin): Video
    {
        Storage::fake('local');
        $content = str_repeat('0123456789', 50); // 500 bytes
        $path = 'videos/sample.mp4';
        Storage::disk('local')->put($path, $content);

        return Video::factory()->create([
            'file_path' => $path,
            'original_name' => 'sample.mp4',
            'mime_type' => 'video/mp4',
            'size' => strlen($content),
            'uploaded_by' => $admin->id,
        ]);
    }

    public function test_admin_can_stream_video(): void
    {
        $admin = User::factory()->admin()->create();
        $video = $this->createVideoWithFile($admin);

        $response = $this->actingAs($admin)->get(route('videos.stream', $video));

        $response->assertOk();
        $response->assertHeader('Content-Type', 'video/mp4');
        $this->assertStringContainsString('private', (string) $response->headers->get('Cache-Control'));
        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
    }

    public function test_customer_with_active_access_can_stream_video_and_supports_range(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = $this->createVideoWithFile($admin);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($customer)
            ->get(route('videos.stream', $video))
            ->assertOk();

        $rangeResponse = $this->actingAs($customer)
            ->withHeaders(['Range' => 'bytes=0-99'])
            ->get(route('videos.stream', $video));

        $rangeResponse->assertStatus(206);
        $rangeResponse->assertHeader('Content-Range', 'bytes 0-99/500');
    }

    public function test_customer_without_active_access_gets_403(): void
    {
        $admin = User::factory()->admin()->create();
        $video = $this->createVideoWithFile($admin);

        // No access
        $noAccessCustomer = User::factory()->customer()->create();
        $this->actingAs($noAccessCustomer)
            ->get(route('videos.stream', $video))
            ->assertForbidden();

        // Scheduled access
        $scheduledCustomer = User::factory()->customer()->create();
        VideoAccess::factory()->create([
            'user_id' => $scheduledCustomer->id,
            'video_id' => $video->id,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(2),
            'granted_by' => $admin->id,
        ]);
        $this->actingAs($scheduledCustomer)
            ->get(route('videos.stream', $video))
            ->assertForbidden();

        // Expired access
        $expiredCustomer = User::factory()->customer()->create();
        VideoAccess::factory()->create([
            'user_id' => $expiredCustomer->id,
            'video_id' => $video->id,
            'starts_at' => now()->subHours(2),
            'ends_at' => now()->subHour(),
            'granted_by' => $admin->id,
        ]);
        $this->actingAs($expiredCustomer)
            ->get(route('videos.stream', $video))
            ->assertForbidden();

        // Revoked access
        $revokedCustomer = User::factory()->customer()->create();
        VideoAccess::factory()->create([
            'user_id' => $revokedCustomer->id,
            'video_id' => $video->id,
            'revoked_at' => now(),
            'granted_by' => $admin->id,
        ]);
        $this->actingAs($revokedCustomer)
            ->get(route('videos.stream', $video))
            ->assertForbidden();
    }

    public function test_guest_is_redirected_and_soft_deleted_or_missing_video_returns_404(): void
    {
        $admin = User::factory()->admin()->create();
        $video = $this->createVideoWithFile($admin);

        $this->get(route('videos.stream', $video))
            ->assertRedirect('/login');

        // Soft-deleted video -> 404
        $video->delete();
        $this->actingAs($admin)
            ->get(route('videos.stream', $video))
            ->assertNotFound();

        // Physical file missing -> 404
        $missingFileVideo = Video::factory()->create([
            'file_path' => 'videos/nonexistent.mp4',
            'uploaded_by' => $admin->id,
        ]);
        $this->actingAs($admin)
            ->get(route('videos.stream', $missingFileVideo))
            ->assertNotFound();
    }
}
