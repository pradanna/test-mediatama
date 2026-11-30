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

class ActivityLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_six_event_types_are_logged_with_correct_fields_and_descending_order(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create(['name' => 'Admin Utama']);
        $customer = User::factory()->customer()->create(['name' => 'Budi']);
        $video = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video A']);

        // T+1: request_created (req1)
        $this->travelTo($baseTime->copy()->addMinutes(1));
        $req1 = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
            'message' => 'Minta akses 1',
        ]);

        // T+2: request_approved (req1) + access from request (starts T+2, ends T+4)
        $this->travelTo($baseTime->copy()->addMinutes(2));
        $starts1 = $baseTime->copy()->addMinutes(2);
        $ends1 = $baseTime->copy()->addMinutes(4);
        $req1->update([
            'status' => VideoRequestStatus::Approved,
            'admin_note' => 'Silakan tonton',
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);
        $accessFromReq = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => $req1->id,
            'starts_at' => $starts1,
            'ends_at' => $ends1,
            'granted_by' => $admin->id,
        ]);

        // T+4: accessFromReq expires -> access_expired (at T+4, actor = null)
        // T+5: request_created (req2)
        $this->travelTo($baseTime->copy()->addMinutes(5));
        $req2 = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
            'message' => 'Minta akses 2',
        ]);

        // T+6: request_rejected (req2)
        $this->travelTo($baseTime->copy()->addMinutes(6));
        $req2->update([
            'status' => VideoRequestStatus::Rejected,
            'admin_note' => 'Kuota penuh',
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        // T+7: access_granted (direct, video_request_id = null)
        $this->travelTo($baseTime->copy()->addMinutes(7));
        $directAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => null,
            'starts_at' => now(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);

        // T+8: access_revoked with revoked_by = admin
        $this->travelTo($baseTime->copy()->addMinutes(8));
        $directAccess->update([
            'revoked_at' => now(),
            'revoked_by' => $admin->id,
        ]);

        // T+9: access_revoked with revoked_by = null -> actor = Admin
        $this->travelTo($baseTime->copy()->addMinutes(9));
        $legacyRevoked = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => null,
            'starts_at' => now()->subMinute(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
            'created_at' => $baseTime->copy()->addMinutes(8)->addSeconds(30),
            'revoked_at' => now(),
            'revoked_by' => null,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.logs.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Logs/Index', false)
                ->has('logs.data', 9)
                // T+9: access_revoked (null revoked_by -> Admin)
                ->where('logs.data.0.key', 'access_revoked-'.$legacyRevoked->id)
                ->where('logs.data.0.type', 'access_revoked')
                ->where('logs.data.0.actor', ['id' => null, 'name' => 'Admin'])
                // T+8.5: access_granted (legacyRevoked)
                ->where('logs.data.1.key', 'access_granted-'.$legacyRevoked->id)
                // T+8: access_revoked with admin actor
                ->where('logs.data.2.key', 'access_revoked-'.$directAccess->id)
                ->where('logs.data.2.actor', ['id' => $admin->id, 'name' => 'Admin Utama'])
                // T+7: access_granted
                ->where('logs.data.3.key', 'access_granted-'.$directAccess->id)
                ->where('logs.data.3.period.starts_at', $directAccess->starts_at->toIso8601String())
                ->where('logs.data.3.period.ends_at', $directAccess->ends_at->toIso8601String())
                ->where('logs.data.3.note', null)
                // T+6: request_rejected
                ->where('logs.data.4.key', 'request_rejected-'.$req2->id)
                ->where('logs.data.4.note', 'Kuota penuh')
                ->where('logs.data.4.period', null)
                // T+5: request_created
                ->where('logs.data.5.key', 'request_created-'.$req2->id)
                ->where('logs.data.5.actor', ['id' => $customer->id, 'name' => 'Budi'])
                ->where('logs.data.5.note', 'Minta akses 2')
                // T+4: access_expired (actor = null)
                ->where('logs.data.6.key', 'access_expired-'.$accessFromReq->id)
                ->where('logs.data.6.actor', null)
                ->where('logs.data.6.period.ends_at', $ends1->toIso8601String())
                // T+2: request_approved (has period & note)
                ->where('logs.data.7.key', 'request_approved-'.$req1->id)
                ->where('logs.data.7.note', 'Silakan tonton')
                ->where('logs.data.7.period.starts_at', $starts1->toIso8601String())
                // T+1: request_created (req1)
                ->where('logs.data.8.key', 'request_created-'.$req1->id)
            );
    }

    public function test_admin_filters_pagination_and_invalid_values_ignored(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customerA = User::factory()->customer()->create(['name' => 'Customer A']);
        $customerB = User::factory()->customer()->create(['name' => 'Customer B']);
        $videoA = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video A']);
        $videoB = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video B']);

        // Create 16 requests for customerA on videoA (to test 15 per page pagination)
        for ($i = 0; $i < 16; $i++) {
            $this->travelTo($baseTime->copy()->addMinutes($i));
            VideoRequest::factory()->create([
                'user_id' => $customerA->id,
                'video_id' => $videoA->id,
                'status' => VideoRequestStatus::Pending,
            ]);
        }

        // Create 1 request on different day for customerB on videoB
        $this->travelTo($baseTime->copy()->addDays(2));
        VideoRequest::factory()->create([
            'user_id' => $customerB->id,
            'video_id' => $videoB->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        // Pagination 15 per page
        $this->actingAs($admin)
            ->get(route('admin.logs.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('logs.data', 15)
                ->where('logs.total', 17)
                ->where('logs.per_page', 15)
            );

        // Combined filter: customerB + videoB + type + date range
        $targetDate = $baseTime->copy()->addDays(2)->format('Y-m-d');
        $this->actingAs($admin)
            ->get(route('admin.logs.index', [
                'customer' => $customerB->id,
                'video' => $videoB->id,
                'type' => 'request_created',
                'from' => $targetDate,
                'to' => $targetDate,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('logs.data', 1)
                ->where('logs.data.0.customer.id', $customerB->id)
                ->where('logs.data.0.video.id', $videoB->id)
            );

        // Invalid filter values are ignored
        $this->actingAs($admin)
            ->get(route('admin.logs.index', [
                'customer' => 99999,
                'video' => 99999,
                'type' => 'nonexistent_type',
                'from' => 'not-a-date',
                'to' => '2026-99-99',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters', [
                    'customer' => null,
                    'video' => null,
                    'type' => null,
                    'from' => null,
                    'to' => null,
                ])
                ->where('logs.total', 17)
            );
    }

    public function test_customer_only_sees_own_logs_and_admin_name_is_masked(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Rahasia Admin']);
        $customerA = User::factory()->customer()->create(['name' => 'Pelanggan A']);
        $customerB = User::factory()->customer()->create(['name' => 'Pelanggan B']);
        $videoSeen = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Terlihat']);
        $videoOther = Video::factory()->create(['uploaded_by' => $admin->id, 'title' => 'Video Lain']);

        VideoRequest::factory()->create([
            'user_id' => $customerA->id,
            'video_id' => $videoSeen->id,
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'created_at' => now()->subMinute(),
            'reviewed_at' => now(),
        ]);

        VideoRequest::factory()->create([
            'user_id' => $customerB->id,
            'video_id' => $videoOther->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $this->actingAs($customerA)
            ->get(route('activity.mine'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Activity', false)
                ->has('logs.data', 2)
                ->where('logs.data.0.type', 'request_approved')
                ->where('logs.data.0.actor', ['id' => null, 'name' => 'Admin'])
                ->has('videos', 1)
                ->where('videos.0.id', $videoSeen->id)
            );

        // Role protection
        $this->actingAs($customerA)->get(route('admin.logs.index'))->assertForbidden();
        $this->actingAs($admin)->get(route('activity.mine'))->assertForbidden();
    }

    public function test_revoked_by_is_populated_on_manual_revoke_and_deactivation(): void
    {
        $admin = User::factory()->admin()->create();
        $customer1 = User::factory()->customer()->create();
        $customer2 = User::factory()->customer()->create();
        $video1 = Video::factory()->create(['uploaded_by' => $admin->id]);
        $video2 = Video::factory()->create(['uploaded_by' => $admin->id]);

        // Manual revoke
        $access1 = VideoAccess::factory()->create([
            'user_id' => $customer1->id,
            'video_id' => $video1->id,
            'granted_by' => $admin->id,
        ]);
        $this->actingAs($admin)->post(route('admin.accesses.revoke', $access1));
        $this->assertSame($admin->id, $access1->fresh()->revoked_by);

        // Customer deactivation
        $access2 = VideoAccess::factory()->create([
            'user_id' => $customer2->id,
            'video_id' => $video1->id,
            'granted_by' => $admin->id,
        ]);
        $this->actingAs($admin)->delete(route('admin.customers.destroy', $customer2));
        $this->assertSame($admin->id, $access2->fresh()->revoked_by);

        // Video soft delete
        $access3 = VideoAccess::factory()->create([
            'user_id' => $customer1->id,
            'video_id' => $video2->id,
            'granted_by' => $admin->id,
        ]);
        $this->actingAs($admin)->delete(route('admin.videos.destroy', $video2));
        $this->assertSame($admin->id, $access3->fresh()->revoked_by);
    }

    public function test_activity_log_pages_stay_within_query_budget_of_8(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoRequest::factory()->count(5)->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        // Admin logs query count <= 8
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->actingAs($admin)->get(route('admin.logs.index'))->assertOk();
        $adminQueries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertLessThanOrEqual(8, count($adminQueries), 'Admin logs query count: '.count($adminQueries));

        // Customer activity query count <= 8
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->actingAs($customer)->get(route('activity.mine'))->assertOk();
        $customerQueries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertLessThanOrEqual(8, count($customerQueries), 'Customer activity query count: '.count($customerQueries));
    }
}
