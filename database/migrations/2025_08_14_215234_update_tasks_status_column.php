<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void{
        DB::statement("CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done');");

        Schema::table('tasks', function (Blueprint $table) {
            $table->dropColumn('completed');
        });

        DB::statement('ALTER TABLE tasks ADD COLUMN status task_status DEFAULT \'todo\'::task_status;');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->boolean('completed')->default(false);
        });
        DB::statement('DROP TYPE task_status;');
    }
};
