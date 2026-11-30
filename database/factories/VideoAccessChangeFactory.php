<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\VideoAccess;
use App\Models\VideoAccessChange;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VideoAccessChange>
 */
class VideoAccessChangeFactory extends Factory
{
    public function definition(): array
    {
        $oldStart = now()->subHour();
        $oldEnd = now()->addHour();

        return [
            'video_access_id' => VideoAccess::factory(),
            'changed_by' => User::factory()->admin(),
            'old_starts_at' => $oldStart,
            'old_ends_at' => $oldEnd,
            'new_starts_at' => $oldStart,
            'new_ends_at' => $oldEnd->copy()->addHours(2),
            'created_at' => now(),
        ];
    }
}
