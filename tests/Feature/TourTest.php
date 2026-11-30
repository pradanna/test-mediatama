<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TourTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_user_has_tour_completed_false_and_can_complete_once(): void
    {
        $baseTime = now()->startOfMinute();
        $this->travelTo($baseTime);

        $customer = User::factory()->customer()->create();
        $this->assertNull($customer->tour_completed_at);

        // Shared prop auth.user.tour_completed = false
        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.tour_completed', false)
            );

        // POST /tour/complete sets tour_completed_at
        $this->actingAs($customer)
            ->from(route('dashboard'))
            ->post(route('tour.complete'))
            ->assertRedirect(route('dashboard'));

        $customer->refresh();
        $this->assertNotNull($customer->tour_completed_at);
        $firstCompletedAt = $customer->tour_completed_at->copy();

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.tour_completed', true)
            );

        // Calling POST /tour/complete a second time later does not overwrite tour_completed_at
        $this->travelTo($baseTime->copy()->addHour());

        $this->actingAs($customer)
            ->post(route('tour.complete'))
            ->assertRedirect();

        $this->assertTrue($customer->fresh()->tour_completed_at->equalTo($firstCompletedAt));
    }

    public function test_guest_cannot_complete_tour_and_redirects_to_login(): void
    {
        $this->post(route('tour.complete'))
            ->assertRedirect(route('login'));
    }

    public function test_seeder_does_not_reset_existing_tour_completed_at(): void
    {
        $this->seed(DatabaseSeeder::class);

        $budi = User::where('email', 'budi@mediatama.test')->firstOrFail();
        $this->assertNull($budi->tour_completed_at);

        $completedAt = now()->startOfMinute();
        $budi->tour_completed_at = $completedAt;
        $budi->save();

        // Re-running seeder should not reset tour_completed_at
        $this->seed(DatabaseSeeder::class);

        $this->assertTrue($budi->fresh()->tour_completed_at->equalTo($completedAt));
    }
}
