<?php

use App\Http\Controllers\Api\AuthSessionController;
use App\Http\Controllers\Api\BootstrapController;
use App\Http\Controllers\Api\CompetitionStudentController;
use App\Http\Controllers\Api\WorkflowRecordController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web & SPA Session API Routes
|--------------------------------------------------------------------------
|
| API routes are mounted inside the `web` middleware group so Laravel's
| cookie session and CSRF token protection work out-of-the-box with the
| React SPA rendered by resources/views/app.blade.php.
|
*/

Route::prefix('api')->group(function () {
    Route::get('/bootstrap', [BootstrapController::class, 'bootstrap']);
    Route::post('/sync-local', [BootstrapController::class, 'syncLocal']);
    Route::post('/demo/reset', [BootstrapController::class, 'resetDemo']);

    // Authentication & Quick Role Switcher Session
    Route::post('/auth/session', [AuthSessionController::class, 'updateDemoSession']);
    Route::post('/auth/login', [AuthSessionController::class, 'login']);
    Route::post('/auth/register', [AuthSessionController::class, 'register']);
    Route::post('/auth/logout', [AuthSessionController::class, 'logout']);

    // Competitions, Students, and Lecturers Master Data
    Route::post('/competitions', [CompetitionStudentController::class, 'storeCompetition']);
    Route::patch('/competitions/{id}', [CompetitionStudentController::class, 'updateCompetition']);
    Route::delete('/competitions/{id}', [CompetitionStudentController::class, 'destroyCompetition']);

    Route::post('/students', [CompetitionStudentController::class, 'storeStudent']);
    Route::patch('/students/{id}/profile', [CompetitionStudentController::class, 'updateStudentProfile']);

    Route::post('/lecturers', [CompetitionStudentController::class, 'storeLecturer']);
    Route::delete('/lecturers/{id}', [CompetitionStudentController::class, 'destroyLecturer']);

    // Delegations CRUD & Verification Workflow
    Route::post('/delegations', [WorkflowRecordController::class, 'storeDelegation']);
    Route::patch('/delegations/{id}', [WorkflowRecordController::class, 'updateDelegation']);
    Route::delete('/delegations/{id}', [WorkflowRecordController::class, 'destroyDelegation']);
    Route::post('/delegations/{id}/verify', [WorkflowRecordController::class, 'verifyDelegation']);
    Route::post('/delegations/{id}/confirm', [WorkflowRecordController::class, 'respondDelegationTag']);

    // Achievements CRUD & Verification Workflow
    Route::post('/achievements', [WorkflowRecordController::class, 'storeAchievement']);
    Route::patch('/achievements/{id}', [WorkflowRecordController::class, 'updateAchievement']);
    Route::delete('/achievements/{id}', [WorkflowRecordController::class, 'destroyAchievement']);
    Route::post('/achievements/{id}/verify', [WorkflowRecordController::class, 'verifyAchievement']);
    Route::post('/achievements/{id}/confirm', [WorkflowRecordController::class, 'respondAchievementTag']);

    // SKS Recognitions CRUD & Multi-Stage Approval Workflow
    Route::post('/recognitions', [WorkflowRecordController::class, 'storeRecognition']);
    Route::patch('/recognitions/{id}', [WorkflowRecordController::class, 'updateRecognition']);
    Route::delete('/recognitions/{id}', [WorkflowRecordController::class, 'destroyRecognition']);
    Route::post('/recognitions/{id}/review-advisor', [WorkflowRecordController::class, 'reviewRecognitionAdvisor']);
    Route::post('/recognitions/{id}/review-admin', [WorkflowRecordController::class, 'reviewRecognitionAdmin']);
});

Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api|storage|build).*$');
