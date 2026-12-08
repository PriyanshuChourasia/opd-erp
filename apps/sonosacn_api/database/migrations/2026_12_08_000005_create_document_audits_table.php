<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $json = Schema::getConnection()->getDriverName() === 'pgsql' ? 'jsonb' : 'json';

        Schema::create('document_audits', function (Blueprint $table) use ($json) {
            $table->uuid('id')->primary();

            // Kept nullable so the audit trail survives document purges.
            $table->foreignUuid('document_id')
                ->nullable()
                ->constrained('documents')
                ->nullOnDelete();

            $table->foreignUuid('actor_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // uploaded | viewed | downloaded | previewed | updated | replaced |
            // deleted | restored | shared_link_issued | access_granted |
            // access_revoked | access_denied | storage_checked
            $table->string('action', 40);

            // success | denied | failure
            $table->string('outcome', 16)->default('success');

            // Request context only: never document content, tokens or secrets.
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->string('request_id', 64)->nullable();
            $table->{$json}('context')->nullable();

            $table->timestamp('created_at')->nullable();

            $table->index(['document_id', 'created_at']);
            $table->index('actor_id');
            $table->index('action');
            $table->index('outcome');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_audits');
    }
};
