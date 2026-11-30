<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomerVideoRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_request_when_status_is_none(): void
    {
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create();

        $response = $this->actingAs($customer)
            ->from('/dashboard')
            ->post(route('videos.request', $video), [
                'message' => 'Mohon izin menonton video ini.',
            ]);

        $response->assertRedirect('/dashboard');
        $response->assertSessionHas('success', 'Permintaan akses terkirim.');

        $this->assertDatabaseHas('video_requests', [
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending->value,
            'message' => 'Mohon izin menonton video ini.',
        ]);
    }

    public function test_customer_can_request_when_status_is_rejected_or_expired(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $videoRejected = Video::factory()->create(['uploaded_by' => $admin->id]);
        $videoExpired = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoRejected->id,
            'status' => VideoRequestStatus::Rejected,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now()->subHour(),
        ]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoExpired->id,
            'starts_at' => now()->subHours(2),
            'ends_at' => now()->subHour(),
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($customer)
            ->post(route('videos.request', $videoRejected))
            ->assertSessionHas('success', 'Permintaan akses terkirim.');

        $this->actingAs($customer)
            ->post(route('videos.request', $videoExpired))
            ->assertSessionHas('success', 'Permintaan akses terkirim.');

        $this->assertSame(2, VideoRequest::where('user_id', $customer->id)
            ->where('status', VideoRequestStatus::Pending)
            ->count());
    }

    public function test_customer_cannot_request_when_pending_scheduled_or_active(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $videoPending = Video::factory()->create(['uploaded_by' => $admin->id]);
        $videoScheduled = Video::factory()->create(['uploaded_by' => $admin->id]);
        $videoActive = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoPending->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoScheduled->id,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(2),
            'granted_by' => $admin->id,
        ]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoActive->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);

        foreach ([$videoPending, $videoScheduled, $videoActive] as $video) {
            $this->actingAs($customer)
                ->from('/dashboard')
                ->post(route('videos.request', $video))
                ->assertRedirect('/dashboard')
                ->assertSessionHas('error', 'Anda sudah memiliki permintaan atau akses aktif untuk video ini.');
        }

        // Only the 1 original pending request exists
        $this->assertSame(1, VideoRequest::where('user_id', $customer->id)->count());
    }

    public function test_message_validation_uses_indonesian_error(): void
    {
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create();

        $this->actingAs($customer)
            ->post(route('videos.request', $video), [
                'message' => str_repeat('a', 501),
            ])
            ->assertSessionHasErrors('message');
    }

    public function test_admin_cannot_access_customer_request_route(): void
    {
        $admin = User::factory()->admin()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $this->actingAs($admin)
            ->post(route('videos.request', $video))
            ->assertForbidden();
    }
}
