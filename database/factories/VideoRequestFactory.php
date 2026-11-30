<?php

namespace Database\Factories;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VideoRequest>
 */
class VideoRequestFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->customer(),
            'video_id' => Video::factory(),
            'status' => VideoRequestStatus::Pending,
            'message' => fake()->optional()->sentence(),
            'admin_note' => null,
            'reviewed_by' => null,
            'reviewed_at' => null,
        ];
    }
}
