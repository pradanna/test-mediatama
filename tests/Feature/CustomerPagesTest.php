<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CustomerPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_loads_videos_with_correct_access_statuses_and_excludes_deleted(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        $videoNone = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video None']);
        $videoPending = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Pending']);
        $videoActive = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Active']);
        $videoDeleted = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Deleted']);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoPending->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $startsAt = $baseTime->copy()->subHour();
        $endsAt = $baseTime->copy()->addHours(2);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoActive->id,
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'granted_by' => $admin->id,
        ]);

        $videoDeleted->delete();

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Dashboard', false)
                ->has('videos', 3)
                // Ordered newest first: videoActive, videoPending, videoNone
                ->where('videos.0.id', $videoActive->id)
                ->where('videos.0.access_status', 'active')
                ->where('videos.0.starts_at', $startsAt->toIso8601String())
                ->where('videos.0.ends_at', $endsAt->toIso8601String())
                ->where('videos.1.id', $videoPending->id)
                ->where('videos.1.access_status', 'pending')
                ->where('videos.1.starts_at', null)
                ->where('videos.1.ends_at', null)
                ->where('videos.2.id', $videoNone->id)
                ->where('videos.2.access_status', 'none')
            );
    }

    public function test_watch_redirects_when_inactive_and_renders_when_active(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        // Inactive (none) -> redirect to dashboard with flash error
        $this->actingAs($customer)
            ->get(route('videos.watch', $video))
            ->assertRedirect(route('dashboard'))
            ->assertSessionHas('error', 'Akses video ini tidak aktif. Silakan ajukan permintaan.');

        // Active -> 200 with props
        $endsAt = $baseTime->copy()->addHours(2);
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHour(),
            'ends_at' => $endsAt,
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($customer)
            ->get(route('videos.watch', $video))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Watch', false)
                ->where('video.id', $video->id)
                ->where('video.title', $video->title)
                ->where('video.description', $video->description)
                ->where('stream_url', route('videos.stream', $video))
                ->where('ends_at', $endsAt->toIso8601String())
                ->where('server_now', $baseTime->toIso8601String())
            );
    }

    public function test_watch_returns_404_for_soft_deleted_video(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);
        $video->delete();

        $this->actingAs($customer)
            ->get(route('videos.watch', $video))
            ->assertNotFound();
    }

    public function test_my_requests_only_shows_authenticated_customers_requests_including_deleted_videos(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $otherCustomer = User::factory()->customer()->create();

        $video = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Aktif']);
        $deletedVideo = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Terhapus']);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
            'message' => 'Pesan saya',
        ]);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $deletedVideo->id,
            'status' => VideoRequestStatus::Rejected,
            'admin_note' => 'Video dihapus oleh admin.',
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        VideoRequest::factory()->create([
            'user_id' => $otherCustomer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
            'message' => 'Milik orang lain',
        ]);

        $deletedVideo->delete();

        $this->actingAs($customer)
            ->get(route('requests.mine'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Requests', false)
                ->has('requests.data', 2)
                ->where('requests.data.0.video.id', $deletedVideo->id)
                ->where('requests.data.0.video.deleted', true)
                ->where('requests.data.0.status', 'rejected')
                ->where('requests.data.0.admin_note', 'Video dihapus oleh admin.')
                ->where('requests.data.1.video.id', $video->id)
                ->where('requests.data.1.video.deleted', false)
                ->where('requests.data.1.status', 'pending')
            );
    }
}
