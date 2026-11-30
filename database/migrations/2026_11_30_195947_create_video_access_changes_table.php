<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('video_access_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_access_id')->constrained('video_accesses')->cascadeOnDelete();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('old_starts_at');
            $table->dateTime('old_ends_at');
            $table->dateTime('new_starts_at');
            $table->dateTime('new_ends_at');
            $table->dateTime('created_at');

            $table->index(['video_access_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('video_access_changes');
    }
};
