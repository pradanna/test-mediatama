<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoAccessChange;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AccessUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_update_scheduled_and_active_access_and_records_history(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create(['name' => 'Admin Edit']);
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        // Scheduled access
        $oldStart = $baseTime->copy()->addHour();
        $oldEnd = $baseTime->copy()->addHours(3);
        $scheduled = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $oldStart,
            'ends_at' => $oldEnd,
            'granted_by' => $admin->id,
        ]);

        $newStart = $baseTime->copy()->addHours(2);
        $newEnd = $baseTime->copy()->addHours(5);

        $this->actingAs($admin)
            ->from('/admin/accesses')
            ->put(route('admin.accesses.update', $scheduled), [
                'starts_at' => $newStart->format('Y-m-d\TH:i'),
                'ends_at' => $newEnd->format('Y-m-d\TH:i'),
            ])
            ->assertRedirect('/admin/accesses')
            ->assertSessionHas('success', 'Periode akses berhasil diperbarui.');

        $scheduled->refresh();
        $this->assertTrue($scheduled->starts_at->equalTo($newStart));
        $this->assertTrue($scheduled->ends_at->equalTo($newEnd));

        $change = VideoAccessChange::where('video_access_id', $scheduled->id)->firstOrFail();
        $this->assertSame($admin->id, $change->changed_by);
        $this->assertTrue($change->old_starts_at->equalTo($oldStart));
        $this->assertTrue($change->old_ends_at->equalTo($oldEnd));
        $this->assertTrue($change->new_starts_at->equalTo($newStart));
        $this->assertTrue($change->new_ends_at->equalTo($newEnd));
        $this->assertCount(1, $scheduled->changes);

        // Active access
        $this->travelTo($newStart->copy()->addMinutes(30));
        $extendedEnd = $newEnd->copy()->addHours(2);

        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $scheduled), [
                'starts_at' => $newStart->format('Y-m-d\TH:i'),
                'ends_at' => $extendedEnd->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('success', 'Periode akses berhasil diperbarui.');

        $this->assertTrue($scheduled->fresh()->ends_at->equalTo($extendedEnd));
        $this->assertCount(2, $scheduled->fresh()->changes);
    }

    public function test_update_rejects_expired_revoked_invalid_dates_conflict_and_skips_unchanged(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $expired = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHours(3),
            'ends_at' => $baseTime->copy()->subHour(),
            'granted_by' => $admin->id,
        ]);

        $revoked = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHour(),
            'ends_at' => $baseTime->copy()->addHours(2),
            'revoked_at' => $baseTime,
            'granted_by' => $admin->id,
        ]);

        // Expired -> flash error
        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $expired), [
                'starts_at' => $baseTime->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('error', 'Akses ini sudah berakhir atau dibatalkan.');

        // Revoked -> flash error
        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $revoked), [
                'starts_at' => $baseTime->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('error', 'Akses ini sudah berakhir atau dibatalkan.');

        // Active access for validation, conflict, and unchanged tests
        $active1 = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHour(),
            'ends_at' => $baseTime->copy()->addHours(2),
            'granted_by' => $admin->id,
        ]);

        // Validation: ends_at <= starts_at
        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $active1), [
                'starts_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors('ends_at');

        // Validation: ends_at <= now
        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $active1), [
                'starts_at' => $baseTime->copy()->subHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->subHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors('ends_at');

        // Unchanged period -> no history row
        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $active1), [
                'starts_at' => $active1->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $active1->ends_at->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('success', 'Periode akses tidak berubah.');

        $this->assertDatabaseCount('video_access_changes', 0);

        // Conflict with another open access for same customer + video
        VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->addHours(3),
            'ends_at' => $baseTime->copy()->addHours(5),
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $active1), [
                'starts_at' => $baseTime->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHours(4)->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('error', 'Periode bentrok dengan akses lain untuk customer dan video ini.');

        $this->assertDatabaseCount('video_access_changes', 0);
    }

    public function test_index_includes_editable_flag_per_access_status(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        // Create oldest -> newest so latest('id') order is predictable
        $expired = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHours(3),
            'ends_at' => $baseTime->copy()->subHour(),
            'granted_by' => $admin->id,
        ]);
        $revoked = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHour(),
            'ends_at' => $baseTime->copy()->addHour(),
            'revoked_at' => $baseTime,
            'granted_by' => $admin->id,
        ]);
        $scheduled = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->addHour(),
            'ends_at' => $baseTime->copy()->addHours(2),
            'granted_by' => $admin->id,
        ]);
        $active = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subMinute(),
            'ends_at' => $baseTime->copy()->addHour(),
            'granted_by' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.accesses.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('accesses.data', 4)
                ->where('accesses.data.0.id', $active->id)
                ->where('accesses.data.0.editable', true)
                ->where('accesses.data.1.id', $scheduled->id)
                ->where('accesses.data.1.editable', true)
                ->where('accesses.data.2.id', $revoked->id)
                ->where('accesses.data.2.editable', false)
                ->where('accesses.data.3.id', $expired->id)
                ->where('accesses.data.3.editable', false)
            );
    }

    public function test_activity_log_records_access_updated_with_previous_period_for_admin_and_customer(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create(['name' => 'Admin Log']);
        $customer = User::factory()->customer()->create();
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $oldStart = $baseTime->copy()->subHour();
        $oldEnd = $baseTime->copy()->addHours(2);
        $access = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'video_request_id' => null,
            'starts_at' => $oldStart,
            'ends_at' => $oldEnd,
            'granted_by' => $admin->id,
        ]);

        $this->travelTo($baseTime->copy()->addMinutes(5));
        $newStart = $baseTime->copy()->subMinutes(30);
        $newEnd = $baseTime->copy()->addHours(4);

        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $access), [
                'starts_at' => $newStart->format('Y-m-d\TH:i'),
                'ends_at' => $newEnd->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('success');

        // Admin logs: access_updated first, then access_granted with previous_period = null
        $this->actingAs($admin)
            ->get(route('admin.logs.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('logs.data', 2)
                ->where('logs.data.0.type', 'access_updated')
                ->where('logs.data.0.actor', ['id' => $admin->id, 'name' => 'Admin Log'])
                ->where('logs.data.0.period.starts_at', $newStart->toIso8601String())
                ->where('logs.data.0.period.ends_at', $newEnd->toIso8601String())
                ->where('logs.data.0.previous_period.starts_at', $oldStart->toIso8601String())
                ->where('logs.data.0.previous_period.ends_at', $oldEnd->toIso8601String())
                ->where('logs.data.1.type', 'access_granted')
                ->where('logs.data.1.previous_period', null)
            );

        // Customer activity: actor masked as Admin
        $this->actingAs($customer)
            ->get(route('activity.mine'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('logs.data', 2)
                ->where('logs.data.0.type', 'access_updated')
                ->where('logs.data.0.actor', ['id' => null, 'name' => 'Admin'])
                ->where('logs.data.0.previous_period.ends_at', $oldEnd->toIso8601String())
            );
    }

    public function test_shortened_access_immediately_blocks_stream_after_new_ends_at(): void
    {
        Storage::fake(config('video.disk'));

        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        $path = 'videos/shortened.mp4';
        Storage::disk(config('video.disk'))->put($path, str_repeat('0123456789', 20));
        $video = Video::factory()->create([
            'file_path' => $path,
            'mime_type' => 'video/mp4',
            'size' => 200,
            'uploaded_by' => $admin->id,
        ]);

        $access = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'starts_at' => $baseTime->copy()->subHour(),
            'ends_at' => $baseTime->copy()->addHours(5),
            'granted_by' => $admin->id,
        ]);

        // Can stream initially
        $this->actingAs($customer)->get(route('videos.stream', $video))->assertOk();

        // Shorten ends_at to +10 minutes
        $newEnd = $baseTime->copy()->addMinutes(10);
        $this->actingAs($admin)
            ->put(route('admin.accesses.update', $access), [
                'starts_at' => $access->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $newEnd->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHas('success');

        // Still active at +5 minutes
        $this->travelTo($baseTime->copy()->addMinutes(5));
        $this->actingAs($customer)->get(route('videos.stream', $video))->assertOk();

        // Blocked at +10 minutes (ends_at)
        $this->travelTo($newEnd);
        $this->actingAs($customer)->get(route('videos.stream', $video))->assertForbidden();
    }
}
