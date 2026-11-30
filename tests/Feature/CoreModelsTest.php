<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoreModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_active_scope_respects_time_range_and_revocation(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $access = VideoAccess::factory()->create([
            'starts_at' => $baseTime->copy()->addHour(),
            'ends_at' => $baseTime->copy()->addHours(3),
            'revoked_at' => null,
        ]);

        // Before starts_at -> scheduled, not active
        $this->assertSame('scheduled', $access->status());
        $this->assertCount(0, VideoAccess::active()->get());

        // Exactly at starts_at -> active
        $this->travelTo($baseTime->copy()->addHour());
        $this->assertSame('active', $access->status());
        $this->assertCount(1, VideoAccess::active()->get());

        // Mid-range -> active
        $this->travelTo($baseTime->copy()->addHours(2));
        $this->assertSame('active', $access->status());
        $this->assertCount(1, VideoAccess::active()->get());

        // Exactly at ends_at -> expired, not active
        $this->travelTo($baseTime->copy()->addHours(3));
        $this->assertSame('expired', $access->status());
        $this->assertCount(0, VideoAccess::active()->get());

        // Revoked while inside range -> revoked, not active
        $this->travelTo($baseTime->copy()->addHours(2));
        $access->update(['revoked_at' => now()]);
        $this->assertSame('revoked', $access->fresh()->status());
        $this->assertCount(0, VideoAccess::active()->get());
    }

    public function test_soft_deleting_user_or_video_keeps_requests_and_accesses_with_trashed_relations(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $request = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        $access = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => $request->id,
            'granted_by' => $admin->id,
        ]);

        $customer->delete();
        $video->delete();

        $this->assertSoftDeleted($customer);
        $this->assertSoftDeleted($video);
        $this->assertDatabaseHas('video_requests', ['id' => $request->id]);
        $this->assertDatabaseHas('video_accesses', ['id' => $access->id]);

        $freshRequest = VideoRequest::findOrFail($request->id);
        $freshAccess = VideoAccess::findOrFail($access->id);

        $this->assertTrue($freshRequest->user->is($customer));
        $this->assertTrue($freshRequest->user->trashed());
        $this->assertTrue($freshRequest->video->is($video));
        $this->assertTrue($freshRequest->video->trashed());
        $this->assertTrue($freshRequest->access->is($access));

        $this->assertTrue($freshAccess->user->is($customer));
        $this->assertTrue($freshAccess->video->is($video));
        $this->assertTrue($freshAccess->request->is($request));
    }

    public function test_user_role_helpers_and_customers_scope(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        $this->assertTrue($admin->isAdmin());
        $this->assertFalse($admin->isCustomer());
        $this->assertSame(UserRole::Admin, $admin->role);

        $this->assertTrue($customer->isCustomer());
        $this->assertFalse($customer->isAdmin());
        $this->assertSame(UserRole::Customer, $customer->role);

        $customers = User::customers()->get();
        $this->assertCount(1, $customers);
        $this->assertTrue($customers->first()->is($customer));
    }
}
