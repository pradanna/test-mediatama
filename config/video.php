<?php

return [
    'max_size_mb' => (int) env('VIDEO_MAX_SIZE_MB', 50),
    'disk' => 'local',
    'directory' => 'videos',
    'mimes' => ['mp4', 'webm'],
    'thumbnail_max_size_mb' => (int) env('VIDEO_THUMBNAIL_MAX_SIZE_MB', 2),
    'thumbnail_directory' => 'thumbnails',
    'thumbnail_mimes' => ['jpg', 'jpeg', 'png', 'webp'],
];
