<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('username', 80)->unique();
            $table->string('name', 180);
            $table->string('nim', 40)->unique();
            $table->string('angkatan', 16);
            $table->string('email', 190)->unique();
            $table->text('bio');
            $table->json('interests');
            $table->string('avatar_gradient', 100);
            $table->longText('photo_url')->nullable();
            $table->string('password');
            $table->timestamps();
        });

        Schema::create('lecturers', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('name', 190);
            $table->string('nip', 60)->nullable();
            $table->string('email', 190)->nullable();
            $table->json('expertise');
            $table->timestamps();
        });

        Schema::create('competitions', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('title', 255);
            $table->string('organizer', 255);
            $table->string('category', 100);
            $table->json('branches')->nullable();
            $table->string('level', 60);
            $table->string('level_label', 120)->nullable();
            $table->string('deadline', 40)->nullable();
            $table->string('deadline_label', 160)->nullable();
            $table->string('event_date', 40)->nullable();
            $table->string('guide_url', 500);
            $table->string('poster_url', 500)->nullable();
            $table->text('description');
            $table->boolean('is_open')->default(true);
            $table->timestamps();
        });

        Schema::create('delegations', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('competition_id', 64)->nullable();
            $table->string('competition_title', 255);
            $table->string('branch', 180)->nullable();
            $table->string('organizer', 255);
            $table->string('category', 100);
            $table->string('level', 60);
            $table->string('participation_type', 30);
            $table->string('team_name', 180)->nullable();
            $table->string('submitter_student_id', 64);
            $table->string('advisor_type', 30);
            $table->string('advisor_lecturer_id', 64)->nullable();
            $table->string('advisor_name', 190);
            $table->string('advisor_institution', 190);
            $table->string('registration_proof_name', 255);
            $table->longText('registration_proof_data')->nullable();
            $table->text('notes')->nullable();
            $table->string('status', 50)->default('Menunggu Validasi');
            $table->text('revision_note')->nullable();
            $table->string('verified_by', 190)->nullable();
            $table->timestamps();

            $table->foreign('submitter_student_id')
                ->references('id')
                ->on('students')
                ->cascadeOnDelete();
        });

        Schema::create('delegation_pilkom_members', function (Blueprint $table) {
            $table->id();
            $table->string('delegation_id', 64);
            $table->string('student_id', 64);
            $table->string('role_in_team', 30);
            $table->string('confirmation_status', 50);
            $table->string('confirmed_at', 60)->nullable();

            $table->foreign('delegation_id')
                ->references('id')
                ->on('delegations')
                ->cascadeOnDelete();
            $table->foreign('student_id')
                ->references('id')
                ->on('students')
                ->cascadeOnDelete();
        });

        Schema::create('delegation_external_members', function (Blueprint $table) {
            $table->id();
            $table->string('ext_id', 64);
            $table->string('delegation_id', 64);
            $table->string('name', 180);
            $table->string('nim', 40);
            $table->string('department', 180);
            $table->string('role_in_team', 80);

            $table->foreign('delegation_id')
                ->references('id')
                ->on('delegations')
                ->cascadeOnDelete();
        });

        Schema::create('achievements', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('delegation_id', 64)->nullable();
            $table->string('title', 255)->nullable();
            $table->string('competition_title', 255);
            $table->string('branch', 180)->nullable();
            $table->string('organizer', 255);
            $table->string('category', 100);
            $table->string('level', 60);
            $table->string('rank', 80);
            $table->integer('year');
            $table->string('achieved_at', 40);
            $table->string('participation_type', 30);
            $table->string('team_name', 180)->nullable();
            $table->string('submitter_student_id', 64);
            $table->string('advisor_type', 30);
            $table->string('advisor_lecturer_id', 64)->nullable();
            $table->string('advisor_name', 190);
            $table->string('advisor_institution', 190);
            $table->string('certificate_file', 255);
            $table->longText('certificate_preview')->nullable();
            $table->string('charter_file', 255)->nullable();
            $table->string('photo_file', 255)->nullable();
            $table->longText('photo_preview')->nullable();
            $table->text('summary');
            $table->string('status', 50)->default('Menunggu Validasi');
            $table->text('revision_note')->nullable();
            $table->string('verified_by', 190)->nullable();
            $table->timestamps();

            $table->foreign('submitter_student_id')
                ->references('id')
                ->on('students')
                ->cascadeOnDelete();
        });

        Schema::create('achievement_pilkom_members', function (Blueprint $table) {
            $table->id();
            $table->string('achievement_id', 64);
            $table->string('student_id', 64);
            $table->string('role_in_team', 30);
            $table->string('confirmation_status', 50);
            $table->string('confirmed_at', 60)->nullable();

            $table->foreign('achievement_id')
                ->references('id')
                ->on('achievements')
                ->cascadeOnDelete();
            $table->foreign('student_id')
                ->references('id')
                ->on('students')
                ->cascadeOnDelete();
        });

        Schema::create('achievement_external_members', function (Blueprint $table) {
            $table->id();
            $table->string('ext_id', 64);
            $table->string('achievement_id', 64);
            $table->string('name', 180);
            $table->string('nim', 40);
            $table->string('department', 180);
            $table->string('role_in_team', 80);

            $table->foreign('achievement_id')
                ->references('id')
                ->on('achievements')
                ->cascadeOnDelete();
        });

        Schema::create('sks_recognitions', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('achievement_id', 64);
            $table->string('student_id', 64);
            $table->string('target_course', 190);
            $table->integer('sks_credits');
            $table->string('semester', 60);
            $table->text('relevance_note');
            $table->string('supporting_file', 255);
            $table->string('status', 80)->default('Menunggu Rekomendasi Dosbim');
            $table->text('advisor_note')->nullable();
            $table->text('admin_note')->nullable();
            $table->timestamps();

            $table->foreign('achievement_id')
                ->references('id')
                ->on('achievements')
                ->cascadeOnDelete();
            $table->foreign('student_id')
                ->references('id')
                ->on('students')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sks_recognitions');
        Schema::dropIfExists('achievement_external_members');
        Schema::dropIfExists('achievement_pilkom_members');
        Schema::dropIfExists('achievements');
        Schema::dropIfExists('delegation_external_members');
        Schema::dropIfExists('delegation_pilkom_members');
        Schema::dropIfExists('delegations');
        Schema::dropIfExists('competitions');
        Schema::dropIfExists('lecturers');
        Schema::dropIfExists('students');
    }
};
