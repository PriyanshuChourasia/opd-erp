<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Drop the auto-increment bigint id and replace with uuid.
        Schema::table('users', function ($table) {
            $table->dropColumn('id');
        });

        DB::statement('ALTER TABLE "users" ADD COLUMN "id" uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "id"');
        Schema::table('users', function ($table) {
            $table->id()->first();
        });
    }
};
