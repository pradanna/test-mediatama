<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $users = [
            [
                'name' => 'Admin Mediatama',
                'email' => 'admin@mediatama.test',
                'role' => UserRole::Admin,
                'password' => 'password',
            ],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@mediatama.test',
                'role' => UserRole::Customer,
                'password' => 'password',
            ],
            [
                'name' => 'Sari Wulandari',
                'email' => 'sari@mediatama.test',
                'role' => UserRole::Customer,
                'password' => 'password',
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user,
            );
        }

        $this->call(VideoSeeder::class);
    }
}
