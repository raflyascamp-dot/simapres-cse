<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use App\Models\AchievementExternalMember;
use App\Models\AchievementPilkomMember;
use App\Models\Competition;
use App\Models\Delegation;
use App\Models\DelegationExternalMember;
use App\Models\DelegationPilkomMember;
use App\Models\Lecturer;
use App\Models\SksRecognition;
use App\Models\Student;
use App\Support\MediaStorage;
use Database\Seeders\SimprestasiSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class BootstrapController extends Controller
{
    public static function buildFullDatabasePayload(): array
    {
        return [
            'students' => Student::query()
                ->orderBy('created_at')
                ->orderBy('id')
                ->get()
                ->map(fn (Student $s) => $s->toFrontendArray())
                ->values()
                ->all(),
            'lecturers' => Lecturer::query()
                ->orderBy('created_at')
                ->orderBy('id')
                ->get()
                ->map(fn (Lecturer $l) => $l->toFrontendArray())
                ->values()
                ->all(),
            'competitions' => Competition::query()
                ->orderByDesc('created_at')
                ->orderBy('id')
                ->get()
                ->map(fn (Competition $c) => $c->toFrontendArray())
                ->values()
                ->all(),
            'delegations' => Delegation::with(['pilkomMembers', 'externalMembers'])
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Delegation $d) => $d->toFrontendArray())
                ->values()
                ->all(),
            'achievements' => Achievement::with(['pilkomMembers', 'externalMembers'])
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Achievement $a) => $a->toFrontendArray())
                ->values()
                ->all(),
            'recognitions' => SksRecognition::query()
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (SksRecognition $r) => $r->toFrontendArray())
                ->values()
                ->all(),
        ];
    }

    public static function buildSessionPayload(Request $request): array
    {
        $session = $request->session();

        return [
            'role' => $session->get('simprestasi_role', 'guest'),
            'studentId' => $session->get('simprestasi_student_id', 'stu-1'),
            'lecturerId' => $session->get('simprestasi_lecturer_id', 'lec-13'),
        ];
    }

    public function bootstrap(Request $request): JsonResponse
    {
        return response()->json([
            'db' => self::buildFullDatabasePayload(),
            'session' => self::buildSessionPayload($request),
        ]);
    }

    public function resetDemo(Request $request): JsonResponse
    {
        SimprestasiSeeder::resetToDefaults();
        $request->session()->put([
            'simprestasi_student_id' => 'stu-1',
            'simprestasi_lecturer_id' => 'lec-13',
        ]);

        return response()->json([
            'db' => self::buildFullDatabasePayload(),
            'session' => self::buildSessionPayload($request),
        ]);
    }

    /**
     * One-time idempotent importer for user-created records previously stored in browser localStorage.
     */
    public function syncLocal(Request $request): JsonResponse
    {
        $payload = $request->all();

        DB::transaction(function () use ($payload): void {
            foreach ($payload['students'] ?? [] as $stu) {
                $id = $stu['id'] ?? null;
                if (!$id || Student::where('id', $id)->exists()) {
                    continue;
                }
                if (
                    Student::where('username', $stu['username'] ?? '')
                        ->orWhere('nim', $stu['nim'] ?? '')
                        ->orWhere('email', $stu['email'] ?? '')
                        ->exists()
                ) {
                    continue;
                }
                Student::create([
                    'id' => $id,
                    'username' => $stu['username'],
                    'name' => $stu['name'],
                    'nim' => $stu['nim'],
                    'angkatan' => (string) ($stu['angkatan'] ?? '2025'),
                    'email' => $stu['email'],
                    'bio' => $stu['bio'] ?? '',
                    'interests' => $stu['interests'] ?? [],
                    'avatar_gradient' => $stu['avatarGradient'] ?? 'from-[#0B46C6] to-[#38BDF8]',
                    'photo_url' => MediaStorage::persistIncomingMedia($stu['photoUrl'] ?? null, 'students'),
                    'password' => Hash::make(!empty($stu['password']) ? $stu['password'] : 'juara'),
                ]);
            }

            foreach ($payload['lecturers'] ?? [] as $lec) {
                $id = $lec['id'] ?? null;
                if (!$id || Lecturer::where('id', $id)->exists()) {
                    continue;
                }
                Lecturer::create([
                    'id' => $id,
                    'name' => $lec['name'],
                    'nip' => $lec['nip'] ?? '',
                    'email' => $lec['email'] ?? '',
                    'expertise' => $lec['expertise'] ?? [],
                ]);
            }

            foreach ($payload['competitions'] ?? [] as $comp) {
                $id = $comp['id'] ?? null;
                if (!$id || Competition::where('id', $id)->exists()) {
                    continue;
                }
                Competition::create([
                    'id' => $id,
                    'title' => $comp['title'],
                    'organizer' => $comp['organizer'],
                    'category' => $comp['category'],
                    'branches' => $comp['branches'] ?? [],
                    'level' => $comp['level'],
                    'level_label' => $comp['levelLabel'] ?? null,
                    'deadline' => $comp['deadline'] ?? '',
                    'deadline_label' => $comp['deadlineLabel'] ?? null,
                    'event_date' => $comp['eventDate'] ?? '',
                    'guide_url' => $comp['guideUrl'] ?? '',
                    'poster_url' => MediaStorage::persistIncomingMedia($comp['posterUrl'] ?? null, 'posters'),
                    'description' => $comp['description'] ?? '',
                    'is_open' => (bool) ($comp['isOpen'] ?? true),
                ]);
            }

            foreach ($payload['delegations'] ?? [] as $del) {
                $id = $del['id'] ?? null;
                $submitterId = $del['submitterStudentId'] ?? null;
                if (!$id || Delegation::where('id', $id)->exists() || !Student::where('id', $submitterId)->exists()) {
                    continue;
                }
                Delegation::create([
                    'id' => $id,
                    'competition_id' => $del['competitionId'] ?? null,
                    'competition_title' => $del['competitionTitle'],
                    'branch' => $del['branch'] ?? null,
                    'organizer' => $del['organizer'],
                    'category' => $del['category'],
                    'level' => $del['level'],
                    'participation_type' => $del['participationType'] ?? 'Individu',
                    'team_name' => $del['teamName'] ?? null,
                    'submitter_student_id' => $submitterId,
                    'advisor_type' => $del['advisor']['type'] ?? 'pilkom',
                    'advisor_lecturer_id' => $del['advisor']['lecturerId'] ?? null,
                    'advisor_name' => $del['advisor']['name'] ?? '',
                    'advisor_institution' => $del['advisor']['institution'] ?? 'Pendidikan Ilmu Komputer UPI',
                    'registration_proof_name' => $del['registrationProofName'] ?? 'bukti.pdf',
                    'registration_proof_data' => MediaStorage::persistIncomingMedia($del['registrationProofData'] ?? null, 'delegations'),
                    'notes' => $del['notes'] ?? '',
                    'status' => $del['status'] ?? 'Menunggu Validasi',
                    'revision_note' => $del['revisionNote'] ?? null,
                    'verified_by' => $del['verifiedBy'] ?? null,
                ]);
                foreach ($del['pilkomMembers'] ?? [] as $m) {
                    if (Student::where('id', $m['studentId'] ?? '')->exists()) {
                        DelegationPilkomMember::create([
                            'delegation_id' => $id,
                            'student_id' => $m['studentId'],
                            'role_in_team' => $m['roleInTeam'] ?? 'Anggota',
                            'confirmation_status' => $m['confirmationStatus'] ?? 'Menunggu Konfirmasi',
                            'confirmed_at' => $m['confirmedAt'] ?? null,
                        ]);
                    }
                }
                foreach ($del['externalMembers'] ?? [] as $ext) {
                    DelegationExternalMember::create([
                        'ext_id' => $ext['id'] ?? ('ext-' . uniqid()),
                        'delegation_id' => $id,
                        'name' => $ext['name'],
                        'nim' => $ext['nim'] ?? '-',
                        'department' => $ext['department'] ?? '-',
                        'role_in_team' => $ext['roleInTeam'] ?? 'Anggota',
                    ]);
                }
            }

            foreach ($payload['achievements'] ?? [] as $ach) {
                $id = $ach['id'] ?? null;
                $submitterId = $ach['submitterStudentId'] ?? null;
                if (!$id || Achievement::where('id', $id)->exists() || !Student::where('id', $submitterId)->exists()) {
                    continue;
                }
                Achievement::create([
                    'id' => $id,
                    'delegation_id' => $ach['delegationId'] ?? null,
                    'title' => $ach['title'] ?? null,
                    'competition_title' => $ach['competitionTitle'],
                    'branch' => $ach['branch'] ?? null,
                    'organizer' => $ach['organizer'],
                    'category' => $ach['category'],
                    'level' => $ach['level'],
                    'rank' => $ach['rank'],
                    'year' => (int) ($ach['year'] ?? date('Y')),
                    'achieved_at' => $ach['achievedAt'] ?? date('Y-m-d'),
                    'participation_type' => $ach['participationType'] ?? 'Individu',
                    'team_name' => $ach['teamName'] ?? null,
                    'submitter_student_id' => $submitterId,
                    'advisor_type' => $ach['advisor']['type'] ?? 'pilkom',
                    'advisor_lecturer_id' => $ach['advisor']['lecturerId'] ?? null,
                    'advisor_name' => $ach['advisor']['name'] ?? '',
                    'advisor_institution' => $ach['advisor']['institution'] ?? 'Pendidikan Ilmu Komputer UPI',
                    'certificate_file' => $ach['certificateFile'] ?? 'sertifikat.pdf',
                    'certificate_preview' => MediaStorage::persistIncomingMedia($ach['certificatePreview'] ?? '/sertifikat-default.jpg', 'certificates'),
                    'charter_file' => $ach['charterFile'] ?? '',
                    'photo_file' => $ach['photoFile'] ?? '',
                    'photo_preview' => MediaStorage::persistIncomingMedia($ach['photoPreview'] ?? null, 'photos'),
                    'summary' => $ach['summary'] ?? '',
                    'status' => $ach['status'] ?? 'Menunggu Validasi',
                    'revision_note' => $ach['revisionNote'] ?? null,
                    'verified_by' => $ach['verifiedBy'] ?? null,
                ]);
                foreach ($ach['pilkomMembers'] ?? [] as $m) {
                    if (Student::where('id', $m['studentId'] ?? '')->exists()) {
                        AchievementPilkomMember::create([
                            'achievement_id' => $id,
                            'student_id' => $m['studentId'],
                            'role_in_team' => $m['roleInTeam'] ?? 'Anggota',
                            'confirmation_status' => $m['confirmationStatus'] ?? 'Menunggu Konfirmasi',
                            'confirmed_at' => $m['confirmedAt'] ?? null,
                        ]);
                    }
                }
                foreach ($ach['externalMembers'] ?? [] as $ext) {
                    AchievementExternalMember::create([
                        'ext_id' => $ext['id'] ?? ('ext-' . uniqid()),
                        'achievement_id' => $id,
                        'name' => $ext['name'],
                        'nim' => $ext['nim'] ?? '-',
                        'department' => $ext['department'] ?? '-',
                        'role_in_team' => $ext['roleInTeam'] ?? 'Anggota',
                    ]);
                }
            }

            foreach ($payload['recognitions'] ?? [] as $rec) {
                $id = $rec['id'] ?? null;
                $achId = $rec['achievementId'] ?? null;
                $stuId = $rec['studentId'] ?? null;
                if (
                    !$id
                    || SksRecognition::where('id', $id)->exists()
                    || !Achievement::where('id', $achId)->exists()
                    || !Student::where('id', $stuId)->exists()
                ) {
                    continue;
                }
                SksRecognition::create([
                    'id' => $id,
                    'achievement_id' => $achId,
                    'student_id' => $stuId,
                    'target_course' => $rec['targetCourse'],
                    'sks_credits' => (int) ($rec['sksCredits'] ?? 3),
                    'semester' => $rec['semester'] ?? '',
                    'relevance_note' => $rec['relevanceNote'] ?? '',
                    'supporting_file' => $rec['supportingFile'] ?? 'permohonan.pdf',
                    'status' => $rec['status'] ?? 'Menunggu Rekomendasi Dosbim',
                    'advisor_note' => $rec['advisorNote'] ?? null,
                    'admin_note' => $rec['adminNote'] ?? null,
                ]);
            }
        });

        return response()->json([
            'db' => self::buildFullDatabasePayload(),
        ]);
    }
}
