<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\Lecturer;
use App\Models\Student;
use App\Support\MediaStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class CompetitionStudentController extends Controller
{
    private const GRADIENTS = [
        'from-[#0B46C6] to-[#38BDF8]',
        'from-[#072B82] to-[#2DD4BF]',
        'from-[#BE123C] to-[#FB7185]',
        'from-indigo-700 to-cyan-400',
        'from-teal-600 to-sky-500',
    ];

    public function storeCompetition(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'organizer' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'branches' => ['nullable', 'array'],
            'level' => ['required', 'string', 'max:60'],
            'levelLabel' => ['nullable', 'string', 'max:120'],
            'deadline' => ['nullable', 'string', 'max:40'],
            'deadlineLabel' => ['nullable', 'string', 'max:160'],
            'eventDate' => ['nullable', 'string', 'max:40'],
            'guideUrl' => ['required', 'string', 'max:500'],
            'posterUrl' => ['nullable', 'string'],
            'description' => ['required', 'string'],
            'isOpen' => ['boolean'],
        ]);

        $comp = Competition::create([
            'id' => 'comp-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4)),
            'title' => $data['title'],
            'organizer' => $data['organizer'],
            'category' => $data['category'],
            'branches' => $data['branches'] ?? [],
            'level' => $data['level'],
            'level_label' => $data['levelLabel'] ?? null,
            'deadline' => $data['deadline'] ?? '',
            'deadline_label' => $data['deadlineLabel'] ?? null,
            'event_date' => $data['eventDate'] ?? '',
            'guide_url' => $data['guideUrl'],
            'poster_url' => MediaStorage::persistIncomingMedia($data['posterUrl'] ?? null, 'posters'),
            'description' => $data['description'],
            'is_open' => (bool) ($data['isOpen'] ?? true),
        ]);

        return response()->json(['competition' => $comp->toFrontendArray()], 201);
    }

    public function updateCompetition(Request $request, string $id): JsonResponse
    {
        $comp = Competition::findOrFail($id);
        $patch = [];
        $map = [
            'title' => 'title',
            'organizer' => 'organizer',
            'category' => 'category',
            'branches' => 'branches',
            'level' => 'level',
            'levelLabel' => 'level_label',
            'deadline' => 'deadline',
            'deadlineLabel' => 'deadline_label',
            'eventDate' => 'event_date',
            'guideUrl' => 'guide_url',
            'description' => 'description',
            'isOpen' => 'is_open',
        ];
        foreach ($map as $camel => $col) {
            if ($request->has($camel)) {
                $patch[$col] = $request->input($camel);
            }
        }
        if ($request->has('posterUrl')) {
            $patch['poster_url'] = MediaStorage::persistIncomingMedia($request->input('posterUrl'), 'posters');
        }

        $comp->update($patch);

        return response()->json(['competition' => $comp->fresh()->toFrontendArray()]);
    }

    public function destroyCompetition(string $id): JsonResponse
    {
        Competition::where('id', $id)->delete();

        return response()->json(['deleted' => true]);
    }

    public function storeStudent(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:180'],
            'nim' => ['required', 'string', 'max:40'],
            'angkatan' => ['required', 'string', 'max:16'],
            'email' => ['nullable', 'email', 'max:190'],
            'bio' => ['nullable', 'string'],
            'interests' => ['nullable', 'array'],
            'photoUrl' => ['nullable', 'string'],
            'password' => ['nullable', 'string'],
        ]);

        if (
            Student::query()
                ->whereRaw('LOWER(username) = ?', [strtolower($data['username'])])
                ->orWhere('nim', $data['nim'])
                ->exists()
        ) {
            return response()->json(['message' => 'Username atau NIM sudah terdaftar.'], 422);
        }

        $count = Student::query()->count();
        $student = Student::create([
            'id' => 'stu-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4)),
            'username' => $data['username'],
            'name' => $data['name'],
            'nim' => $data['nim'],
            'angkatan' => $data['angkatan'],
            'email' => $data['email'] ?? (strtolower($data['username']) . '@student.upi.edu'),
            'bio' => $data['bio'] ?? '',
            'interests' => $data['interests'] ?? [],
            'avatar_gradient' => self::GRADIENTS[$count % count(self::GRADIENTS)],
            'photo_url' => MediaStorage::persistIncomingMedia($data['photoUrl'] ?? null, 'students'),
            'password' => Hash::make(!empty($data['password']) ? $data['password'] : 'juara'),
        ]);

        return response()->json(['student' => $student->toFrontendArray()], 201);
    }

    public function updateStudentProfile(Request $request, string $id): JsonResponse
    {
        $student = Student::findOrFail($id);
        $patch = [];
        foreach (['name', 'angkatan', 'bio', 'interests', 'email'] as $field) {
            if ($request->has($field)) {
                $patch[$field] = $request->input($field);
            }
        }
        if ($request->exists('photoUrl')) {
            $patch['photo_url'] = MediaStorage::persistIncomingMedia($request->input('photoUrl'), 'students');
        }

        $student->update($patch);

        return response()->json(['student' => $student->fresh()->toFrontendArray()]);
    }

    public function storeLecturer(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:190'],
            'nip' => ['nullable', 'string', 'max:60'],
            'email' => ['nullable', 'string', 'max:190'],
            'expertise' => ['nullable', 'array'],
        ]);

        $lecturer = Lecturer::create([
            'id' => 'lec-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4)),
            'name' => $data['name'],
            'nip' => $data['nip'] ?? '',
            'email' => $data['email'] ?? '',
            'expertise' => $data['expertise'] ?? [],
        ]);

        return response()->json(['lecturer' => $lecturer->toFrontendArray()], 201);
    }

    public function destroyLecturer(string $id): JsonResponse
    {
        Lecturer::where('id', $id)->delete();

        return response()->json(['deleted' => true]);
    }
}
