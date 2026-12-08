<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $json = Schema::getConnection()->getDriverName() === 'pgsql' ? 'jsonb' : 'json';

        Schema::create('document_categories', function (Blueprint $table) use ($json) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();

            // Null means "inherit the global allow-list / size ceiling".
            $table->{$json}('allowed_mime_types')->nullable();
            $table->unsignedInteger('max_file_size_kb')->nullable();

            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('is_active');
            $table->index('name');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_categories');
    }
};
