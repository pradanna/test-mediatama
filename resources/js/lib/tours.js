export const ADMIN_TOUR_STEPS = [
    {
        popover: {
            title: 'Selamat datang di Mediatama Video',
            description:
                'Panduan singkat untuk mengelola customer, video, permintaan akses, dan izin menonton.',
        },
    },
    {
        element: '[data-tour="stats"]',
        popover: {
            title: 'Ringkasan Statistik',
            description:
                'Pantau jumlah customer, total video, permintaan yang menunggu ditinjau, dan akses yang sedang aktif.',
        },
    },
    {
        element: '[data-tour="nav-customers"]',
        popover: {
            title: 'Kelola Customer',
            description:
                'Buat dan kelola akun customer di sini. Customer tidak dapat mendaftar sendiri.',
        },
    },
    {
        element: '[data-tour="nav-videos"]',
        popover: {
            title: 'Kelola Video',
            description:
                'Upload video MP4 atau WebM. Seluruh file disimpan secara privat dan terlindungi.',
        },
    },
    {
        element: '[data-tour="nav-requests"]',
        popover: {
            title: 'Permintaan Akses',
            description:
                'Setujui permintaan customer dengan menentukan waktu mulai dan selesai, atau tolak dengan catatan.',
        },
    },
    {
        element: '[data-tour="nav-accesses"]',
        popover: {
            title: 'Akses Video',
            description:
                'Pantau akses yang sedang berjalan, beri akses langsung ke customer, atau batalkan akses kapan saja.',
        },
    },
    {
        element: '[data-tour="nav-logs"]',
        popover: {
            title: 'Log Aktivitas',
            description:
                'Log Aktivitas: riwayat lengkap pengajuan, persetujuan, penolakan, pemberian, pembatalan, dan berakhirnya akses.',
        },
    },
    {
        element: '[data-tour="user-menu"]',
        popover: {
            title: 'Menu Profil & Panduan',
            description:
                'Lihat info profil Anda, buka ulang panduan ini lewat "Lihat panduan", atau klik Keluar.',
        },
    },
];

export const CUSTOMER_TOUR_STEPS = [
    {
        popover: {
            title: 'Selamat datang di Mediatama Video',
            description:
                'Ajukan akses terlebih dahulu lalu tonton video yang sudah disetujui oleh admin.',
        },
    },
    {
        element: '[data-tour="video-card"]',
        popover: {
            title: 'Daftar Video',
            description:
                'Daftar video yang tersedia untuk Anda akan tampil di katalog ini.',
        },
    },
    {
        element: '[data-tour="video-status"]',
        popover: {
            title: 'Status Akses',
            description:
                'Menampilkan status izin Anda: Belum ada akses, Menunggu, Terjadwal, Aktif, Ditolak, atau Kedaluwarsa.',
        },
    },
    {
        element: '[data-tour="video-action"]',
        popover: {
            title: 'Ajukan & Tonton Video',
            description:
                'Klik "Ajukan Akses" untuk meminta izin. Admin menentukan rentang waktu tonton, dan setelah habis Anda bisa klik "Ajukan Akses" kembali.',
        },
    },
    {
        element: '[data-tour="catalog-filter"]',
        popover: {
            title: 'Filter Katalog',
            description:
                'Saring video yang sudah bisa ditonton atau yang masih menunggu persetujuan.',
        },
    },
    {
        element: '[data-tour="nav-my-requests"]',
        popover: {
            title: 'Permintaan Saya',
            description:
                'Lihat riwayat seluruh pengajuan akses Anda beserta catatan dari admin.',
        },
    },
    {
        element: '[data-tour="nav-activity"]',
        popover: {
            title: 'Riwayat',
            description:
                'Semua pengajuan dan akses video Anda, termasuk kapan akses berakhir.',
        },
    },
    {
        element: '[data-tour="user-menu"]',
        popover: {
            title: 'Menu Profil & Panduan',
            description:
                'Lihat info profil Anda, buka ulang panduan ini lewat "Lihat panduan", atau klik Keluar.',
        },
    },
];
