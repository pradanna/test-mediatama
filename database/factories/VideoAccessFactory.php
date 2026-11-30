<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VideoAccess>
 */
class VideoAccessFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->customer(),
            'video_id' => Video::factory(),
            'video_request_id' => null,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addDay(),
            'granted_by' => User::factory()->admin(),
            'revoked_at' => null,
        ];
    }
}
