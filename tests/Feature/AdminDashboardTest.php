<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_returns_accurate_stats(): void
    {
        $admin = User::factory()->admin()->create();
        $customers = User::factory()->customer()->count(3)->create();
        $deletedCustomer = User::factory()->customer()->create();
        $deletedCustomer->delete();

        $videos = Video::factory()->count(2)->create(['uploaded_by' => $admin->id]);
        $deletedVideo = Video::factory()->create(['uploaded_by' => $admin->id]);
        $deletedVideo->delete();

        // 2 pending requests, 1 approved, 1 rejected
        VideoRequest::factory()->count(2)->create([
            'user_id' => $customers[0]->id,
            'video_id' => $videos[0]->id,
            'status' => VideoRequestStatus::Pending,
        ]);
        VideoRequest::factory()->create([
            'user_id' => $customers[1]->id,
            'video_id' => $videos[0]->id,
            'status' => VideoRequestStatus::Approved,
        ]);
        VideoRequest::factory()->create([
            'user_id' => $customers[2]->id,
            'video_id' => $videos[1]->id,
            'status' => VideoRequestStatus::Rejected,
        ]);

        // 2 active accesses, 1 scheduled, 1 expired, 1 revoked
        VideoAccess::factory()->count(2)->create([
            'user_id' => $customers[0]->id,
            'video_id' => $videos[0]->id,
            'granted_by' => $admin->id,
        ]);
        VideoAccess::factory()->create([
            'user_id' => $customers[1]->id,
            'video_id' => $videos[1]->id,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(3),
            'granted_by' => $admin->id,
        ]);
        VideoAccess::factory()->create([
            'user_id' => $customers[2]->id,
            'video_id' => $videos[0]->id,
            'starts_at' => now()->subHours(3),
            'ends_at' => now()->subHour(),
            'granted_by' => $admin->id,
        ]);
        VideoAccess::factory()->create([
            'user_id' => $customers[2]->id,
            'video_id' => $videos[1]->id,
            'revoked_at' => now(),
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard', false)
                ->where('stats.customers', 3)
                ->where('stats.videos', 2)
                ->where('stats.pending_requests', 2)
                ->where('stats.active_accesses', 2)
            );
    }

    public function test_admin_dashboard_insights_order_limits_and_exclusions(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create(['name' => 'Aktif']);
        $deletedCustomer = User::factory()->customer()->create(['name' => 'Terhapus']);

        $videoA = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Alpha']);
        $videoB = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Beta']);
        $videoUnused = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Unused']);
        $deletedVideo = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Deleted']);

        // 6 pending requests (oldest first, max 5)
        $pendingIds = [];
        for ($i = 0; $i < 6; $i++) {
            $this->travelTo($baseTime->copy()->addMinutes($i));
            $req = VideoRequest::factory()->create([
                'user_id' => $i === 0 ? $deletedCustomer->id : $customer->id,
                'video_id' => $i < 3 ? $videoA->id : $videoB->id,
                'status' => VideoRequestStatus::Pending,
                'message' => "Pesan {$i}",
            ]);
            $pendingIds[] = $req->id;
        }

        // 1 request for deletedVideo (should NOT appear in popular_videos)
        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $deletedVideo->id,
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => $baseTime->copy()->addMinutes(10),
        ]);

        // Extra request on videoB so videoA=3, videoB=4 -> videoB first in popular_videos
        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoB->id,
            'status' => VideoRequestStatus::Rejected,
            'reviewed_by' => $admin->id,
            'reviewed_at' => $baseTime->copy()->addMinutes(11),
        ]);

        $this->travelTo($baseTime->copy()->addMinutes(15));

        // Expiring accesses within 24h (create 6 valid + 1 revoked + 1 >24h + 1 scheduled)
        $expiringIds = [];
        for ($i = 1; $i <= 6; $i++) {
            $acc = VideoAccess::factory()->create([
                'user_id' => $customer->id,
                'video_id' => $videoA->id,
                'starts_at' => now()->subHour(),
                'ends_at' => now()->addHours($i),
                'granted_by' => $admin->id,
            ]);
            $expiringIds[] = $acc->id;
        }

        // Revoked -> excluded from expiring_accesses
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoA->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addMinutes(30),
            'revoked_at' => now(),
            'granted_by' => $admin->id,
        ]);

        // > 24 hours -> excluded from expiring_accesses
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoB->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHours(25),
            'granted_by' => $admin->id,
        ]);

        // Scheduled -> excluded from expiring_accesses
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $videoB->id,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(3),
            'granted_by' => $admin->id,
        ]);

        $deletedCustomer->delete();
        $deletedVideo->delete();

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard', false)
                // pending_list: oldest first, max 5, soft-deleted customer marked
                ->has('pending_list', 5)
                ->where('pending_list.0.id', $pendingIds[0])
                ->where('pending_list.0.customer.deleted', true)
                ->where('pending_list.4.id', $pendingIds[4])
                // expiring_accesses: ends_at asc, max 5
                ->has('expiring_accesses', 5)
                ->where('expiring_accesses.0.id', $expiringIds[0])
                ->where('expiring_accesses.4.id', $expiringIds[4])
                // popular_videos: excludes deletedVideo and videoUnused, ordered by requests_count desc
                ->has('popular_videos', 2)
                ->where('popular_videos.0.id', $videoB->id)
                ->where('popular_videos.0.requests_count', 4)
                ->where('popular_videos.0.active_accesses_count', 1)
                ->where('popular_videos.1.id', $videoA->id)
                ->where('popular_videos.1.requests_count', 3)
                ->where('popular_videos.1.active_accesses_count', 6)
            );
    }

    public function test_recent_activities_includes_all_five_types_in_descending_order_and_respects_query_budget(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        // 1. request_created at T+1
        $this->travelTo($baseTime->copy()->addMinutes(1));
        $req1 = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        // 2. request_created at T+2, request_approved at T+3
        $this->travelTo($baseTime->copy()->addMinutes(2));
        $req2 = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);
        $this->travelTo($baseTime->copy()->addMinutes(3));
        $req2->update([
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        // 3. request_rejected at T+4
        $this->travelTo($baseTime->copy()->addMinutes(4));
        $req1->update([
            'status' => VideoRequestStatus::Rejected,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        // 4. access_granted (video_request_id = null) at T+5
        $this->travelTo($baseTime->copy()->addMinutes(5));
        $directAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => null,
            'granted_by' => $admin->id,
        ]);

        // 5. access_revoked at T+6
        $this->travelTo($baseTime->copy()->addMinutes(6));
        $directAccess->update(['revoked_at' => now()]);

        DB::flushQueryLog();
        DB::enableQueryLog();

        $response = $this->actingAs($admin)->get(route('admin.dashboard'));

        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertLessThanOrEqual(12, count($queries), 'Dashboard query count exceeded 12: '.count($queries));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard', false)
                ->has('recent_activities', 6)
                ->where('recent_activities.0.type', 'access_revoked')
                ->where('recent_activities.1.type', 'access_granted')
                ->where('recent_activities.2.type', 'request_rejected')
                ->where('recent_activities.3.type', 'request_approved')
                ->where('recent_activities.4.type', 'request_created')
                ->where('recent_activities.5.type', 'request_created')
            );
    }
}
