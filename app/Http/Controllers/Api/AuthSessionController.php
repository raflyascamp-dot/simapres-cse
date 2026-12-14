<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lecturer;
use App\Models\Student;
use App\Support\MediaStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthSessionController extends Controller
{
    private const GRADIENTS = [
        'from-[#0B46C6] to-[#38BDF8]',
        'from-[#072B82] to-[#2DD4BF]',
        'from-[#BE123C] to-[#FB7185]',
        'from-indigo-700 to-cyan-400',
        'from-teal-600 to-sky-500',
    ];

    public function updateDemoSession(Request $request): JsonResponse
    {
        if ($request->filled('role')) {
            $request->session()->put('simprestasi_role', $request->string('role')->toString());
        }
        if ($request->filled('studentId')) {
            $request->session()->put('simprestasi_student_id', $request->string('studentId')->toString());
        }
        if ($request->filled('lecturerId')) {
            $request->session()->put('simprestasi_lecturer_id', $request->string('lecturerId')->toString());
        }

        return response()->json([
            'session' => BootstrapController::buildSessionPayload($request),
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'targetRole' => ['required', 'in:mahasiswa,dosen,admin'],
            'identifier' => ['nullable', 'string'],
            'password' => ['nullable', 'string'],
        ]);

        $cleanId = strtolower(trim((string) ($data['identifier'] ?? '')));
        $password = (string) ($data['password'] ?? '');
        $targetRole = $data['targetRole'];

        if ($targetRole === 'mahasiswa') {
            $student = Student::query()
                ->whereRaw('LOWER(username) = ?', [$cleanId])
                ->orWhereRaw('LOWER(nim) = ?', [$cleanId])
                ->orWhereRaw('LOWER(email) = ?', [$cleanId])
                ->first();

            if (!$student || !Hash::check($password, $student->password)) {
                return response()->json([
                    'message' => 'Username/NIM atau kata sandi mahasiswa tidak cocok.',
                ], 422);
            }

            $request->session()->put([
                'simprestasi_role' => 'mahasiswa',
                'simprestasi_student_id' => $student->id,
            ]);

            return response()->json([
                'session' => BootstrapController::buildSessionPayload($request),
                'student' => $student->toFrontendArray(),
            ]);
        }

        if ($targetRole === 'dosen') {
            $lecturer = Lecturer::query()
                ->whereRaw('LOWER(email) = ?', [$cleanId])
                ->orWhereRaw('LOWER(nip) = ?', [$cleanId])
                ->orWhereRaw('LOWER(name) LIKE ?', ['%' . $cleanId . '%'])
                ->first();

            $selectedId = $lecturer?->id ?? Lecturer::query()->value('id') ?? 'lec-13';
            $request->session()->put([
                'simprestasi_role' => 'dosen',
                'simprestasi_lecturer_id' => $selectedId,
            ]);

            return response()->json([
                'session' => BootstrapController::buildSessionPayload($request),
                'lecturer' => $lecturer?->toFrontendArray(),
            ]);
        }

        $request->session()->put('simprestasi_role', 'admin');

        return response()->json([
            'session' => BootstrapController::buildSessionPayload($request),
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:180'],
            'nim' => ['required', 'string', 'max:40'],
            'angkatan' => ['required', 'string', 'max:16'],
            'email' => ['required', 'email', 'max:190'],
            'bio' => ['nullable', 'string'],
            'interests' => ['nullable', 'array'],
            'photoUrl' => ['nullable', 'string'],
            'password' => ['nullable', 'string'],
        ]);

        $duplicate = Student::query()
            ->whereRaw('LOWER(username) = ?', [strtolower($data['username'])])
            ->orWhere('nim', $data['nim'])
            ->orWhereRaw('LOWER(email) = ?', [strtolower($data['email'])])
            ->exists();

        if ($duplicate) {
            return response()->json([
                'message' => 'Username, NIM, atau email UPI tersebut sudah memiliki akun PILKOM.',
            ], 422);
        }

        $count = Student::query()->count();
        $student = Student::create([
            'id' => 'stu-' . now()->getTimestampMs() . '-' . Str::lower(Str::random(4)),
            'username' => $data['username'],
            'name' => $data['name'],
            'nim' => $data['nim'],
            'angkatan' => $data['angkatan'],
            'email' => $data['email'],
            'bio' => $data['bio'] ?? 'Mahasiswa Pendidikan Ilmu Komputer UPI.',
            'interests' => $data['interests'] ?? ['Pengembangan Web'],
            'avatar_gradient' => self::GRADIENTS[$count % count(self::GRADIENTS)],
            'photo_url' => MediaStorage::persistIncomingMedia($data['photoUrl'] ?? null, 'students'),
            'password' => Hash::make(!empty($data['password']) ? $data['password'] : 'juara'),
        ]);

        $request->session()->put([
            'simprestasi_role' => 'mahasiswa',
            'simprestasi_student_id' => $student->id,
        ]);

        return response()->json([
            'student' => $student->toFrontendArray(),
            'session' => BootstrapController::buildSessionPayload($request),
        ], 201);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->session()->put('simprestasi_role', 'guest');

        return response()->json([
            'session' => BootstrapController::buildSessionPayload($request),
        ]);
    }
}
