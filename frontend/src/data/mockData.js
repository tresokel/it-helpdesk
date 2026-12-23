export const ROLES = {
  EMPLOYEE: 'Employee',
  IT_SUPPORT: 'ITSupport',
  ADMIN: 'Admin',
}

export const DEMO_USERS = [
  {
    id: 1,
    name: 'Budi Santoso',
    email: 'employee@treemas.co.id',
    password: 'password123',
    role: ROLES.EMPLOYEE,
    department: 'Finance',
  },
  {
    id: 2,
    name: 'Rina Wijaya',
    email: 'support@treemas.co.id',
    password: 'password123',
    role: ROLES.IT_SUPPORT,
    department: 'IT Operations',
  },
  {
    id: 3,
    name: 'Admin IT',
    email: 'admin@treemas.co.id',
    password: 'password123',
    role: ROLES.ADMIN,
    department: 'IT Operations',
  },
]

export const CATEGORIES = [
  'Hardware',
  'Software',
  'Jaringan / Wi-Fi',
  'Akun & Akses',
  'Printer',
  'Lainnya',
]

export const INITIAL_TICKETS = [
  {
    id: 101,
    ticketNumber: 'TKT-2026-001',
    title: 'Laptop tidak bisa terhubung ke Wi-Fi kantor',
    description: 'Sejak pagi laptop tidak bisa konek ke SSID Treemas-Office, muncul pesan No Internet.',
    category: 'Jaringan / Wi-Fi',
    priority: 'High',
    status: 'Open',
    createdBy: { id: 1, name: 'Budi Santoso', department: 'Finance' },
    assignedTo: null,
    createdAt: '2026-12-22T02:15:00Z',
    updatedAt: '2026-12-22T02:15:00Z',
    comments: [
      {
        id: 1,
        authorName: 'Budi Santoso',
        authorRole: ROLES.EMPLOYEE,
        message: 'Sudah coba restart laptop tapi masih sama.',
        createdAt: '2026-12-22T02:20:00Z',
      },
    ],
  },
  {
    id: 102,
    ticketNumber: 'TKT-2026-002',
    title: 'Permintaan instalasi Microsoft Excel',
    description: 'Butuh lisensi & instalasi Excel di PC baru divisi HR.',
    category: 'Software',
    priority: 'Medium',
    status: 'InProgress',
    createdBy: { id: 1, name: 'Budi Santoso', department: 'Finance' },
    assignedTo: { id: 2, name: 'Rina Wijaya' },
    createdAt: '2026-12-21T07:30:00Z',
    updatedAt: '2026-12-22T01:40:00Z',
    comments: [
      {
        id: 2,
        authorName: 'Rina Wijaya',
        authorRole: ROLES.IT_SUPPORT,
        message: 'Sedang disiapkan installer-nya, estimasi selesai siang ini.',
        createdAt: '2026-12-22T01:40:00Z',
      },
    ],
  },
  {
    id: 103,
    ticketNumber: 'TKT-2026-003',
    title: 'Reset password akun email kantor',
    description: 'Akun email terkunci setelah 3 kali salah input password.',
    category: 'Akun & Akses',
    priority: 'Urgent',
    status: 'Resolved',
    createdBy: { id: 1, name: 'Budi Santoso', department: 'Finance' },
    assignedTo: { id: 2, name: 'Rina Wijaya' },
    createdAt: '2026-12-20T03:00:00Z',
    updatedAt: '2026-12-20T04:10:00Z',
    comments: [
      {
        id: 3,
        authorName: 'Rina Wijaya',
        authorRole: ROLES.IT_SUPPORT,
        message: 'Password sementara sudah dikirim via telepon internal.',
        createdAt: '2026-12-20T04:10:00Z',
      },
    ],
  },
]