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
}
