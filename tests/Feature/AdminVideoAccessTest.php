<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use App\Services\VideoAccessService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminVideoAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_grant_direct_access_without_request(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $response = $this->actingAs($admin)
            ->from('/admin/accesses')
            ->post(route('admin.accesses.store'), [
                'user_id' => $customer->id,
                'video_id' => $video->id,
                'starts_at' => $baseTime->copy()->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
            ]);

        $response->assertRedirect('/admin/accesses');
        $response->assertSessionHas('success', 'Akses video berhasil diberikan.');

        $access = VideoAccess::where('user_id', $customer->id)
            ->where('video_id', $video->id)
            ->first();

        $this->assertNotNull($access);
        $this->assertNull($access->video_request_id);
        $this->assertSame($admin->id, $access->granted_by);
    }

    public function test_grant_automatically_approves_and_links_pending_request(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $pendingRequest = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.accesses.store'), [
                'user_id' => $customer->id,
                'video_id' => $video->id,
                'starts_at' => $baseTime->copy()->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('success');

        $pendingRequest->refresh();
        $this->assertSame(VideoRequestStatus::Approved, $pendingRequest->status);
        $this->assertSame($admin->id, $pendingRequest->reviewed_by);
        $this->assertNotNull($pendingRequest->reviewed_at);

        $this->assertDatabaseHas('video_accesses', [
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => $pendingRequest->id,
        ]);
    }

    public function test_double_grant_is_rejected_when_scheduled_or_active_access_exists(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->addHour(),
            'ends_at' => $baseTime->copy()->addHours(3),
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.accesses.store'), [
                'user_id' => $customer->id,
                'video_id' => $video->id,
                'starts_at' => $baseTime->copy()->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('error', 'Customer sudah memiliki akses aktif atau terjadwal untuk video ini.');

        $this->assertSame(1, VideoAccess::where('user_id', $customer->id)->count());
    }

    public function test_grant_validation_rejects_soft_deleted_or_admin_user(): void
    {
        $admin = User::factory()->admin()->create();
        $deletedCustomer = User::factory()->customer()->create();
        $deletedVideo = Video::factory()->create(['uploaded_by' => $admin->id]);

        $deletedCustomer->delete();
        $deletedVideo->delete();

        $this->actingAs($admin)
            ->post(route('admin.accesses.store'), [
                'user_id' => $deletedCustomer->id,
                'video_id' => $deletedVideo->id,
                'starts_at' => now()->format('Y-m-d\TH:i'),
                'ends_at' => now()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors(['user_id', 'video_id']);

        $activeVideo = Video::factory()->create(['uploaded_by' => $admin->id]);
        $this->actingAs($admin)
            ->post(route('admin.accesses.store'), [
                'user_id' => $admin->id,
                'video_id' => $activeVideo->id,
                'starts_at' => now()->format('Y-m-d\TH:i'),
                'ends_at' => now()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors('user_id');
    }

    public function test_revoke_makes_can_watch_false(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $access = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);

        $service = app(VideoAccessService::class);
        $this->assertTrue($service->canWatch($customer, $video));

        $this->actingAs($admin)
            ->post(route('admin.accesses.revoke', $access))
            ->assertSessionHas('success', 'Akses video berhasil dicabut.');

        $this->assertNotNull($access->fresh()->revoked_at);
        $this->assertFalse($service->canWatch($customer, $video));

        // Revoking again is rejected
        $this->actingAs($admin)
            ->post(route('admin.accesses.revoke', $access))
            ->assertSessionHas('error');
    }

    public function test_index_returns_paginated_accesses_and_non_deleted_dropdown_options(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $deletedCustomer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);
        $deletedVideo = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoAccess::factory()->create([
            'user_id' => $deletedCustomer->id,
            'video_id' => $deletedVideo->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHour(),
            'granted_by' => $admin->id,
        ]);

        $deletedCustomer->delete();
        $deletedVideo->delete();

        $this->actingAs($admin)
            ->get(route('admin.accesses.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Accesses/Index', false)
                ->has('accesses.data', 1)
                ->where('accesses.data.0.customer.deleted', true)
                ->where('accesses.data.0.video.deleted', true)
                ->has('customers', 1)
                ->where('customers.0.id', $customer->id)
                ->has('videos', 1)
                ->where('videos.0.id', $video->id)
                ->where('filters.customer', null)
                ->where('filtered_customer', null)
            );
    }

    public function test_index_filters_accesses_by_customer_including_soft_deleted(): void
    {
        $admin = User::factory()->admin()->create();
        $customerA = User::factory()->customer()->create(['name' => 'Andi']);
        $customerB = User::factory()->customer()->create(['name' => 'Budi']);
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoAccess::factory()->create([
            'user_id' => $customerA->id,
            'video_id' => $video->id,
            'granted_by' => $admin->id,
        ]);
        VideoAccess::factory()->create([
            'user_id' => $customerB->id,
            'video_id' => $video->id,
            'granted_by' => $admin->id,
        ]);

        // Filter by active customer A
        $this->actingAs($admin)
            ->get(route('admin.accesses.index', ['customer' => $customerA->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Accesses/Index', false)
                ->has('accesses.data', 1)
                ->where('accesses.data.0.customer.id', $customerA->id)
                ->where('filters.customer', $customerA->id)
                ->where('filtered_customer.id', $customerA->id)
                ->where('filtered_customer.name', 'Andi')
                ->where('filtered_customer.deleted', false)
            );

        // Soft delete customer B and filter by customer B
        $customerB->delete();

        $this->actingAs($admin)
            ->get(route('admin.accesses.index', ['customer' => $customerB->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Accesses/Index', false)
                ->has('accesses.data', 1)
                ->where('accesses.data.0.customer.id', $customerB->id)
                ->where('filters.customer', $customerB->id)
                ->where('filtered_customer.id', $customerB->id)
                ->where('filtered_customer.name', 'Budi')
                ->where('filtered_customer.deleted', true)
            );
    }

    public function test_index_ignores_invalid_or_non_customer_filter_id(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'granted_by' => $admin->id,
        ]);

        // Non-existent ID
        $this->actingAs($admin)
            ->get(route('admin.accesses.index', ['customer' => 99999]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('accesses.data', 1)
                ->where('filters.customer', null)
                ->where('filtered_customer', null)
            );

        // Admin user ID (not a customer)
        $this->actingAs($admin)
            ->get(route('admin.accesses.index', ['customer' => $admin->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('accesses.data', 1)
                ->where('filters.customer', null)
                ->where('filtered_customer', null)
            );
    }
}
