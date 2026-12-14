<?php

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\AchievementPilkomMember;
use App\Models\Competition;
use App\Models\Delegation;
use App\Models\Lecturer;
use App\Models\SksRecognition;
use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class SimprestasiSeeder extends Seeder
{
    public static function buildEventPhotoSvgDataUrl(string $title, string $subtitle, string $accentHex = '#2DD4BF'): string
    {
        $esc = fn (string $s): string => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">'
            . '<defs>'
            . '<linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">'
            . '<stop offset="0%" stop-color="#072B82"/>'
            . '<stop offset="55%" stop-color="#0B46C6"/>'
            . '<stop offset="100%" stop-color="#0F172A"/>'
            . '</linearGradient>'
            . '</defs>'
            . '<rect width="800" height="450" fill="url(#pbg)"/>'
            . '<circle cx="680" cy="90" r="140" fill="' . $accentHex . '" opacity="0.14"/>'
            . '<circle cx="120" cy="390" r="110" fill="#BE123C" opacity="0.22"/>'
            . '<rect x="60" y="70" width="680" height="310" rx="20" fill="#FFFFFF" opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.2"/>'
            . '<text x="400" y="160" text-anchor="middle" fill="' . $accentHex . '" font-family="sans-serif" font-size="15" font-weight="700" letter-spacing="2">DOKUMENTASI CSE CHAMPIONS • PILKOM UPI</text>'
            . '<text x="400" y="220" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="26" font-weight="800">' . $esc($title) . '</text>'
            . '<text x="400" y="262" text-anchor="middle" fill="#CBD5E1" font-family="sans-serif" font-size="17">' . $esc($subtitle) . '</text>'
            . '<rect x="305" y="302" width="190" height="36" rx="18" fill="' . $accentHex . '" opacity="0.22"/>'
            . '<text x="400" y="325" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="13" font-weight="700">Dokumentasi Penyerahan</text>'
            . '</svg>';

        return 'data:image/svg+xml;utf8,' . rawurlencode($svg);
    }

    public static function defaultStudents(): array
    {
        return [
            [
                'id' => 'stu-1',
                'username' => 'tuska',
                'name' => 'Tuska Pratama',
                'nim' => '2500201',
                'angkatan' => '2025',
                'email' => 'tuskapratama@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 dengan ketertarikan pada Bahasa Inggris dan komunikasi ilmiah.',
                'interests' => ['Bahasa Inggris'],
                'avatar_gradient' => 'from-[#0B46C6] to-[#38BDF8]',
                'photo_url' => '/students/tuska.png',
            ],
            [
                'id' => 'stu-2',
                'username' => 'amelia',
                'name' => 'Amelia Ananda Tirta Putri',
                'nim' => '2502301',
                'angkatan' => '2025',
                'email' => 'ameliaanandatirtaputri@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 yang aktif berkarya di bidang Short Movie, Karya Tulis Ilmiah (KTI), dan Content Creation.',
                'interests' => ['Short Movie', 'Karya Tulis Ilmiah', 'Content Creation'],
                'avatar_gradient' => 'from-[#BE123C] to-[#FB7185]',
                'photo_url' => '/students/amelia.png',
            ],
            [
                'id' => 'stu-3',
                'username' => 'zaldi',
                'name' => 'Muhamad Zaldi Nugraha',
                'nim' => '2501121',
                'angkatan' => '2025',
                'email' => 'muhamadzaldinugraha@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 yang mendalami Web Development, Game Development, dan Data Mining.',
                'interests' => ['Web Development', 'Game Development', 'Data Mining'],
                'avatar_gradient' => 'from-[#072B82] to-[#2DD4BF]',
                'photo_url' => '/students/zaldi.png',
            ],
            [
                'id' => 'stu-4',
                'username' => 'anas',
                'name' => 'Anas Abdillah',
                'nim' => '2504209',
                'angkatan' => '2025',
                'email' => 'anasabdillah@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 dengan minat kreatif di bidang Short Movie dan Photography.',
                'interests' => ['Short Movie', 'Photography'],
                'avatar_gradient' => 'from-teal-600 to-cyan-400',
                'photo_url' => '/students/anas.png',
            ],
            [
                'id' => 'stu-5',
                'username' => 'rafli',
                'name' => 'Rafli Abadissalam',
                'nim' => '2511074',
                'angkatan' => '2025',
                'email' => 'rafliabadissalam@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 yang berfokus pada UI/UX Design, Infografis, dan Bisnis Digital.',
                'interests' => ['UI/UX Design', 'Infografis', 'Bisnis Digital'],
                'avatar_gradient' => 'from-indigo-700 to-blue-400',
                'photo_url' => '/students/rafli.png',
            ],
            [
                'id' => 'stu-6',
                'username' => 'fatihah',
                'name' => 'Fatihah Az-zahra Elfahmy',
                'nim' => '2504809',
                'angkatan' => '2025',
                'email' => 'fatihahazzahraelfahmy@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 yang menekuni Content Creation dan App Development.',
                'interests' => ['Content Creation', 'App Development'],
                'avatar_gradient' => 'from-violet-700 to-sky-400',
                'photo_url' => '/students/fatihah.png',
            ],
            [
                'id' => 'stu-7',
                'username' => 'suhaa',
                'name' => 'Suhaa Athifa Khairiyah',
                'nim' => '2509509',
                'angkatan' => '2025',
                'email' => 'suhaaathifakhairiyah@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 yang berfokus pada karya visual Desain Poster dan Ilustrasi.',
                'interests' => ['Desain Poster', 'Ilustrasi'],
                'avatar_gradient' => 'from-amber-600 to-orange-400',
                'photo_url' => '/students/suhaa.png',
            ],
            [
                'id' => 'stu-8',
                'username' => 'azmi',
                'name' => 'Azmi Triani Putri',
                'nim' => '2509993',
                'angkatan' => '2025',
                'email' => 'azmitrianiputri@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2025 yang mendalami perancangan antarmuka UI/UX Design dan Web Development.',
                'interests' => ['UI/UX Design', 'Web Development'],
                'avatar_gradient' => 'from-emerald-700 to-teal-400',
                'photo_url' => '/students/azmi.png',
            ],
            [
                'id' => 'stu-9',
                'username' => 'akbar',
                'name' => 'Muhammad Akbar Imron',
                'nim' => '2400889',
                'angkatan' => '2024',
                'email' => 'muhammadakbarimron@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2024 yang berfokus pada rekayasa Web Development dan Game Development.',
                'interests' => ['Web Development', 'Game Development'],
                'avatar_gradient' => 'from-[#0B46C6] to-[#2DD4BF]',
                'photo_url' => '/students/akbar.png',
            ],
            [
                'id' => 'stu-10',
                'username' => 'khairatul',
                'name' => 'Khairatul Husna T.',
                'nim' => '2404040',
                'angkatan' => '2024',
                'email' => 'khairatulhusnat@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2024 yang aktif berkarya dan berinovasi di bidang UI/UX Design serta Web Development.',
                'interests' => ['UI/UX Design', 'Web Development'],
                'avatar_gradient' => 'from-[#0B46C6] to-[#38BDF8]',
                'photo_url' => '/students/khairatul.png',
            ],
            [
                'id' => 'stu-11',
                'username' => 'raditya',
                'name' => 'M. Raditya Santosa',
                'nim' => '2404770',
                'angkatan' => '2024',
                'email' => 'mradityasantosa@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2024 yang berfokus pada pengembangan Internet of Things (IoT) dan Microteaching.',
                'interests' => ['IoT', 'Microteaching'],
                'avatar_gradient' => 'from-[#BE123C] to-[#FB7185]',
                'photo_url' => '/students/raditya.png',
            ],
            [
                'id' => 'stu-12',
                'username' => 'ariel',
                'name' => 'Ariel Hidayatul Faqih',
                'nim' => '2404220',
                'angkatan' => '2024',
                'email' => 'arielhidayatulfaqih@student.upi.edu',
                'bio' => 'Mahasiswa Pendidikan Ilmu Komputer UPI angkatan 2024 dengan minat pada pengembangan Game Development dan Animasi digital.',
                'interests' => ['Game Development', 'Animasi'],
                'avatar_gradient' => 'from-[#072B82] to-[#2DD4BF]',
                'photo_url' => '/students/ariel.png',
            ],
        ];
    }

    public static function syncDefaultStudents(): void
    {
        $passwordHash = Hash::make('juara');
        foreach (self::defaultStudents() as $stu) {
            Student::updateOrCreate(
                ['id' => $stu['id']],
                array_merge($stu, ['password' => $passwordHash])
            );
        }
    }

    /**
     * Truncates and reseeds all application tables to the canonical default PILKOM dataset.
     */
    public static function resetToDefaults(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        SksRecognition::query()->truncate();
        DB::table('achievement_external_members')->truncate();
        AchievementPilkomMember::query()->truncate();
        Achievement::query()->truncate();
        DB::table('delegation_external_members')->truncate();
        DB::table('delegation_pilkom_members')->truncate();
        Delegation::query()->truncate();
        Competition::query()->truncate();
        Lecturer::query()->truncate();
        Student::query()->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        self::syncDefaultStudents();

        $lecturers = [
            ['id' => 'lec-1', 'name' => 'Prof. Dr. MUNIR, M.IT.', 'nip' => '196603252001121001', 'email' => 'munir@upi.edu', 'expertise' => ['Multimedia Pendidikan', 'Teknologi Informasi Pendidikan', 'LMS']],
            ['id' => 'lec-2', 'name' => 'Prof. Lala Septem Riza, M.T., Ph.D.', 'nip' => '197809122005011002', 'email' => 'lala.s.riza@upi.edu', 'expertise' => ['Artificial Intelligence', 'Data Mining', 'Machine Learning']],
            ['id' => 'lec-3', 'name' => 'Drs. H. Eka Fitrajaya Rahman, M.T.', 'nip' => '196508141992031003', 'email' => 'ekafitrajaya@upi.edu', 'expertise' => ['Rekayasa Perangkat Lunak', 'Sistem Informasi']],
            ['id' => 'lec-4', 'name' => 'Dr. H. Enjang Ali Nurdin, M.Kom.', 'nip' => '197405192001121001', 'email' => 'enjang@upi.edu', 'expertise' => ['Sistem Basis Data', 'Algoritma & Pemrograman']],
            ['id' => 'lec-5', 'name' => 'Dr. Wahyudin, M.T.', 'nip' => '197610042003121001', 'email' => 'wahyudin@upi.edu', 'expertise' => ['Jaringan Komputer', 'Keamanan Siber', 'IoT']],
            ['id' => 'lec-6', 'name' => 'Jajang Kusnendar, M.T.', 'nip' => '197506112006041002', 'email' => 'jkusnendar@upi.edu', 'expertise' => ['Pengembangan Web', 'Sistem Multimedia']],
            ['id' => 'lec-7', 'name' => 'Harsa Wara Prabawa, M.Pd.', 'nip' => '198204152008121002', 'email' => 'harsa@upi.edu', 'expertise' => ['Komputasi Pendidikan', 'Media Pembelajaran']],
            ['id' => 'lec-8', 'name' => 'Enjun Junaeti, M.Si.', 'nip' => '197703092005012001', 'email' => 'enjun@upi.edu', 'expertise' => ['Matematika Komputasi', 'Statistika & Data']],
            ['id' => 'lec-9', 'name' => 'Dr. Eki Nugraha, M.Kom.', 'nip' => '198407212010121004', 'email' => 'ekinugraha@upi.edu', 'expertise' => ['E-Learning', 'Computational Thinking']],
            ['id' => 'lec-10', 'name' => 'Erna Priantari, M.T.', 'nip' => '198602182012122001', 'email' => 'ernapriantari@upi.edu', 'expertise' => ['Data Analytics', 'Software Engineering']],
            ['id' => 'lec-11', 'name' => 'Andini Setya Ariant, S.Ds., M.Ds.', 'nip' => '199105142019032018', 'email' => 'andini.ariant@upi.edu', 'expertise' => ['UI/UX Design', 'Desain Interaksi', 'Visual Communication']],
            ['id' => 'lec-12', 'name' => "Nusuki Syari'ati Fathimah, S.Pd., M.Pd.", 'nip' => '199208292020122011', 'email' => 'nusuki@upi.edu', 'expertise' => ['Pedagogi Informatika', 'Inovasi Pembelajaran']],
            ['id' => 'lec-13', 'name' => 'Yogi Prasetyo, M.Kom.', 'nip' => '199011032019031009', 'email' => 'yogiprasetyo@upi.edu', 'expertise' => ['Mobile & Web Development', 'Human-Computer Interaction']],
            ['id' => 'lec-14', 'name' => 'Latifahny Aridia Alfitri, S.Pd., M.Cs.', 'nip' => '199401172022032010', 'email' => 'latifahny@upi.edu', 'expertise' => ['Computer Vision', 'Kecerdasan Buatan']],
            ['id' => 'lec-15', 'name' => 'Yuli Sopianti, S.Pd., M.Kom.', 'nip' => '199307092022032008', 'email' => 'yulisopianti@upi.edu', 'expertise' => ['Sistem Informasi', 'Enterprise Architecture']],
        ];

        foreach ($lecturers as $lec) {
            Lecturer::create($lec);
        }

        $competitions = [
            [
                'id' => 'comp-1',
                'title' => 'Tech League — GDGoC IPB University',
                'organizer' => 'GDGoC IPB University',
                'category' => 'UI/UX & Produk Digital',
                'branches' => ['UI/UX Competition', 'Business Plan', 'Software Development'],
                'level' => 'Nasional',
                'deadline' => '',
                'deadline_label' => 'Cek Slide / Bio @gdgoc.ipb',
                'event_date' => '',
                'guide_url' => 'https://gdgocipb.com',
                'poster_url' => '/posters/tech-league.png',
                'description' => 'Kompetisi kolaborasi manusia dan AI dari Google Developer Group on Campus IPB University.',
                'is_open' => true,
            ],
            [
                'id' => 'comp-2',
                'title' => 'IDN IT FEST 2026 — Young Innovators, Global Explorers',
                'organizer' => 'IDN Boarding School',
                'category' => 'UI/UX & Produk Digital',
                'branches' => ['Web Dev', 'UI/UX Design', 'Networking', 'Speech Contest', 'Sumo Robot', 'Scratch Game Dev', 'Story Telling'],
                'level' => 'Internasional',
                'deadline' => '2026-12-25',
                'event_date' => '2027-01-16',
                'guide_url' => 'https://itfest.idn.sch.id/',
                'poster_url' => '/posters/idn-it-fest.png',
                'description' => 'Festival dan kompetisi IT internasional dengan 7 cabang lomba teknologi.',
                'is_open' => true,
            ],
            [
                'id' => 'comp-3',
                'title' => 'ITC-TI 27 Competition',
                'organizer' => 'Teknik Informatika IIB Darmajaya',
                'category' => 'Keamanan Siber & Jaringan',
                'branches' => ['Cyber Security', 'Incident Response', 'UI/UX Design', 'Web Development', 'Computer Network'],
                'level' => 'Nasional',
                'level_label' => 'Provinsi & Nasional',
                'deadline' => '',
                'deadline_label' => 'Lihat Panduan / @ITC_TI_DARMAJAYA',
                'event_date' => '',
                'guide_url' => 'https://www.instagram.com/p/Dgv-iDDq6Gh/',
                'poster_url' => '/posters/itc-ti-27.png',
                'description' => 'Kompetisi bidang teknologi informasi tingkat Provinsi dan Nasional.',
                'is_open' => true,
            ],
            [
                'id' => 'comp-4',
                'title' => 'DINACOM 12.0 — 12 Hours Hackathon',
                'organizer' => 'DNCC UDINUS',
                'category' => 'Pemrograman & AI',
                'branches' => ['Software Development', '12 Hours Hackathon'],
                'level' => 'Nasional',
                'level_label' => 'Nasional (SMA & Mahasiswa)',
                'deadline' => '2026-12-27',
                'deadline_label' => '27 Des 2026 (Batch 1) / 17 Jan 2027 (Batch 2)',
                'event_date' => '2027-01-31',
                'guide_url' => 'https://dinacom.dnccudinus.org',
                'poster_url' => '/posters/dinacom-12.png',
                'description' => 'Dinus Application Competition cabang Software Development 12 Hours Hackathon.',
                'is_open' => true,
            ],
            [
                'id' => 'comp-5',
                'title' => 'IARC XII 2027 — Industrial Automation & Robotic',
                'organizer' => 'Teknik Elektro Otomasi, Vokasi ITS',
                'category' => 'Pemrograman & AI',
                'branches' => ['Automation Challenge', 'Vortex (Study Case)', 'Vortex (Gagasan)', 'Energy Treasure', 'Smart Robotics', 'PLC', 'Mikrokontroler'],
                'level' => 'Nasional',
                'level_label' => 'Umum / Nasional',
                'deadline' => '2026-12-13',
                'deadline_label' => '13 Des 2026 (Batch 3)',
                'event_date' => '2027-01-09',
                'guide_url' => 'https://iarc.great-site.net/',
                'poster_url' => '/posters/iarc-xii.png',
                'description' => 'Industrial Automation and Robotic Competition XII ITS Surabaya.',
                'is_open' => false,
            ],
            [
                'id' => 'comp-6',
                'title' => 'Build Your Robot in a Day — Workshop & Mini Competition',
                'organizer' => 'UKM Robotika ITS',
                'category' => 'Non-Akademik',
                'branches' => ['Line Follower ESP32', 'Mini Competition'],
                'level' => 'Regional',
                'level_label' => 'SMA / SMK / Sederajat',
                'deadline' => '2026-12-10',
                'event_date' => '2026-12-12',
                'guide_url' => 'https://www.instagram.com/p/DgTsXA2vxt-/',
                'poster_url' => '/posters/build-your-robot.png',
                'description' => 'Workshop perakitan & pemrograman robot Line Follower ESP32 plus mini competition.',
                'is_open' => false,
            ],
        ];

        foreach ($competitions as $comp) {
            Competition::create($comp);
        }

        $ach = Achievement::create([
            'id' => 'ach-1',
            'competition_title' => 'National Young Scientist Innovation 2026 (NYSI)',
            'branch' => 'Cabang Bahasa Inggris',
            'organizer' => 'Pusat Olimpiade Sains Indonesia (POSI)',
            'category' => 'Olimpiade & Kebahasaan',
            'level' => 'Nasional',
            'rank' => 'Medali Emas',
            'year' => 2026,
            'achieved_at' => '2026-09-08',
            'participation_type' => 'Individu',
            'submitter_student_id' => 'stu-1',
            'advisor_type' => 'pilkom',
            'advisor_lecturer_id' => 'lec-14',
            'advisor_name' => 'Latifahny Aridia Alfitri, S.Pd., M.Cs.',
            'advisor_institution' => 'Pendidikan Ilmu Komputer UPI',
            'certificate_file' => 'sertifikat-nysi-2026-tuska.pdf',
            'certificate_preview' => '/sertifikat-default.jpg',
            'charter_file' => 'piagam-medali-emas-nysi-2026.pdf',
            'photo_file' => 'tuska.png',
            'photo_preview' => self::buildEventPhotoSvgDataUrl(
                'Medali Emas NYSI 2026',
                'Tuska Pratama • Cabang Bahasa Inggris (POSI)',
                '#2DD4BF'
            ),
            'summary' => 'Meraih Medali Emas pada kompetisi National Young Scientist Innovation 2026 (NYSI) cabang Bahasa Inggris jenjang mahasiswa yang diselenggarakan oleh Pusat Olimpiade Sains Indonesia (POSI).',
            'status' => 'Terverifikasi',
            'verified_by' => 'Latifahny Aridia Alfitri, S.Pd., M.Cs.',
            'created_at' => '2026-09-09 09:00:00',
            'updated_at' => '2026-09-09 09:00:00',
        ]);

        AchievementPilkomMember::create([
            'achievement_id' => $ach->id,
            'student_id' => 'stu-1',
            'role_in_team' => 'Ketua',
            'confirmation_status' => 'Dikonfirmasi',
            'confirmed_at' => '2026-09-09T09:00:00Z',
        ]);
    }

    public function run(): void
    {
        self::resetToDefaults();
    }
}
