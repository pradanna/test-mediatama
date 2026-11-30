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

class AdminVideoRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_approve_pending_request_and_creates_access(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $videoRequest = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $startsAt = $baseTime->copy()->addHour()->format('Y-m-d\TH:i');
        $endsAt = $baseTime->copy()->addHours(3)->format('Y-m-d\TH:i');

        $response = $this->actingAs($admin)
            ->from('/admin/requests')
            ->post(route('admin.requests.approve', $videoRequest), [
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'admin_note' => 'Silakan ditonton.',
            ]);

        $response->assertRedirect('/admin/requests');
        $response->assertSessionHas('success', 'Permintaan disetujui.');

        $videoRequest->refresh();
        $this->assertSame(VideoRequestStatus::Approved, $videoRequest->status);
        $this->assertSame($admin->id, $videoRequest->reviewed_by);
        $this->assertNotNull($videoRequest->reviewed_at);
        $this->assertSame('Silakan ditonton.', $videoRequest->admin_note);

        $access = VideoAccess::where('video_request_id', $videoRequest->id)->first();
        $this->assertNotNull($access);
        $this->assertSame($customer->id, $access->user_id);
        $this->assertSame($video->id, $access->video_id);
        $this->assertSame($admin->id, $access->granted_by);
        $this->assertTrue($access->starts_at->equalTo($baseTime->copy()->addHour()));
        $this->assertTrue($access->ends_at->equalTo($baseTime->copy()->addHours(3)));
    }

    public function test_approve_validation_rejects_invalid_date_ranges(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $videoRequest = VideoRequest::factory()->create([
            'status' => VideoRequestStatus::Pending,
        ]);

        // ends_at <= starts_at
        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $videoRequest), [
                'starts_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors('ends_at');

        // ends_at in the past
        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $videoRequest), [
                'starts_at' => $baseTime->copy()->subHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->subHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors('ends_at');
    }

    public function test_cannot_approve_or_reject_non_pending_request(): void
    {
        $admin = User::factory()->admin()->create();
        $approvedRequest = VideoRequest::factory()->create([
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $approvedRequest), [
                'starts_at' => now()->addHour()->format('Y-m-d\TH:i'),
                'ends_at' => now()->addHours(2)->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('error');

        $this->actingAs($admin)
            ->post(route('admin.requests.reject', $approvedRequest), [
                'admin_note' => 'Ditolak',
            ])
            ->assertSessionHas('error');

        $this->assertSame(VideoRequestStatus::Approved, $approvedRequest->fresh()->status);
    }

    public function test_cannot_approve_when_customer_or_video_is_soft_deleted(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $req = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $video->delete();

        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $req), [
                'starts_at' => now()->addHour()->format('Y-m-d\TH:i'),
                'ends_at' => now()->addHours(2)->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('error', 'Customer atau video sudah dihapus.');

        $this->assertSame(VideoRequestStatus::Pending, $req->fresh()->status);
    }

    public function test_admin_can_reject_pending_request(): void
    {
        $admin = User::factory()->admin()->create();
        $videoRequest = VideoRequest::factory()->create([
            'status' => VideoRequestStatus::Pending,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.requests.reject', $videoRequest), [
                'admin_note' => 'Belum sesuai jadwal.',
            ])
            ->assertSessionHas('success', 'Permintaan ditolak.');

        $videoRequest->refresh();
        $this->assertSame(VideoRequestStatus::Rejected, $videoRequest->status);
        $this->assertSame('Belum sesuai jadwal.', $videoRequest->admin_note);
        $this->assertSame($admin->id, $videoRequest->reviewed_by);
        $this->assertNotNull($videoRequest->reviewed_at);
    }

    public function test_index_filters_by_status_and_marks_trashed_relations(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $deletedCustomer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        VideoRequest::factory()->create([
            'user_id' => $deletedCustomer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Approved,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        $deletedCustomer->delete();

        // Default filter = pending
        $this->actingAs($admin)
            ->get(route('admin.requests.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Requests/Index')
                ->where('filters.status', 'pending')
                ->has('requests.data', 1)
                ->where('requests.data.0.status', 'pending')
            );

        // Filter = approved
        $this->actingAs($admin)
            ->get(route('admin.requests.index', ['status' => 'approved']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.status', 'approved')
                ->has('requests.data', 1)
                ->where('requests.data.0.customer.deleted', true)
                ->where('requests.data.0.video.deleted', false)
            );

        // Filter = all
        $this->actingAs($admin)
            ->get(route('admin.requests.index', ['status' => 'all']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.status', 'all')
                ->has('requests.data', 2)
            );
    }
}
