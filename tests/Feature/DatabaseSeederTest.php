<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_three_demo_users_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 3);
        $this->assertSame(UserRole::Admin, User::where('email', 'admin@mediatama.test')->firstOrFail()->role);
        $this->assertSame(UserRole::Customer, User::where('email', 'budi@mediatama.test')->firstOrFail()->role);
        $this->assertSame(UserRole::Customer, User::where('email', 'sari@mediatama.test')->firstOrFail()->role);
    }

    public function test_all_seeded_accounts_can_login(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->post('/login', [
            'email' => 'admin@mediatama.test',
            'password' => 'password',
        ])->assertRedirect('/admin');
        $this->post('/logout');

        $this->post('/login', [
            'email' => 'budi@mediatama.test',
            'password' => 'password',
        ])->assertRedirect('/dashboard');
        $this->post('/logout');

        $this->post('/login', [
            'email' => 'sari@mediatama.test',
            'password' => 'password',
        ])->assertRedirect('/dashboard');
    }
}
