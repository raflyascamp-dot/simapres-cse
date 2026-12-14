<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use App\Models\AchievementExternalMember;
use App\Models\AchievementPilkomMember;
use App\Models\Delegation;
use App\Models\DelegationExternalMember;
use App\Models\DelegationPilkomMember;
use App\Models\SksRecognition;
use App\Support\MediaStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WorkflowRecordController extends Controller
{
    private function syncTeamMembers(
        string $recordId,
        string $foreignKey,
        string $pilkomClass,
        string $externalClass,
        ?array $pilkomMembers,
        ?array $externalMembers
    ): void {
        if ($pilkomMembers !== null) {
            $pilkomClass::where($foreignKey, $recordId)->delete();
            foreach ($pilkomMembers as $member) {
                $pilkomClass::create([
                    $foreignKey => $recordId,
                    'student_id' => $member['studentId'],
                    'role_in_team' => $member['roleInTeam'] ?? 'Anggota',
                    'confirmation_status' => $member['confirmationStatus'] ?? 'Menunggu Konfirmasi',
                    'confirmed_at' => $member['confirmedAt'] ?? null,
                ]);
            }
        }

        if ($externalMembers !== null) {
            $externalClass::where($foreignKey, $recordId)->delete();
            foreach ($externalMembers as $ext) {
                $externalClass::create([
                    'ext_id' => $ext['id'] ?? ('ext-' . uniqid()),
                    $foreignKey => $recordId,
                    'name' => $ext['name'],
                    'nim' => $ext['nim'] ?? '-',
                    'department' => $ext['department'] ?? '-',
                    'role_in_team' => $ext['roleInTeam'] ?? 'Anggota',
                ]);
            }
        }
    }

    // --- DELEGATIONS ---
    public function storeDelegation(Request $request): JsonResponse
    {
        $data = $request->all();
        $delegation = DB::transaction(function () use ($data) {
            $id = 'del-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4));
            $created = Delegation::create([
                'id' => $id,
                'competition_id' => $data['competitionId'] ?? null,
                'competition_title' => $data['competitionTitle'],
                'branch' => $data['branch'] ?? null,
                'organizer' => $data['organizer'],
                'category' => $data['category'],
                'level' => $data['level'],
                'participation_type' => $data['participationType'] ?? 'Individu',
                'team_name' => $data['teamName'] ?? null,
                'submitter_student_id' => $data['submitterStudentId'],
                'advisor_type' => $data['advisor']['type'] ?? 'pilkom',
                'advisor_lecturer_id' => $data['advisor']['lecturerId'] ?? null,
                'advisor_name' => $data['advisor']['name'],
                'advisor_institution' => $data['advisor']['institution'] ?? 'Pendidikan Ilmu Komputer UPI',
                'registration_proof_name' => $data['registrationProofName'] ?? 'bukti-daftar.pdf',
                'registration_proof_data' => MediaStorage::persistIncomingMedia($data['registrationProofData'] ?? null, 'delegations'),
                'notes' => $data['notes'] ?? '',
                'status' => 'Menunggu Validasi',
            ]);

            $this->syncTeamMembers(
                $id,
                'delegation_id',
                DelegationPilkomMember::class,
                DelegationExternalMember::class,
                $data['pilkomMembers'] ?? [],
                $data['externalMembers'] ?? []
            );

            return $created->load(['pilkomMembers', 'externalMembers']);
        });

        return response()->json(['delegation' => $delegation->toFrontendArray()], 201);
    }

    public function updateDelegation(Request $request, string $id): JsonResponse
    {
        $delegation = Delegation::findOrFail($id);
        $data = $request->all();

        DB::transaction(function () use ($delegation, $data): void {
            $patch = [];
            $map = [
                'competitionId' => 'competition_id',
                'competitionTitle' => 'competition_title',
                'branch' => 'branch',
                'organizer' => 'organizer',
                'category' => 'category',
                'level' => 'level',
                'participationType' => 'participation_type',
                'teamName' => 'team_name',
                'registrationProofName' => 'registration_proof_name',
                'notes' => 'notes',
                'status' => 'status',
                'verifiedBy' => 'verified_by',
            ];
            foreach ($map as $camel => $col) {
                if (array_key_exists($camel, $data)) {
                    $patch[$col] = $data[$camel];
                }
            }
            if (array_key_exists('revisionNote', $data)) {
                $patch['revision_note'] = $data['revisionNote'];
            }
            if (array_key_exists('registrationProofData', $data)) {
                $patch['registration_proof_data'] = MediaStorage::persistIncomingMedia($data['registrationProofData'], 'delegations');
            }
            if (!empty($data['advisor'])) {
                $patch['advisor_type'] = $data['advisor']['type'] ?? $delegation->advisor_type;
                $patch['advisor_lecturer_id'] = $data['advisor']['lecturerId'] ?? null;
                $patch['advisor_name'] = $data['advisor']['name'] ?? $delegation->advisor_name;
                $patch['advisor_institution'] = $data['advisor']['institution'] ?? $delegation->advisor_institution;
            }
            if (!empty($patch)) {
                $delegation->update($patch);
            }

            $this->syncTeamMembers(
                $delegation->id,
                'delegation_id',
                DelegationPilkomMember::class,
                DelegationExternalMember::class,
                $data['pilkomMembers'] ?? null,
                $data['externalMembers'] ?? null
            );
        });

        return response()->json([
            'delegation' => $delegation->fresh(['pilkomMembers', 'externalMembers'])->toFrontendArray(),
        ]);
    }

    public function destroyDelegation(string $id): JsonResponse
    {
        Delegation::where('id', $id)->delete();

        return response()->json(['deleted' => true]);
    }

    public function verifyDelegation(Request $request, string $id): JsonResponse
    {
        $delegation = Delegation::findOrFail($id);
        $status = $request->string('status')->toString();
        $verifiedBy = $request->string('verifiedBy')->toString();
        $revisionNote = $request->input('revisionNote');

        $delegation->update([
            'status' => $status,
            'verified_by' => $verifiedBy,
            'revision_note' => $status === 'Ditolak' ? $revisionNote : null,
        ]);

        return response()->json([
            'delegation' => $delegation->fresh(['pilkomMembers', 'externalMembers'])->toFrontendArray(),
        ]);
    }

    public function respondDelegationTag(Request $request, string $id): JsonResponse
    {
        $delegation = Delegation::findOrFail($id);
        $studentId = $request->string('studentId')->toString();
        $decision = $request->string('decision')->toString();

        DelegationPilkomMember::query()
            ->where('delegation_id', $id)
            ->where('student_id', $studentId)
            ->update([
                'confirmation_status' => $decision,
                'confirmed_at' => now()->toIso8601String(),
            ]);

        $delegation->touch();

        return response()->json([
            'delegation' => $delegation->fresh(['pilkomMembers', 'externalMembers'])->toFrontendArray(),
        ]);
    }

    // --- ACHIEVEMENTS ---
    public function storeAchievement(Request $request): JsonResponse
    {
        $data = $request->all();
        $achievement = DB::transaction(function () use ($data) {
            $id = 'ach-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4));
            $created = Achievement::create([
                'id' => $id,
                'delegation_id' => $data['delegationId'] ?? null,
                'title' => $data['title'] ?? null,
                'competition_title' => $data['competitionTitle'],
                'branch' => $data['branch'] ?? null,
                'organizer' => $data['organizer'],
                'category' => $data['category'],
                'level' => $data['level'],
                'rank' => $data['rank'],
                'year' => (int) ($data['year'] ?? date('Y')),
                'achieved_at' => $data['achievedAt'] ?? date('Y-m-d'),
                'participation_type' => $data['participationType'] ?? 'Individu',
                'team_name' => $data['teamName'] ?? null,
                'submitter_student_id' => $data['submitterStudentId'],
                'advisor_type' => $data['advisor']['type'] ?? 'pilkom',
                'advisor_lecturer_id' => $data['advisor']['lecturerId'] ?? null,
                'advisor_name' => $data['advisor']['name'],
                'advisor_institution' => $data['advisor']['institution'] ?? 'Pendidikan Ilmu Komputer UPI',
                'certificate_file' => $data['certificateFile'] ?? 'sertifikat.pdf',
                'certificate_preview' => MediaStorage::persistIncomingMedia($data['certificatePreview'] ?? '/sertifikat-default.jpg', 'certificates'),
                'charter_file' => $data['charterFile'] ?? '',
                'photo_file' => $data['photoFile'] ?? '',
                'photo_preview' => MediaStorage::persistIncomingMedia($data['photoPreview'] ?? null, 'photos'),
                'summary' => $data['summary'] ?? '',
                'status' => 'Menunggu Validasi',
            ]);

            $this->syncTeamMembers(
                $id,
                'achievement_id',
                AchievementPilkomMember::class,
                AchievementExternalMember::class,
                $data['pilkomMembers'] ?? [],
                $data['externalMembers'] ?? []
            );

            return $created->load(['pilkomMembers', 'externalMembers']);
        });

        return response()->json(['achievement' => $achievement->toFrontendArray()], 201);
    }

    public function updateAchievement(Request $request, string $id): JsonResponse
    {
        $achievement = Achievement::findOrFail($id);
        $data = $request->all();

        DB::transaction(function () use ($achievement, $data): void {
            $patch = [];
            $map = [
                'delegationId' => 'delegation_id',
                'title' => 'title',
                'competitionTitle' => 'competition_title',
                'branch' => 'branch',
                'organizer' => 'organizer',
                'category' => 'category',
                'level' => 'level',
                'rank' => 'rank',
                'year' => 'year',
                'achievedAt' => 'achieved_at',
                'participationType' => 'participation_type',
                'teamName' => 'team_name',
                'certificateFile' => 'certificate_file',
                'charterFile' => 'charter_file',
                'photoFile' => 'photo_file',
                'summary' => 'summary',
                'status' => 'status',
                'verifiedBy' => 'verified_by',
            ];
            foreach ($map as $camel => $col) {
                if (array_key_exists($camel, $data)) {
                    $patch[$col] = $data[$camel];
                }
            }
            if (array_key_exists('revisionNote', $data)) {
                $patch['revision_note'] = $data['revisionNote'];
            }
            if (array_key_exists('certificatePreview', $data)) {
                $patch['certificate_preview'] = MediaStorage::persistIncomingMedia($data['certificatePreview'], 'certificates');
            }
            if (array_key_exists('photoPreview', $data)) {
                $patch['photo_preview'] = MediaStorage::persistIncomingMedia($data['photoPreview'], 'photos');
            }
            if (!empty($data['advisor'])) {
                $patch['advisor_type'] = $data['advisor']['type'] ?? $achievement->advisor_type;
                $patch['advisor_lecturer_id'] = $data['advisor']['lecturerId'] ?? null;
                $patch['advisor_name'] = $data['advisor']['name'] ?? $achievement->advisor_name;
                $patch['advisor_institution'] = $data['advisor']['institution'] ?? $achievement->advisor_institution;
            }
            if (!empty($patch)) {
                $achievement->update($patch);
            }

            $this->syncTeamMembers(
                $achievement->id,
                'achievement_id',
                AchievementPilkomMember::class,
                AchievementExternalMember::class,
                $data['pilkomMembers'] ?? null,
                $data['externalMembers'] ?? null
            );
        });

        return response()->json([
            'achievement' => $achievement->fresh(['pilkomMembers', 'externalMembers'])->toFrontendArray(),
        ]);
    }

    public function destroyAchievement(string $id): JsonResponse
    {
        Achievement::where('id', $id)->delete();

        return response()->json(['deleted' => true]);
    }

    public function verifyAchievement(Request $request, string $id): JsonResponse
    {
        $achievement = Achievement::findOrFail($id);
        $status = $request->string('status')->toString();
        $verifiedBy = $request->string('verifiedBy')->toString();
        $revisionNote = $request->input('revisionNote');

        $achievement->update([
            'status' => $status,
            'verified_by' => $verifiedBy,
            'revision_note' => $status === 'Ditolak' ? $revisionNote : null,
        ]);

        return response()->json([
            'achievement' => $achievement->fresh(['pilkomMembers', 'externalMembers'])->toFrontendArray(),
        ]);
    }

    public function respondAchievementTag(Request $request, string $id): JsonResponse
    {
        $achievement = Achievement::findOrFail($id);
        $studentId = $request->string('studentId')->toString();
        $decision = $request->string('decision')->toString();

        AchievementPilkomMember::query()
            ->where('achievement_id', $id)
            ->where('student_id', $studentId)
            ->update([
                'confirmation_status' => $decision,
                'confirmed_at' => now()->toIso8601String(),
            ]);

        return response()->json([
            'achievement' => $achievement->fresh(['pilkomMembers', 'externalMembers'])->toFrontendArray(),
        ]);
    }

    // --- SKS RECOGNITIONS ---
    public function storeRecognition(Request $request): JsonResponse
    {
        $data = $request->validate([
            'achievementId' => ['required', 'string'],
            'studentId' => ['required', 'string'],
            'targetCourse' => ['required', 'string', 'max:190'],
            'sksCredits' => ['required', 'integer', 'min:1', 'max:24'],
            'semester' => ['required', 'string', 'max:60'],
            'relevanceNote' => ['required', 'string'],
            'supportingFile' => ['nullable', 'string', 'max:255'],
        ]);

        $rec = SksRecognition::create([
            'id' => 'rec-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4)),
            'achievement_id' => $data['achievementId'],
            'student_id' => $data['studentId'],
            'target_course' => $data['targetCourse'],
            'sks_credits' => (int) $data['sksCredits'],
            'semester' => $data['semester'],
            'relevance_note' => $data['relevanceNote'],
            'supporting_file' => $data['supportingFile'] ?? 'permohonan-konversi-sks.pdf',
            'status' => 'Menunggu Rekomendasi Dosbim',
        ]);

        return response()->json(['recognition' => $rec->toFrontendArray()], 201);
    }

    public function updateRecognition(Request $request, string $id): JsonResponse
    {
        $rec = SksRecognition::findOrFail($id);
        $patch = [];
        $map = [
            'achievementId' => 'achievement_id',
            'studentId' => 'student_id',
            'targetCourse' => 'target_course',
            'sksCredits' => 'sks_credits',
            'semester' => 'semester',
            'relevanceNote' => 'relevance_note',
            'supportingFile' => 'supporting_file',
            'status' => 'status',
            'advisorNote' => 'advisor_note',
            'adminNote' => 'admin_note',
        ];
        foreach ($map as $camel => $col) {
            if ($request->has($camel)) {
                $patch[$col] = $request->input($camel);
            }
        }
        $rec->update($patch);

        return response()->json(['recognition' => $rec->fresh()->toFrontendArray()]);
    }

    public function destroyRecognition(string $id): JsonResponse
    {
        SksRecognition::where('id', $id)->delete();

        return response()->json(['deleted' => true]);
    }

    public function reviewRecognitionAdvisor(Request $request, string $id): JsonResponse
    {
        $rec = SksRecognition::findOrFail($id);
        $approved = $request->boolean('approved');
        $advisorNote = (string) $request->input('advisorNote', '');

        $rec->update([
            'status' => $approved ? 'Menunggu Persetujuan Admin Prodi' : 'Ditolak',
            'advisor_note' => $advisorNote,
        ]);

        return response()->json(['recognition' => $rec->fresh()->toFrontendArray()]);
    }

    public function reviewRecognitionAdmin(Request $request, string $id): JsonResponse
    {
        $rec = SksRecognition::findOrFail($id);
        $approved = $request->boolean('approved');
        $adminNote = (string) $request->input('adminNote', '');

        $rec->update([
            'status' => $approved ? 'Disetujui' : 'Ditolak',
            'admin_note' => $adminNote,
        ]);

        return response()->json(['recognition' => $rec->fresh()->toFrontendArray()]);
    }
}
