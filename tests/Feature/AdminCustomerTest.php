<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminCustomerTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_customer_and_role_is_forced_to_customer(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.customers.store'), [
            'name' => 'Andi Pratama',
            'email' => 'andi@mediatama.test',
            'phone' => '08123456789',
            'password' => 'secret123',
            'role' => 'admin',
        ]);

        $response->assertRedirect(route('admin.customers.index'));
        $response->assertSessionHas('success', 'Customer berhasil ditambahkan.');

        $customer = User::where('email', 'andi@mediatama.test')->firstOrFail();
        $this->assertSame(UserRole::Customer, $customer->role);
        $this->assertTrue(Hash::check('secret123', $customer->password));
    }

    public function test_create_rejects_duplicate_email(): void
    {
        $admin = User::factory()->admin()->create();
        User::factory()->customer()->create(['email' => 'dup@mediatama.test']);

        $this->actingAs($admin)
            ->post(route('admin.customers.store'), [
                'name' => 'Duplicate',
                'email' => 'dup@mediatama.test',
                'password' => 'secret123',
            ])
            ->assertSessionHasErrors('email');
    }

    public function test_update_without_password_preserves_existing_password(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create([
            'name' => 'Nama Lama',
            'email' => 'lama@mediatama.test',
            'password' => 'original123',
        ]);

        $this->actingAs($admin)
            ->put(route('admin.customers.update', $customer), [
                'name' => 'Nama Baru',
                'email' => 'lama@mediatama.test',
                'phone' => '08999',
                'password' => '',
            ])
            ->assertRedirect(route('admin.customers.index'))
            ->assertSessionHas('success', 'Customer berhasil diperbarui.');

        $customer->refresh();
        $this->assertSame('Nama Baru', $customer->name);
        $this->assertSame('08999', $customer->phone);
        $this->assertTrue(Hash::check('original123', $customer->password));
    }

    public function test_search_filters_customers_by_name_or_email(): void
    {
        $admin = User::factory()->admin()->create();
        User::factory()->customer()->create(['name' => 'Budi Santoso', 'email' => 'budi@mediatama.test']);
        User::factory()->customer()->create(['name' => 'Sari Wulandari', 'email' => 'sari@mediatama.test']);

        $this->actingAs($admin)
            ->get(route('admin.customers.index', ['search' => 'budi']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Customers/Index', false)
                ->has('customers.data', 1)
                ->where('customers.data.0.name', 'Budi Santoso')
                ->where('filters.search', 'budi')
                ->missing('customers.data.0.password')
            );
    }

    public function test_admin_account_cannot_be_edited_or_deleted_via_customer_routes(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();

        $this->actingAs($admin)->get(route('admin.customers.edit', $otherAdmin))->assertNotFound();
        $this->actingAs($admin)->put(route('admin.customers.update', $otherAdmin), [
            'name' => 'Hacked',
            'email' => $otherAdmin->email,
        ])->assertNotFound();
        $this->actingAs($admin)->delete(route('admin.customers.destroy', $otherAdmin))->assertNotFound();
    }

    public function test_soft_deleting_customer_revokes_accesses_rejects_pending_requests_and_blocks_email_reuse(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create(['email' => 'hapus@mediatama.test']);
        $video = Video::factory()->create(['uploaded_by' => $admin->id]);

        $activeAccess = VideoAccess::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'granted_by' => $admin->id,
        ]);

        $pendingRequest = VideoRequest::factory()->create([
            'user_id' => $customer->id,
            'video_id' => $video->id,
            'status' => VideoRequestStatus::Pending,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.customers.destroy', $customer))
            ->assertRedirect(route('admin.customers.index'))
            ->assertSessionHas('success', 'Customer berhasil dihapus.');

        $this->assertSoftDeleted($customer);

        $activeAccess->refresh();
        $this->assertNotNull($activeAccess->revoked_at);

        $pendingRequest->refresh();
        $this->assertSame(VideoRequestStatus::Rejected, $pendingRequest->status);
        $this->assertSame('Customer dihapus oleh admin.', $pendingRequest->admin_note);

        // Not shown in index
        $this->actingAs($admin)
            ->get(route('admin.customers.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('customers.data', 0)
            );

        // Email cannot be reused
        $this->actingAs($admin)
            ->post(route('admin.customers.store'), [
                'name' => 'Customer Baru',
                'email' => 'hapus@mediatama.test',
                'password' => 'secret123',
            ])
            ->assertSessionHasErrors('email');
    }
}
