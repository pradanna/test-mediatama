<?php

return [
    'max_size_mb' => (int) env('VIDEO_MAX_SIZE_MB', 50),
    'disk' => 'local',
    'directory' => 'videos',
    'mimes' => ['mp4', 'webm'],
];
