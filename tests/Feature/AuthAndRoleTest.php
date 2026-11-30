<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthAndRoleTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_login_redirects_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@mediatama.test',
        ]);

        $response = $this->post('/login', [
            'email' => 'admin@mediatama.test',
            'password' => 'password',
        ]);

        $response->assertRedirect('/admin');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_customer_login_redirects_to_customer_dashboard(): void
    {
        $customer = User::factory()->customer()->create([
            'email' => 'budi@mediatama.test',
        ]);

        $response = $this->post('/login', [
            'email' => 'budi@mediatama.test',
            'password' => 'password',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($customer);
    }

    public function test_wrong_password_returns_validation_error_on_email(): void
    {
        User::factory()->customer()->create([
            'email' => 'budi@mediatama.test',
        ]);

        $response = $this->from('/login')->post('/login', [
            'email' => 'budi@mediatama.test',
            'password' => 'wrong-password',
        ]);

        $response->assertRedirect('/login');
        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_login_is_rate_limited_after_five_failed_attempts(): void
    {
        User::factory()->customer()->create([
            'email' => 'budi@mediatama.test',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', [
                'email' => 'budi@mediatama.test',
                'password' => 'wrong-password',
            ])->assertSessionHasErrors('email');
        }

        $response = $this->post('/login', [
            'email' => 'budi@mediatama.test',
            'password' => 'password',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();

        RateLimiter::clear('budi@mediatama.test|127.0.0.1');
    }

    public function test_role_middleware_and_guest_redirects(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        // Guest accessing protected routes -> redirect /login
        $this->get('/admin')->assertRedirect('/login');
        $this->get('/dashboard')->assertRedirect('/login');

        // Customer accessing /admin -> 403
        $this->actingAs($customer)->get('/admin')->assertForbidden();

        // Admin accessing /dashboard -> 403
        $this->actingAs($admin)->get('/dashboard')->assertForbidden();

        // Authenticated user accessing /login -> redirected to own dashboard
        $this->actingAs($admin)->get('/login')->assertRedirect('/admin');
        $this->actingAs($customer)->get('/login')->assertRedirect('/dashboard');
    }

    public function test_root_redirects_based_on_auth_and_role(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        $this->get('/')->assertRedirect('/login');
        $this->actingAs($admin)->get('/')->assertRedirect('/admin');
        $this->actingAs($customer)->get('/')->assertRedirect('/dashboard');
    }

    public function test_logout_clears_session(): void
    {
        $customer = User::factory()->customer()->create();

        $response = $this->actingAs($customer)->post('/logout');

        $response->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_soft_deleted_customer_cannot_login_and_active_session_becomes_guest(): void
    {
        $customer = User::factory()->customer()->create([
            'email' => 'deleted@mediatama.test',
        ]);

        // Log in first
        $this->post('/login', [
            'email' => 'deleted@mediatama.test',
            'password' => 'password',
        ])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($customer);

        // Soft-delete while session is active
        $customer->delete();

        // Simulate a new HTTP request where the guard resolves the user from session
        Auth::forgetGuards();

        // Next request should treat user as guest and redirect to /login
        $this->get('/dashboard')->assertRedirect('/login');
        $this->assertGuest();

        // Cannot log in again
        $this->post('/login', [
            'email' => 'deleted@mediatama.test',
            'password' => 'password',
        ])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_inertia_shared_props_include_auth_user_and_flash(): void
    {
        $customer = User::factory()->customer()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi@mediatama.test',
        ]);

        $this->get('/login')
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('auth.user', null)
                ->where('flash.success', null)
                ->where('flash.error', null)
            );

        $this->actingAs($customer)
            ->withSession(['success' => 'Berhasil!'])
            ->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.id', $customer->id)
                ->where('auth.user.name', 'Budi Santoso')
                ->where('auth.user.email', 'budi@mediatama.test')
                ->where('auth.user.role', 'customer')
                ->where('flash.success', 'Berhasil!')
                ->where('flash.error', null)
            );
    }

    public function test_intended_redirect_only_applies_when_matching_role(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@mediatama.test',
        ]);
        $customer = User::factory()->customer()->create([
            'email' => 'budi@mediatama.test',
        ]);

        // Admin with customer intended URL -> falls back to /admin
        $this->withSession(['url.intended' => url('/dashboard')])
            ->post('/login', [
                'email' => 'admin@mediatama.test',
                'password' => 'password',
            ])
            ->assertRedirect('/admin');
        $this->post('/logout');

        // Admin with admin intended URL -> goes to /admin/videos
        $this->withSession(['url.intended' => url('/admin/videos')])
            ->post('/login', [
                'email' => 'admin@mediatama.test',
                'password' => 'password',
            ])
            ->assertRedirect(url('/admin/videos'));
        $this->post('/logout');

        // Customer with admin intended URL -> falls back to /dashboard
        $this->withSession(['url.intended' => url('/admin/customers')])
            ->post('/login', [
                'email' => 'budi@mediatama.test',
                'password' => 'password',
            ])
            ->assertRedirect('/dashboard');
        $this->post('/logout');

        // Customer with customer intended URL -> goes to /my-requests
        $this->withSession(['url.intended' => url('/my-requests')])
            ->post('/login', [
                'email' => 'budi@mediatama.test',
                'password' => 'password',
            ])
            ->assertRedirect(url('/my-requests'));
    }
}
