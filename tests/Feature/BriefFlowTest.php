<?php

namespace Tests\Feature;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BriefFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_end_to_end_brief_flow(): void
    {
        Storage::fake(config('video.disk'));

        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $admin = User::factory()->admin()->create();

        // 1. Admin login -> membuat customer dan meng-upload video
        $this->post(route('login.store'), [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect(route('admin.dashboard'));

        $this->post(route('admin.customers.store'), [
            'name' => 'Pelanggan Uji',
            'email' => 'pelanggan@mediatama.test',
            'phone' => '08123456789',
            'password' => 'password123',
        ])->assertSessionHas('success');

        $customer = User::where('email', 'pelanggan@mediatama.test')->firstOrFail();

        $this->post(route('admin.videos.store'), [
            'title' => 'Video Pelatihan Laravel',
            'description' => 'Materi pengenalan Laravel.',
            'file' => UploadedFile::fake()->createWithContent('pelatihan.mp4', str_repeat('0123456789', 50))->mimeType('video/mp4'),
        ])->assertSessionHas('success');

        $video = Video::where('title', 'Video Pelatihan Laravel')->firstOrFail();

        $this->post(route('logout'))->assertRedirect(route('login'));

        // 2. Customer login -> dashboard access_status = none -> POST request -> pending
        $this->post(route('login.store'), [
            'email' => $customer->email,
            'password' => 'password123',
        ])->assertRedirect(route('dashboard'));

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Dashboard', false)
                ->where('videos.0.id', $video->id)
                ->where('videos.0.access_status', 'none')
            );

        $this->post(route('videos.request', $video), [
            'message' => 'Mohon akses untuk belajar.',
        ])->assertSessionHas('success');

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.0.access_status', 'pending')
            );

        $videoRequest = VideoRequest::where('user_id', $customer->id)
            ->where('video_id', $video->id)
            ->latest('id')
            ->firstOrFail();

        // 3. Admin approve (starts_at = now+1 jam, ends_at = now+3 jam) -> scheduled & stream 403
        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $videoRequest), [
                'starts_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHours(3)->format('Y-m-d\TH:i'),
                'admin_note' => 'Disetujui 2 jam.',
            ])
            ->assertSessionHas('success');

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.0.access_status', 'scheduled')
            );

        $this->actingAs($customer)
            ->get(route('videos.stream', $video))
            ->assertForbidden();

        // 4. travelTo(+2 jam) -> active, watch 200, stream 200 + Range 206
        $this->travelTo($baseTime->copy()->addHours(2));

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.0.access_status', 'active')
            );

        $this->actingAs($customer)
            ->get(route('videos.watch', $video))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Watch', false)
                ->where('video.id', $video->id)
            );

        $this->actingAs($customer)
            ->get(route('videos.stream', $video))
            ->assertOk();

        $this->actingAs($customer)
            ->get(route('videos.stream', $video), ['Range' => 'bytes=0-99'])
            ->assertStatus(206);

        // 5. travelTo(+4 jam) -> expired, watch redirect ke dashboard, stream 403
        $this->travelTo($baseTime->copy()->addHours(4));

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.0.access_status', 'expired')
            );

        $this->actingAs($customer)
            ->get(route('videos.watch', $video))
            ->assertRedirect(route('dashboard'))
            ->assertSessionHas('error');

        $this->actingAs($customer)
            ->get(route('videos.stream', $video))
            ->assertForbidden();

        // 6. Customer request ulang -> pending -> admin reject -> rejected -> customer bisa request lagi
        $this->actingAs($customer)
            ->post(route('videos.request', $video), [
                'message' => 'Minta perpanjangan.',
            ])
            ->assertSessionHas('success');

        $secondRequest = VideoRequest::where('user_id', $customer->id)
            ->where('video_id', $video->id)
            ->latest('id')
            ->firstOrFail();

        $this->assertSame(VideoRequestStatus::Pending, $secondRequest->status);

        $this->actingAs($admin)
            ->post(route('admin.requests.reject', $secondRequest), [
                'admin_note' => 'Kuota penuh.',
            ])
            ->assertSessionHas('success');

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('videos.0.access_status', 'rejected')
            );

        $this->actingAs($customer)
            ->post(route('videos.request', $video), [
                'message' => 'Ajukan ulang.',
            ])
            ->assertSessionHas('success');

        $this->assertSame(2, VideoRequest::where('user_id', $customer->id)
            ->where('status', VideoRequestStatus::Approved)
            ->orWhere(function ($q) use ($customer) {
                $q->where('user_id', $customer->id)->where('status', VideoRequestStatus::Pending);
            })
            ->count());
    }

    public function test_indonesian_date_validation_messages_for_approve_and_grant(): void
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

        // ApproveRequest: ends_at <= starts_at
        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $videoRequest), [
                'starts_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors([
                'ends_at' => 'Waktu selesai harus setelah waktu mulai.',
            ]);

        // ApproveRequest: ends_at <= now
        $this->actingAs($admin)
            ->post(route('admin.requests.approve', $videoRequest), [
                'starts_at' => $baseTime->copy()->subHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->subHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors([
                'ends_at' => 'Waktu selesai harus setelah waktu sekarang.',
            ]);

        // GrantAccessRequest: ends_at <= starts_at
        $this->actingAs($admin)
            ->post(route('admin.accesses.store'), [
                'user_id' => $customer->id,
                'video_id' => $video->id,
                'starts_at' => $baseTime->copy()->addHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->addHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors([
                'ends_at' => 'Waktu selesai harus setelah waktu mulai.',
            ]);

        // GrantAccessRequest: ends_at <= now
        $this->actingAs($admin)
            ->post(route('admin.accesses.store'), [
                'user_id' => $customer->id,
                'video_id' => $video->id,
                'starts_at' => $baseTime->copy()->subHours(2)->format('Y-m-d\TH:i'),
                'ends_at' => $baseTime->copy()->subHour()->format('Y-m-d\TH:i'),
            ])
            ->assertSessionHasErrors([
                'ends_at' => 'Waktu selesai harus setelah waktu sekarang.',
            ]);
    }
}
