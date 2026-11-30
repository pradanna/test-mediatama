<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class VideoSeeder extends Seeder
{
    /**
     * Seed sample videos along with their front-frame thumbnails.
     */
    public function run(): void
    {
        $admin = User::query()
            ->where('email', 'admin@mediatama.test')
            ->first()
            ?? User::query()->where('role', UserRole::Admin)->first();

        if (! $admin) {
            return;
        }

        $diskName = config('video.disk');
        $videoDir = config('video.directory');
        $thumbDir = config('video.thumbnail_directory');
        $disk = Storage::disk($diskName);

        $samples = [
            [
                'file' => 'pengenalan-hewan.mp4',
                'thumb' => 'pengenalan-hewan.jpg',
                'title' => 'Pengenalan Hewan untuk Anak',
                'description' => 'Video pembelajaran pengenalan berbagai jenis hewan beserta ciri-ciri dan habitatnya.',
            ],
            [
                'file' => 'pembelajaran-kimia.mp4',
                'thumb' => 'pembelajaran-kimia.jpg',
                'title' => 'Dasar-Dasar Pembelajaran Kimia',
                'description' => 'Video pembelajaran konsep dasar kimia, unsur, dan reaksi kimia secara visual.',
            ],
            [
                'file' => 'pembelajaran-matematika.mp4',
                'thumb' => 'pembelajaran-matematika.jpg',
                'title' => 'Pembelajaran Matematika Dasar',
                'description' => 'Video pembelajaran konsep matematika dasar dengan contoh soal yang mudah dipahami.',
            ],
            [
                'file' => 'pembelajaran-bahasa.mp4',
                'thumb' => 'pembelajaran-bahasa.jpg',
                'title' => 'Pembelajaran Bahasa Indonesia',
                'description' => 'Video pembelajaran tata bahasa dan keterampilan berbahasa Indonesia.',
            ],
            [
                'file' => 'pembelajaran-fisika.mp4',
                'thumb' => 'pembelajaran-fisika.jpg',
                'title' => 'Konsep Dasar Fisika',
                'description' => 'Video pembelajaran prinsip dasar fisika, gerak, dan energi dalam kehidupan sehari-hari.',
            ],
        ];

        foreach ($samples as $sample) {
            $sourceVideo = database_path('seeders/media/'.$sample['file']);
            $sourceThumb = database_path('seeders/media/thumbnails/'.$sample['thumb']);

            if (! is_file($sourceVideo)) {
                continue;
            }

            $targetVideo = $videoDir.'/'.$sample['file'];
            $stream = fopen($sourceVideo, 'rb');
            $disk->writeStream($targetVideo, $stream);
            if (is_resource($stream)) {
                fclose($stream);
            }

            $targetThumb = null;
            if (is_file($sourceThumb)) {
                $targetThumb = $thumbDir.'/'.$sample['thumb'];
                $thumbStream = fopen($sourceThumb, 'rb');
                $disk->writeStream($targetThumb, $thumbStream);
                if (is_resource($thumbStream)) {
                    fclose($thumbStream);
                }
            }

            Video::updateOrCreate(
                ['file_path' => $targetVideo],
                [
                    'title' => $sample['title'],
                    'description' => $sample['description'],
                    'file_path' => $targetVideo,
                    'thumbnail_path' => $targetThumb,
                    'original_name' => $sample['file'],
                    'mime_type' => 'video/mp4',
                    'size' => filesize($sourceVideo),
                    'uploaded_by' => $admin->id,
                ],
            );
        }
    }
}
