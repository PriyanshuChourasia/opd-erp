<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $json = Schema::getConnection()->getDriverName() === 'pgsql' ? 'jsonb' : 'json';

        Schema::create('documents', function (Blueprint $table) use ($json) {
            // UUID primary key doubles as the opaque public identifier.
            $table->uuid('id')->primary();

            $table->string('original_filename');
            $table->string('display_name')->nullable();
            $table->string('mime_type', 127);
            $table->string('extension', 16);
            $table->unsignedBigInteger('size_bytes');
            $table->string('disk', 32);
            $table->string('storage_key')->unique();
            $table->char('checksum_sha256', 64);

            $table->foreignUuid('category_id')
                ->nullable()
                ->constrained('document_categories')
                ->nullOnDelete();

            // general | patient | medical_image | report | consent | invoice
            $table->string('document_type', 32)->default('general');

            // private | restricted | organization
            $table->string('visibility', 16)->default('private');

            $table->foreignUuid('owner_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Optional association with another domain resource (patient,
            // appointment, order…) without coupling the documents table to it.
            $table->string('resource_type', 64)->nullable();
            $table->uuid('resource_id')->nullable();

            // active | archived
            $table->string('status', 16)->default('active');
            $table->unsignedInteger('version')->default(1);

            $table->{$json}('metadata')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index('category_id');
            $table->index('owner_id');
            $table->index('status');
            $table->index('visibility');
            $table->index('document_type');
            $table->index('mime_type');
            $table->index('created_at');
            $table->index('checksum_sha256');
            $table->index(['resource_type', 'resource_id'], 'documents_resource_index');
            $table->index(['status', 'created_at'], 'documents_status_created_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
