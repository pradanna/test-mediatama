<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Video>
 */
class VideoFactory extends Factory
{
    public function definition(): array
    {
        $filename = fake()->slug(2).'.mp4';

        return [
            'title' => fake()->sentence(3),
            'description' => fake()->optional()->paragraph(),
            'file_path' => 'videos/'.$filename,
            'original_name' => $filename,
            'mime_type' => 'video/mp4',
            'size' => fake()->numberBetween(100_000, 10_000_000),
            'uploaded_by' => User::factory()->admin(),
        ];
    }
}
