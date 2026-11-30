<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use App\Services\VideoAccessService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class VideoAccessServiceTest extends TestCase
{
    use RefreshDatabase;

    private VideoAccessService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = app(VideoAccessService::class);
    }

    public function test_status_none_pending_and_rejected(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        // none
        $result = $this->service->statusFor($customer, $video);
        $this->assertSame('none', $result['status']);
        $this->assertNull($result['starts_at']);
        $this->assertNull($result['ends_at']);
        $this->assertTrue($this->service->canRequest($customer, $video));
        $this->assertFalse($this->service->canWatch($customer, $video));

        // pending
        $request = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $result = $this->service->statusFor($customer, $video);
        $this->assertSame('pending', $result['status']);
        $this->assertFalse($this->service->canRequest($customer, $video));
        $this->assertFalse($this->service->canWatch($customer, $video));

        // rejected
        $request->update([
            'status' => VideoRequestStatus::Rejected,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        $result = $this->service->statusFor($customer, $video);
        $this->assertSame('rejected', $result['status']);
        $this->assertTrue($this->service->canRequest($customer, $video));
        $this->assertFalse($this->service->canWatch($customer, $video));
    }

    public function test_status_transitions_with_travel_to_and_revocation(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $startsAt = $baseTime->copy()->addHour();
        $endsAt = $baseTime->copy()->addHours(3);

        $access = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'granted_by' => $admin->id,
            'revoked_at' => null,
        ]);

        // scheduled
        $scheduled = $this->service->statusFor($customer, $video);
        $this->assertSame('scheduled', $scheduled['status']);
        $this->assertTrue($scheduled['starts_at']->equalTo($startsAt));
        $this->assertTrue($scheduled['ends_at']->equalTo($endsAt));
        $this->assertFalse($this->service->canWatch($customer, $video));
        $this->assertFalse($this->service->canRequest($customer, $video));

        // active (at starts_at)
        $this->travelTo($startsAt);
        $active = $this->service->statusFor($customer, $video);
        $this->assertSame('active', $active['status']);
        $this->assertTrue($this->service->canWatch($customer, $video));
        $this->assertFalse($this->service->canRequest($customer, $video));

        // expired (at ends_at)
        $this->travelTo($endsAt);
        $expired = $this->service->statusFor($customer, $video);
        $this->assertSame('expired', $expired['status']);
        $this->assertTrue($expired['starts_at']->equalTo($startsAt));
        $this->assertTrue($expired['ends_at']->equalTo($endsAt));
        $this->assertFalse($this->service->canWatch($customer, $video));
        $this->assertTrue($this->service->canRequest($customer, $video));

        // revoked while inside range -> expired
        $this->travelTo($startsAt->copy()->addMinutes(30));
        $this->assertTrue($this->service->canWatch($customer, $video));

        $access->update(['revoked_at' => now()]);
        $revoked = $this->service->statusFor($customer, $video);
        $this->assertSame('expired', $revoked['status']);
        $this->assertTrue($revoked['starts_at']->equalTo($startsAt));
        $this->assertTrue($revoked['ends_at']->equalTo($endsAt));
        $this->assertFalse($this->service->canWatch($customer, $video));
        $this->assertTrue($this->service->canRequest($customer, $video));
    }

    public function test_priority_and_newer_between_expired_and_rejected(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        // T0: access created & expired
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHours(2),
            'ends_at' => $baseTime->copy()->subHour(),
            'granted_by' => $admin->id,
        ]);
        $this->assertSame('expired', $this->service->statusFor($customer, $video)['status']);

        // T1: customer requests again and gets rejected -> rejected is newer
        $this->travelTo($baseTime->copy()->addMinutes(10));
        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Rejected,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);
        $this->assertSame('rejected', $this->service->statusFor($customer, $video)['status']);

        // T2: admin grants access which later expires -> expired is newer
        $this->travelTo($baseTime->copy()->addMinutes(20));
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => now(),
            'ends_at' => now()->addMinutes(10),
            'granted_by' => $admin->id,
        ]);
        $this->travelTo($baseTime->copy()->addMinutes(35));
        $this->assertSame('expired', $this->service->statusFor($customer, $video)['status']);

        // Pending takes priority over expired/rejected
        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);
        $this->assertSame('pending', $this->service->statusFor($customer, $video)['status']);

        // Scheduled takes priority over pending
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(2),
            'granted_by' => $admin->id,
        ]);
        $this->assertSame('scheduled', $this->service->statusFor($customer, $video)['status']);

        // Active takes priority over scheduled
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => now()->subMinute(),
            'ends_at' => now()->addMinutes(30),
            'granted_by' => $admin->id,
        ]);
        $this->assertSame('active', $this->service->statusFor($customer, $video)['status']);
    }

    public function test_admin_can_always_watch(): void
    {
        $admin = User::factory()->admin()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $this->assertTrue($this->service->canWatch($admin, $video));
    }

    public function test_statuses_for_10_videos_avoids_n_plus_one(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $videos = Video::factory()->count(10)->create(['uploaded_by' => $admin->id]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videos[0]->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videos[1]->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        DB::flushQueryLog();
        DB::enableQueryLog();

        $statuses = $this->service->statusesFor($customer, $videos);

        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertLessThanOrEqual(3, count($queries));
        $this->assertCount(10, $statuses);
        $this->assertSame('active', $statuses[$videos[0]->id]['status']);
        $this->assertSame('pending', $statuses[$videos[1]->id]['status']);
        $this->assertSame('none', $statuses[$videos[2]->id]['status']);
        $this->assertSame([], $this->service->statusesFor($customer, collect()));
    }

    public function test_close_open_access_for_user_and_video(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $otherCustomer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);
        $otherVideo = Video::factory()->create(['uploaded_by' => $admin->id]);

        $this->actingAs($admin);

        // Active & scheduled accesses for customer on video
        $activeAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);
        $scheduledAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $otherVideo->id,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(2),
            'granted_by' => $admin->id,
        ]);
        // Already expired access should stay unrevoked
        $expiredAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => now()->subHours(3),
            'ends_at' => now()->subHour(),
            'granted_by' => $admin->id,
        ]);

        // Pending & approved requests
        $pendingReq = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);
        $approvedReq = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $otherVideo->id,
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now()->subDay(),
        ]);

        // Other customer's access on $video
        $otherCustomerAccess = VideoAccess::factory()->create([
            'user_id' => $otherCustomer->id,
            'video_id' => $video->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);
        $otherCustomerPending = VideoRequest::factory()->create([
            'user_id' => $otherCustomer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        // Close for $customer
        $this->service->closeOpenAccessFor($customer, 'Customer dihapus oleh admin.');

        $this->assertNotNull($activeAccess->fresh()->revoked_at);
        $this->assertNotNull($scheduledAccess->fresh()->revoked_at);
        $this->assertNull($expiredAccess->fresh()->revoked_at);

        $pendingReq->refresh();
        $this->assertSame(VideoRequestStatus::Rejected, $pendingReq->status);
        $this->assertSame('Customer dihapus oleh admin.', $pendingReq->admin_note);
        $this->assertNotNull($pendingReq->reviewed_at);
        $this->assertSame($admin->id, $pendingReq->reviewed_by);

        $this->assertSame(VideoRequestStatus::Approved, $approvedReq->fresh()->status);

        // Other customer unaffected so far
        $this->assertNull($otherCustomerAccess->fresh()->revoked_at);
        $this->assertSame(VideoRequestStatus::Pending, $otherCustomerPending->fresh()->status);

        // Close for $video
        $this->service->closeOpenAccessFor($video, 'Video dihapus oleh admin.');

        $this->assertNotNull($otherCustomerAccess->fresh()->revoked_at);
        $otherCustomerPending->refresh();
        $this->assertSame(VideoRequestStatus::Rejected, $otherCustomerPending->status);
        $this->assertSame('Video dihapus oleh admin.', $otherCustomerPending->admin_note);
        $this->assertSame($admin->id, $otherCustomerPending->reviewed_by);
    }
}
