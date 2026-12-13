import {
  ChangeEvent,
  ClipboardEvent,
  DragEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

type Role = "student" | "lecturer" | "admin";
type AuthSession = { role: Role; userId?: string };
type Page =
  | "dashboard"
  | "courses"
  | "assignments"
  | "submissions"
  | "grades"
  | "reports"
  | "help"
  | "notifications"
  | "profile"
  | "users"
  | "adminCourses"
  | "announcements"
  | "monitoring";
type AuthScreen = "login" | "register" | "forgot" | "forgotSent" | "reset" | "resetSuccess";
type Course = {
  id: string;
  name: string;
  code: string;
  semester: number;
  year: string;
  period: "Ganjil" | "Genap";
  lecturer: string;
  lecturerId?: string;
  students: number;
  color: string;
  credits?: number;
  program?: string;
  archived?: boolean;
  studentIds?: string[];
};
type ManagedRole = Exclude<Role, "admin">;
type UserAccount = {
  id: string;
  name: string;
  identity: string;
  email: string;
  role: ManagedRole;
  active: boolean;
  password: string;
  updatedAt: string;
};
type Announcement = {
  id: string;
  title: string;
  body: string;
  target: ManagedRole | "all";
  publishedAt: string;
};
type Assignment = {
  id: string;
  courseId: string;
  title: string;
  description: string;
  assigned: string;
  due: string;
  rules: string;
  attachment?: string;
};
type Submission = {
  id: string;
  assignmentId: string;
  student: string;
  nim: string;
  submittedAt: string;
  file: string;
  note: string;
  grade?: number;
  feedback?: string;
};
type ProfileData = {
  name: string;
  initials: string;
  phone: string;
  personalEmail: string;
  bio: string;
  photo?: string;
  address: string;
  expertise: string;
  consultation: string;
  office: string;
};

const initialCourses: Course[] = [
  {
    id: "c1",
    name: "Interaksi Manusia dan Komputer",
    code: "IF2314",
    semester: 3,
    year: "2026/2027",
    period: "Ganjil",
    lecturer: "Dr. Rina Kusuma, M.Kom.",
    lecturerId: "u4",
    students: 42,
    color: "#2563EB",
  },
  {
    id: "c2",
    name: "Basis Data Lanjut",
    code: "IF2312",
    semester: 3,
    year: "2026/2027",
    period: "Ganjil",
    lecturer: "Dr. Rina Kusuma, M.Kom.",
    lecturerId: "u4",
    students: 38,
    color: "#7C3AED",
  },
  {
    id: "c3",
    name: "Rekayasa Perangkat Lunak",
    code: "IF2316",
    semester: 3,
    year: "2026/2027",
    period: "Ganjil",
    lecturer: "Budi Santoso, M.T.",
    lecturerId: "u5",
    students: 40,
    color: "#0891B2",
  },
  {
    id: "c4",
    name: "Pemrograman Berorientasi Objek",
    code: "IF2208",
    semester: 2,
    year: "2025/2026",
    period: "Genap",
    lecturer: "Dr. Rina Kusuma, M.Kom.",
    lecturerId: "u4",
    students: 36,
    color: "#EA580C",
  },
  {
    id: "c5",
    name: "Algoritma dan Struktur Data",
    code: "IF1204",
    semester: 1,
    year: "2025/2026",
    period: "Ganjil",
    lecturer: "Dewi Lestari, M.Kom.",
    lecturerId: "u6",
    students: 44,
    color: "#16A34A",
  },
];

const initialAssignments: Assignment[] = [
  {
    id: "a1",
    courseId: "c1",
    title: "Evaluasi Heuristik Aplikasi",
    description:
      "Lakukan evaluasi heuristik pada satu aplikasi layanan publik. Dokumentasikan minimal lima temuan beserta rekomendasi perbaikannya.",
    assigned: "2026-10-03",
    due: "2026-10-18T23:59",
    rules: "PDF, maksimal 10 MB, dikerjakan berkelompok.",
    attachment: "Panduan_Evaluasi.pdf",
  },
  {
    id: "a2",
    courseId: "c2",
    title: "Normalisasi Basis Data",
    description: "Normalisasikan studi kasus perpustakaan hingga bentuk 3NF dan sertakan ERD.",
    assigned: "2026-10-05",
    due: "2026-10-21T23:59",
    rules: "PDF atau ZIP, maksimal 15 MB.",
  },
  {
    id: "a3",
    courseId: "c3",
    title: "Dokumen Kebutuhan Sistem",
    description:
      "Susun dokumen kebutuhan fungsional dan nonfungsional berdasarkan studi kasus tim.",
    assigned: "2026-09-20",
    due: "2026-10-12T23:59",
    rules: "PDF, gunakan template yang tersedia.",
    attachment: "Template_SRS.docx",
  },
];

const initialSubmissions: Submission[] = [
  {
    id: "s1",
    assignmentId: "a3",
    student: "Nadia Putri",
    nim: "2310110042",
    submittedAt: "2026-10-11T19:34",
    file: "Nadia_SRS.pdf",
    note: "Dokumen sudah dilengkapi dengan use case.",
    grade: 88,
    feedback: "Struktur dokumen baik. Perjelas acceptance criteria pada revisi berikutnya.",
  },
  {
    id: "s2",
    assignmentId: "a1",
    student: "Ahmad Fauzan",
    nim: "2310110019",
    submittedAt: "2026-10-15T13:20",
    file: "Ahmad_Evaluasi.pdf",
    note: "Mohon diperiksa, Bu.",
  },
  {
    id: "s3",
    assignmentId: "a2",
    student: "Siti Aulia",
    nim: "2310110031",
    submittedAt: "2026-10-16T09:12",
    file: "Siti_Normalisasi.zip",
    note: "ERD disertakan di dalam ZIP.",
  },
];

const initialProfiles: Record<Role, ProfileData> = {
  student: {
    name: "Nadia Putri",
    initials: "NP",
    phone: "0812 3456 7890",
    personalEmail: "nadia.putri@email.com",
    bio: "Mahasiswa Teknik Informatika yang tertarik pada desain interaksi dan pengembangan web.",
    address: "Bandung, Jawa Barat",
    expertise: "",
    consultation: "",
    office: "",
  },
  lecturer: {
    name: "Dr. Rina Kusuma, M.Kom.",
    initials: "RK",
    phone: "0813 9876 5421",
    personalEmail: "rina.kusuma@email.com",
    bio: "Dosen dan peneliti di bidang interaksi manusia dan komputer serta pengalaman pengguna.",
    address: "",
    expertise: "Interaksi Manusia dan Komputer, User Experience, Sistem Informasi",
    consultation: "Selasa dan Kamis, 13.00–15.00",
    office: "Gedung Informatika, Ruang B-312",
  },
  admin: {
    name: "Alya Pratama",
    initials: "AP",
    phone: "0812 9000 2026",
    personalEmail: "alya.pratama@email.com",
    bio: "Administrator akademik KelasHub.",
    address: "Bandung, Jawa Barat",
    expertise: "",
    consultation: "",
    office: "",
  },
};

const initialUsers: UserAccount[] = [
  {
    id: "u1",
    name: "Nadia Putri",
    identity: "2310110042",
    email: "nadia.putri@mahasiswa.ac.id",
    role: "student",
    active: true,
    password: "demo123",
    updatedAt: "2026-10-17T08:15:00",
  },
  {
    id: "u2",
    name: "Ahmad Fauzan",
    identity: "2310110019",
    email: "ahmad.fauzan@mahasiswa.ac.id",
    role: "student",
    active: true,
    password: "demo123",
    updatedAt: "2026-10-16T14:20:00",
  },
  {
    id: "u3",
    name: "Siti Aulia",
    identity: "2310110031",
    email: "siti.aulia@mahasiswa.ac.id",
    role: "student",
    active: false,
    password: "demo123",
    updatedAt: "2026-10-16T09:10:00",
  },
  {
    id: "u4",
    name: "Dr. Rina Kusuma, M.Kom.",
    identity: "0412078502",
    email: "rina.kusuma@universitas.ac.id",
    role: "lecturer",
    active: true,
    password: "demo123",
    updatedAt: "2026-10-15T15:40:00",
  },
  {
    id: "u5",
    name: "Budi Santoso, M.T.",
    identity: "0415088201",
    email: "budi.santoso@universitas.ac.id",
    role: "lecturer",
    active: true,
    password: "demo123",
    updatedAt: "2026-10-14T11:30:00",
  },
  {
    id: "u6",
    name: "Dewi Lestari, M.Kom.",
    identity: "0421098703",
    email: "dewi.lestari@universitas.ac.id",
    role: "lecturer",
    active: true,
    password: "demo123",
    updatedAt: "2026-10-13T10:00:00",
  },
];

function hydrateCourseLecturerIds(courses: Course[], users: UserAccount[]) {
  return courses.map((course) => {
    if (course.lecturerId) return course;
    const lecturer = users.find(
      (user) => user.role === "lecturer" && user.name === course.lecturer,
    );
    return lecturer ? { ...course, lecturerId: lecturer.id } : course;
  });
}

const initialAnnouncements: Announcement[] = [
  {
    id: "announcement-welcome-2026",
    title: "Pemutakhiran layanan akademik",
    body: "Pastikan informasi profil dan kontak Anda sudah sesuai untuk periode Ganjil 2026/2027.",
    target: "all",
    publishedAt: "2026-10-17T07:30:00",
  },
];

type NotificationData = {
  id: string;
  title: string;
  body: string;
  date: string;
  createdAt: string;
  icon: string;
  target: Page;
  assignmentId?: string;
  submissionId?: string;
  arrivesDuringSession?: boolean;
};

const notificationsByRole: Record<Role, NotificationData[]> = {
  student: [
    {
      id: "student-new-task-a1-live-v1",
      title: "Tugas baru telah ditambahkan",
      body: "Tugas Evaluasi Heuristik Aplikasi tersedia di mata kuliah Interaksi Manusia dan Komputer.",
      date: "Baru saja",
      createdAt: "2026-10-17T09:30:00",
      icon: "clipboard",
      target: "assignments",
      assignmentId: "a1",
      arrivesDuringSession: true,
    },
    {
      id: "student-deadline-a1-v2",
      title: "Tenggat tugas semakin dekat",
      body: "Tugas Evaluasi Heuristik Aplikasi harus dikumpulkan paling lambat 18 Oktober 2026 pukul 23.59.",
      date: "Hari ini · 09.00",
      createdAt: "2026-10-17T09:00:00",
      icon: "calendar",
      target: "assignments",
      assignmentId: "a1",
    },
    {
      id: "student-grade-a3-v1",
      title: "Nilai tugas telah diterbitkan",
      body: "Nilai dan umpan balik untuk tugas Dokumen Kebutuhan Sistem sudah dapat dilihat.",
      date: "Kemarin · 16.40",
      createdAt: "2026-10-16T16:40:00",
      icon: "award",
      target: "submissions",
      submissionId: "s1",
    },
  ],
  lecturer: [
    {
      id: "lecturer-resubmission-s2-live-v1",
      title: "Mahasiswa mengirim ulang tugas",
      body: "Ahmad Fauzan memperbarui file pengumpulan Evaluasi Heuristik Aplikasi.",
      date: "Baru saja",
      createdAt: "2026-10-17T09:35:00",
      icon: "upload",
      target: "submissions",
      submissionId: "s2",
      arrivesDuringSession: true,
    },
    {
      id: "lecturer-submission-s2-v2",
      title: "Pengumpulan baru perlu diperiksa",
      body: "Ahmad Fauzan telah mengumpulkan tugas Evaluasi Heuristik Aplikasi dan menunggu penilaian.",
      date: "15 Oktober 2026 · 13.20",
      createdAt: "2026-10-15T13:20:00",
      icon: "clipboard",
      target: "submissions",
      submissionId: "s2",
    },
    {
      id: "lecturer-deadline-a2-v1",
      title: "Tenggat tugas segera berakhir",
      body: "Tugas Normalisasi Basis Data akan mencapai tenggat dalam beberapa hari.",
      date: "Hari ini · 08.15",
      createdAt: "2026-10-15T08:15:00",
      icon: "calendar",
      target: "assignments",
      assignmentId: "a2",
    },
  ],
  admin: [],
};

const menuByRole: Record<Role, { id: Page; label: string; icon: string }[]> = {
  student: [
    { id: "dashboard", label: "Dashboard", icon: "grid" },
    { id: "courses", label: "Mata Kuliah", icon: "book" },
    { id: "assignments", label: "Tugas", icon: "clipboard" },
    { id: "submissions", label: "Riwayat Pengumpulan", icon: "history" },
    { id: "notifications", label: "Notifikasi", icon: "bell" },
    { id: "help", label: "Bantuan", icon: "help" },
    { id: "profile", label: "Profil & Pengaturan", icon: "user" },
  ],
  lecturer: [
    { id: "dashboard", label: "Dashboard", icon: "grid" },
    { id: "courses", label: "Mata Kuliah", icon: "book" },
    { id: "assignments", label: "Manajemen Tugas", icon: "clipboard" },
    { id: "submissions", label: "Pengumpulan Mahasiswa", icon: "history" },
    { id: "grades", label: "Penilaian", icon: "award" },
    { id: "reports", label: "Laporan", icon: "file" },
    { id: "notifications", label: "Notifikasi", icon: "bell" },
    { id: "help", label: "Bantuan", icon: "help" },
    { id: "profile", label: "Profil & Pengaturan", icon: "user" },
  ],
  admin: [
    { id: "dashboard", label: "Dashboard", icon: "grid" },
    { id: "users", label: "Manajemen Pengguna", icon: "users" },
    { id: "adminCourses", label: "Manajemen Mata Kuliah", icon: "book" },
    { id: "announcements", label: "Pengumuman", icon: "bell" },
    { id: "monitoring", label: "Monitoring & Laporan", icon: "activity" },
    { id: "help", label: "Bantuan", icon: "help" },
    { id: "profile", label: "Profil & Pengaturan", icon: "user" },
  ],
};

const icons: Record<string, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="18" rx="2" />
      <path d="M9 4V2h6v2M9 12h6M9 16h4" />
    </>
  ),
  folder: (
    <>
      <path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </>
  ),
  file: (
    <>
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z" />
      <path d="M14 2v6h6" />
    </>
  ),
  code: (
    <>
      <path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </>
  ),
  panels: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </>
  ),
  workflow: (
    <>
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="15" width="6" height="6" rx="1" />
      <path d="M9 6h3a3 3 0 0 1 3 3v6M12 15h3" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  userRound: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  activity: (
    <>
      <path d="M3 12h4l3-8 4 16 3-8h4" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9a2.3 2.3 0 1 1 3.7 1.8c-.9.6-1.5 1.1-1.5 2.2M12 17h.01" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8" r="6" />
      <path d="m8 13-2 9 6-3 6 3-2-9" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.1 12s3.6-7 9.9-7 9.9 7 9.9 7-3.6 7-9.9 7-9.9-7-9.9-7Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 4.2A10.7 10.7 0 0 1 12 4c6.3 0 9.9 8 9.9 8a17.3 17.3 0 0 1-2.3 3.4M6.6 6.6C3.8 8.5 2.1 12 2.1 12s3.6 8 9.9 8a9.8 9.8 0 0 0 4-.9" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  arrow: (
    <>
      <path d="m9 18 6-6-6-6" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m0 0L7 9m5-5 5 5" />
      <path d="M4 16v4h16v-4" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
  check: (
    <>
      <path d="m5 12 4 4L19 6" />
    </>
  ),
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3M15 3h5a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-5" />
    </>
  ),
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

const fmtDate = (value: string, withTime = false) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value));

function courseIcon(course: Course) {
  const name = course.name.toLowerCase();
  if (name.includes("basis data")) return "database";
  if (name.includes("pemrograman")) return "code";
  if (name.includes("algoritma")) return "workflow";
  if (name.includes("rekayasa") || name.includes("sistem")) return "workflow";
  return "panels";
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function toLocalDateValue(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toLocalDateTimeValue(date: Date, includeSeconds = false) {
  const pad = (value: number) => String(value).padStart(2, "0");
  const base = `${toLocalDateValue(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return includeSeconds ? `${base}:${pad(date.getSeconds())}` : base;
}

function formatDeadlinePreview(date: Date) {
  const dateText = date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeText = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dateText}, pukul ${timeText}`;
}

function validateUploadFile(file: File, extensions: string[], maxSize?: number) {
  const extension = `.${file.name.split(".").pop()?.toLowerCase() || ""}`;
  if (!extensions.includes(extension))
    return `Format file tidak didukung. Gunakan ${extensions.map((item) => item.slice(1).toUpperCase()).join(", ")}.`;
  if (maxSize && file.size > maxSize)
    return `Ukuran file melebihi batas ${formatFileSize(maxSize)}.`;
  return "";
}

function isSameFile(first: File | null, second: File) {
  return (
    first?.name === second.name &&
    first.size === second.size &&
    first.lastModified === second.lastModified
  );
}

function validateGradeValue(value: string | number | null) {
  if (value === "" || value === null || Number.isNaN(Number(value))) return "Nilai wajib diisi.";
  const numericValue = Number(value);
  if (numericValue > 100) return "Nilai maksimal adalah 100.";
  if (numericValue < 0) return "Nilai minimal adalah 0.";
  return "";
}

function useFileDrop(onFile: (file: File) => void, enabled = true) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);

  const onDragEnter = (event: DragEvent<HTMLElement>) => {
    if (!enabled) return;
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };
  const onDragOver = (event: DragEvent<HTMLElement>) => {
    if (!enabled) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };
  const onDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!enabled) return;
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (!dragDepth.current) setIsDragging(false);
  };
  const onDrop = (event: DragEvent<HTMLElement>) => {
    if (!enabled) return;
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return {
    isDragging,
    dropProps: { onDragEnter, onDragOver, onDragLeave, onDrop },
  };
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="logo">
      <span className={light ? "logo-mark light" : "logo-mark"}>
        <img src="/kelashub-logo.png" alt="" />
      </span>
      <span className={light ? "logo-text light" : "logo-text"}>
        Kelas<span>Hub</span>
      </span>
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState<AuthSession | null>(() => {
    const saved = localStorage.getItem("kelashub-auth");
    if (!saved) return null;
    const parsed = JSON.parse(saved) as { role?: string; userId?: string };
    return parsed.role === "student" || parsed.role === "lecturer" || parsed.role === "admin"
      ? {
          role: parsed.role,
          userId: parsed.userId || (parsed.role === "lecturer" ? "u4" : undefined),
        }
      : null;
  });
  const [authScreen, setAuthScreen] = useState<AuthScreen>("login");
  const [page, setPage] = useState<Page>("dashboard");
  const [users, setUsers] = useState<UserAccount[]>(
    () => JSON.parse(localStorage.getItem("kelashub-users") || "null") || initialUsers,
  );
  const [courseRecords, setCourseRecords] = useState<Course[]>(() =>
    hydrateCourseLecturerIds(
      JSON.parse(localStorage.getItem("kelashub-courses") || "null") || initialCourses,
      JSON.parse(localStorage.getItem("kelashub-users") || "null") || initialUsers,
    ),
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    () =>
      JSON.parse(localStorage.getItem("kelashub-announcements") || "null") || initialAnnouncements,
  );
  const [assignments, setAssignments] = useState<Assignment[]>(
    () => JSON.parse(localStorage.getItem("kelashub-assignments") || "null") || initialAssignments,
  );
  const [submissions, setSubmissions] = useState<Submission[]>(
    () => JSON.parse(localStorage.getItem("kelashub-submissions") || "null") || initialSubmissions,
  );
  const [profiles, setProfiles] = useState<Record<Role, ProfileData>>(() => ({
    ...initialProfiles,
    ...(JSON.parse(localStorage.getItem("kelashub-profiles") || "null") || {}),
  }));
  const [toast, setToast] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [assignmentOriginCourse, setAssignmentOriginCourse] = useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);
  const [submissionOriginCourse, setSubmissionOriginCourse] = useState<string | null>(null);
  const [submissionOriginAssignment, setSubmissionOriginAssignment] = useState<string | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const [previewNotifications, setPreviewNotifications] = useState<NotificationData[]>([]);
  const [notificationPreviewOpen, setNotificationPreviewOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  useEffect(
    () => localStorage.setItem("kelashub-assignments", JSON.stringify(assignments)),
    [assignments],
  );
  useEffect(
    () => localStorage.setItem("kelashub-submissions", JSON.stringify(submissions)),
    [submissions],
  );
  useEffect(
    () => localStorage.setItem("kelashub-courses", JSON.stringify(courseRecords)),
    [courseRecords],
  );
  useEffect(() => localStorage.setItem("kelashub-users", JSON.stringify(users)), [users]);
  useEffect(
    () => localStorage.setItem("kelashub-announcements", JSON.stringify(announcements)),
    [announcements],
  );
  useEffect(() => localStorage.setItem("kelashub-profiles", JSON.stringify(profiles)), [profiles]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!auth) {
      setNotifications([]);
      setReadNotificationIds([]);
      setPreviewNotifications([]);
      setNotificationPreviewOpen(false);
      return;
    }
    const role = auth.role;
    const announcementNotifications: NotificationData[] =
      role === "admin"
        ? []
        : announcements
            .filter((announcement) => announcement.target === "all" || announcement.target === role)
            .map((announcement) => ({
              id: announcement.id,
              title: announcement.title,
              body: announcement.body,
              date: fmtDate(announcement.publishedAt, true),
              createdAt: announcement.publishedAt,
              icon: "bell",
              target: "notifications",
            }));
    const allNotifications = [...announcementNotifications, ...notificationsByRole[role]];
    const readIds = JSON.parse(
      localStorage.getItem(`kelashub-read-notifications-${role}`) || "[]",
    ) as string[];
    const deliveredIds = JSON.parse(
      localStorage.getItem(`kelashub-delivered-notifications-${role}`) || "[]",
    ) as string[];
    const visibleNotifications = allNotifications
      .filter(
        (notification) =>
          !notification.arrivesDuringSession || deliveredIds.includes(notification.id),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    setReadNotificationIds(readIds);
    setNotifications(visibleNotifications);
    setPreviewNotifications([]);
    setNotificationPreviewOpen(false);

    const incomingNotifications = allNotifications.filter(
      (notification) =>
        notification.arrivesDuringSession && !deliveredIds.includes(notification.id),
    );
    if (!incomingNotifications.length) return;
    const timer = window.setTimeout(() => {
      const nextDeliveredIds = [
        ...deliveredIds,
        ...incomingNotifications.map((notification) => notification.id),
      ];
      localStorage.setItem(
        `kelashub-delivered-notifications-${role}`,
        JSON.stringify(nextDeliveredIds),
      );
      setNotifications((current) =>
        [...incomingNotifications, ...current].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        ),
      );
      setPreviewNotifications(incomingNotifications.slice(0, 3));
      setNotificationPreviewOpen(true);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [auth, announcements]);

  const navigate = (next: Page) => {
    if (!auth || !menuByRole[auth.role].some((item) => item.id === next)) {
      setPage("dashboard");
      setMobileMenu(false);
      return;
    }
    setPage(next);
    setSelectedCourse(null);
    setSelectedAssignment(null);
    setAssignmentOriginCourse(null);
    setSelectedSubmission(null);
    setSubmissionOriginCourse(null);
    setSubmissionOriginAssignment(null);
    setMobileMenu(false);
  };
  const login = (role: Role, userId?: string) => {
    const next: AuthSession = { role, userId };
    setAuth(next);
    localStorage.setItem("kelashub-auth", JSON.stringify(next));
    setPage("dashboard");
  };
  const logout = () => setLogoutDialogOpen(true);
  const performLogout = () => {
    localStorage.removeItem("kelashub-auth");
    setAuth(null);
    setAuthScreen("login");
    setPage("dashboard");
    setMobileMenu(false);
    setLogoutDialogOpen(false);
  };
  const persistReadNotificationIds = (ids: string[]) => {
    if (!auth) return;
    setReadNotificationIds(ids);
    localStorage.setItem(`kelashub-read-notifications-${auth.role}`, JSON.stringify(ids));
  };
  const markNotificationRead = (notification: NotificationData) => {
    if (readNotificationIds.includes(notification.id)) return;
    persistReadNotificationIds([...readNotificationIds, notification.id]);
  };
  const markAllNotificationsRead = () => {
    persistReadNotificationIds(notifications.map((notification) => notification.id));
    setToast("Semua notifikasi berhasil ditandai sudah dibaca");
  };
  const openNotification = (notification: NotificationData) => {
    markNotificationRead(notification);
    setNotificationPreviewOpen(false);
    navigate(notification.target);
    if (notification.assignmentId) setSelectedAssignment(notification.assignmentId);
    if (notification.submissionId) setSelectedSubmission(notification.submissionId);
  };

  if (!auth) {
    if (authScreen === "login")
      return (
        <Login
          onLogin={login}
          users={users}
          onRegister={() => setAuthScreen("register")}
          onForgot={() => setAuthScreen("forgot")}
        />
      );
    if (authScreen === "register")
      return (
        <Register
          users={users}
          onBack={() => setAuthScreen("login")}
          onSuccess={(account) => {
            setUsers((current) => [...current, account]);
            setAuthScreen("login");
            setToast("Pendaftaran berhasil. Silakan masuk.");
          }}
        />
      );
    return (
      <PasswordRecovery
        screen={authScreen}
        onNavigate={setAuthScreen}
        onBack={() => setAuthScreen("login")}
      />
    );
  }

  const role = auth.role;
  const profile = profiles[role];
  const currentLecturer =
    role === "lecturer"
      ? users.find((user) => user.role === "lecturer" && user.id === auth.userId)
      : undefined;
  const accessibleCourses =
    role === "lecturer"
      ? courseRecords.filter((course) => course.lecturerId === currentLecturer?.id)
      : courseRecords;
  const manageableAssignmentCourses =
    role === "lecturer"
      ? accessibleCourses.filter((course) => course.year === "2026/2027" && !course.archived)
      : accessibleCourses;
  const name = currentLecturer?.name || profile.name;
  const unreadNotificationCount = notifications.filter(
    (notification) => !readNotificationIds.includes(notification.id),
  ).length;
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="sidebar-top">
          <Logo light />
        </div>
        <div className="role-chip">
          {role === "student"
            ? "Portal Mahasiswa"
            : role === "lecturer"
              ? "Portal Dosen"
              : "Portal Admin"}
        </div>
        <nav>
          {menuByRole[role].map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} />
              <span className="sidebar-menu-label">{item.label}</span>
              {item.id === "notifications" && unreadNotificationCount > 0 && (
                <span className="sidebar-notification-badge">{unreadNotificationCount}</span>
              )}
            </button>
          ))}
        </nav>
        <button className="logout" onClick={logout}>
          <Icon name="logout" />
          <span>Keluar Akun</span>
        </button>
      </aside>
      {mobileMenu && (
        <button className="overlay" onClick={() => setMobileMenu(false)} aria-label="Tutup menu" />
      )}
      <main className="main">
        <header className="topbar">
          <button
            className="icon-btn menu-btn"
            onClick={() => setMobileMenu(true)}
            aria-label="Buka menu"
          >
            <Icon name="menu" />
          </button>
          <div className="greeting">
            <span>Selamat datang kembali,</span>
            <strong>{name}</strong>
          </div>
          <div className="top-actions">
            <div className="academic-badge">
              <span>{role === "student" ? "Semester Aktif 3" : "Periode Akademik"}</span>
              <strong>{role === "admin" ? "Sistem Akademik" : "Ganjil · 2026/2027"}</strong>
            </div>
            {role !== "admin" && (
              <div className="notification-anchor">
                <button
                  className="notification"
                  onClick={() => {
                    setNotificationPreviewOpen(false);
                    navigate("notifications");
                  }}
                  aria-label={`Notifikasi${unreadNotificationCount ? `, ${unreadNotificationCount} belum dibaca` : ""}`}
                >
                  <Icon name="bell" />
                  {!!unreadNotificationCount && <i>{unreadNotificationCount}</i>}
                </button>
                {notificationPreviewOpen && !!previewNotifications.length && (
                  <NotificationPreview
                    notifications={previewNotifications}
                    unreadCount={unreadNotificationCount}
                    onClose={() => setNotificationPreviewOpen(false)}
                    onOpen={openNotification}
                    onViewAll={() => {
                      setNotificationPreviewOpen(false);
                      navigate("notifications");
                    }}
                  />
                )}
              </div>
            )}
            <button className="avatar" onClick={() => navigate("profile")}>
              {profile.photo ? <img src={profile.photo} alt="" /> : profile.initials}
            </button>
          </div>
        </header>
        <div className="page-wrap">
          {page === "dashboard" && role !== "admin" && (
            <Dashboard
              role={role}
              currentUserName={name}
              courses={accessibleCourses}
              assignments={assignments}
              submissions={submissions}
              onNavigate={navigate}
              onCourse={(id) => {
                setSelectedCourse(id);
                setPage("courses");
              }}
              onAssignment={(id) => {
                setAssignmentOriginCourse(null);
                setSelectedAssignment(id);
                setPage("assignments");
              }}
            />
          )}
          {page === "courses" && role !== "admin" && (
            <CoursesPage
              role={role}
              courses={accessibleCourses}
              assignments={assignments}
              submissions={submissions}
              selected={selectedCourse}
              setSelected={setSelectedCourse}
              initialTab={
                submissionOriginCourse && submissionOriginCourse === selectedCourse
                  ? "Pengumpulan"
                  : assignmentOriginCourse && assignmentOriginCourse === selectedCourse
                    ? "Tugas"
                    : "Ringkasan"
              }
              onAssignment={(id) => {
                if (!selectedCourse) return;
                setSubmissionOriginCourse(null);
                setSubmissionOriginAssignment(null);
                setAssignmentOriginCourse(selectedCourse);
                setSelectedAssignment(id);
                setPage("assignments");
              }}
              onSubmissions={(assignmentId) => {
                if (!selectedCourse) return;
                setAssignmentOriginCourse(null);
                setSubmissionOriginCourse(selectedCourse);
                setSubmissionOriginAssignment(assignmentId);
                setSelectedSubmission(null);
                setPage("submissions");
              }}
            />
          )}
          {page === "assignments" && role !== "admin" && (
            <AssignmentsPage
              role={role}
              courses={manageableAssignmentCourses}
              assignments={assignments}
              setAssignments={setAssignments}
              submissions={submissions}
              setSubmissions={setSubmissions}
              selected={selectedAssignment}
              setSelected={setSelectedAssignment}
              onBackToCourse={
                assignmentOriginCourse
                  ? () => {
                      setSelectedAssignment(null);
                      setSelectedCourse(assignmentOriginCourse);
                      setPage("courses");
                    }
                  : undefined
              }
              notify={setToast}
            />
          )}
          {page === "submissions" && role !== "admin" && (
            <SubmissionsPage
              role={role}
              courses={accessibleCourses}
              assignments={assignments}
              submissions={submissions}
              setSubmissions={setSubmissions}
              selected={selectedSubmission}
              setSelected={setSelectedSubmission}
              assignmentFilter={submissionOriginAssignment}
              onBackToCourse={
                submissionOriginCourse
                  ? () => {
                      setSelectedSubmission(null);
                      setSelectedCourse(submissionOriginCourse);
                      setPage("courses");
                    }
                  : undefined
              }
              onGrade={(id) => {
                setSelectedSubmission(id);
                setPage("grades");
              }}
              notify={setToast}
            />
          )}
          {page === "grades" && role === "lecturer" && (
            <GradesPage
              courses={accessibleCourses}
              assignments={assignments}
              submissions={submissions}
              setSubmissions={setSubmissions}
              selected={selectedSubmission}
              setSelected={setSelectedSubmission}
              notify={setToast}
            />
          )}
          {page === "reports" && role === "lecturer" && (
            <ReportsPage
              scope="lecturer"
              currentUserName={name}
              users={users}
              courses={accessibleCourses}
              assignments={assignments}
              submissions={submissions}
              notify={setToast}
            />
          )}
          {page === "notifications" && role !== "admin" && (
            <NotificationsPage
              notifications={notifications}
              readIds={readNotificationIds}
              onOpen={openNotification}
              onMarkAll={markAllNotificationsRead}
            />
          )}
          {page === "help" && <HelpPage role={role} notify={setToast} />}
          {page === "dashboard" && role === "admin" && (
            <AdminDashboard
              users={users}
              courses={courseRecords}
              assignments={assignments}
              submissions={submissions}
              onNavigate={navigate}
            />
          )}
          {page === "users" && role === "admin" && (
            <AdminUsersPage users={users} setUsers={setUsers} notify={setToast} />
          )}
          {page === "adminCourses" && role === "admin" && (
            <AdminCoursesPage
              courses={courseRecords}
              setCourses={setCourseRecords}
              users={users}
              assignments={assignments}
              submissions={submissions}
              notify={setToast}
            />
          )}
          {page === "announcements" && role === "admin" && (
            <AdminAnnouncementsPage
              announcements={announcements}
              setAnnouncements={setAnnouncements}
              notify={setToast}
            />
          )}
          {page === "monitoring" && role === "admin" && (
            <AdminMonitoring
              users={users}
              courses={courseRecords}
              assignments={assignments}
              submissions={submissions}
              notify={setToast}
            />
          )}
          {page === "profile" && (
            <ProfilePage
              role={role}
              profile={profile}
              setProfile={(nextProfile) =>
                setProfiles((current) => ({ ...current, [role]: nextProfile }))
              }
              notify={setToast}
              logout={logout}
            />
          )}
        </div>
      </main>
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" size={17} />
          </span>
          {toast}
        </div>
      )}
      {logoutDialogOpen && (
        <LogoutDialog onCancel={() => setLogoutDialogOpen(false)} onConfirm={performLogout} />
      )}
    </div>
  );
}

function Login({
  onLogin,
  onRegister,
  onForgot,
  users,
}: {
  onLogin: (r: Role, userId?: string) => void;
  onRegister: () => void;
  onForgot: () => void;
  users: UserAccount[];
}) {
  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("mahasiswa@kelashub.ac.id");
  const [password, setPassword] = useState("demo123");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError("NIM/email dan kata sandi wajib diisi.");
    const identity = email.trim().toLowerCase();
    const managedAccount = users.find(
      (account) =>
        account.email.toLowerCase() === identity || account.identity.toLowerCase() === identity,
    );
    const isStudentAccount =
      identity.includes("mahasiswa") ||
      identity.includes("nadia.putri") ||
      /^\d{8,}$/.test(identity);
    const isLecturerAccount = identity.includes("dosen") || identity.includes("rina.kusuma");
    const isAdminAccount = identity === "admin@kelashub.ac.id";
    if (managedAccount && managedAccount.role !== role)
      return setError(
        `Akun ini terdaftar sebagai ${managedAccount.role === "student" ? "Mahasiswa" : "Dosen"}, bukan ${role === "student" ? "Mahasiswa" : role === "lecturer" ? "Dosen" : "Admin"}.`,
      );
    if (managedAccount && !managedAccount.active)
      return setError("Akun ini sedang nonaktif. Hubungi administrator KelasHub.");
    if (managedAccount && managedAccount.password !== password)
      return setError("Email/nomor identitas atau kata sandi tidak sesuai.");
    if (role === "admin" && (!isAdminAccount || password !== "admin123"))
      return setError("Akun Admin tidak sesuai. Gunakan akun yang diberikan administrator.");
    if (role !== "admin" && isAdminAccount)
      return setError(
        `Akun Admin tidak dapat digunakan untuk masuk sebagai ${role === "student" ? "Mahasiswa" : "Dosen"}.`,
      );
    if (!managedAccount && role === "student" && isLecturerAccount)
      return setError("Akun dosen tidak dapat digunakan untuk masuk sebagai Mahasiswa.");
    if (!managedAccount && role === "lecturer" && isStudentAccount)
      return setError("Akun mahasiswa tidak dapat digunakan untuk masuk sebagai Dosen.");
    setError("");
    const currentUserId =
      managedAccount?.id ||
      (role === "lecturer" && isLecturerAccount
        ? users.find((user) => user.id === "u4" && user.role === "lecturer")?.id
        : role === "student" && isStudentAccount
          ? users.find((user) => user.id === "u1" && user.role === "student")?.id
          : undefined);
    onLogin(role, currentUserId);
  };
  return (
    <div className="auth-page">
      <section className="auth-brand">
        <Logo light />
        <div className="auth-copy">
          <span className="eyebrow">Kelola tugas dalam satu akses</span>
          <h1>
            Tugas tertata,
            <br />
            <em>progres terpantau.</em>
          </h1>
          <p>
            KelasHub menghubungkan pengelolaan tugas, pengumpulan, dan penilaian mahasiswa dalam
            satu pengalaman yang sederhana.
          </p>
        </div>
        <div className="auth-orbits">
          <i />
          <i />
          <i />
        </div>
        <p className="auth-foot">Platform Akademik Universitas · Tahun Akademik 2026/2027</p>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <div className="mobile-logo">
            <Logo />
          </div>
          <span className="eyebrow blue">Selamat datang di KelasHub</span>
          <h2>Masuk ke akun Anda</h2>
          <div className="role-switch login-role-switch">
            <button
              type="button"
              className={role === "student" ? "selected" : ""}
              onClick={() => {
                setRole("student");
                setEmail("mahasiswa@kelashub.ac.id");
                setPassword("demo123");
                setError("");
              }}
            >
              <Icon name="user" size={18} />
              Mahasiswa
            </button>
            <button
              type="button"
              className={role === "lecturer" ? "selected" : ""}
              onClick={() => {
                setRole("lecturer");
                setEmail("dosen@kelashub.ac.id");
                setPassword("demo123");
                setError("");
              }}
            >
              <Icon name="book" size={18} />
              Dosen
            </button>
            <button
              type="button"
              className={role === "admin" ? "selected" : ""}
              onClick={() => {
                setRole("admin");
                setEmail("admin@kelashub.ac.id");
                setPassword("admin123");
                setError("");
              }}
            >
              <Icon name="lock" size={18} />
              Admin
            </button>
          </div>
          <label>
            NIM atau email
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan NIM atau email"
            />
          </label>
          <label>
            Kata sandi
            <div className="password-field">
              <input
                value={password}
                type={show ? "text" : "password"}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                title={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                <Icon name={show ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
          </label>
          {error && <div className="form-error">{error}</div>}
          <div className="form-row">
            <label className="check-label">
              <input type="checkbox" /> Ingat saya
            </label>
            <button type="button" className="text-btn" onClick={onForgot}>
              Lupa kata sandi?
            </button>
          </div>
          <button className="primary-btn wide auth-submit">
            Masuk ke KelasHub <Icon name="arrow" size={17} />
          </button>
          <p className="auth-link">
            Belum memiliki akun?{" "}
            <button type="button" onClick={onRegister}>
              Daftar ke KelasHub
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}

function Register({
  users,
  onBack,
  onSuccess,
}: {
  users: UserAccount[];
  onBack: () => void;
  onSuccess: (account: UserAccount) => void;
}) {
  type RegisterField = "name" | "identity" | "email" | "password" | "confirm";
  type RegisterValues = Record<RegisterField, string>;
  type RegisterErrors = Partial<Record<RegisterField, string>>;

  const initialValues: RegisterValues = {
    name: "",
    identity: "",
    email: "",
    password: "",
    confirm: "",
  };
  const [values, setValues] = useState<RegisterValues>(initialValues);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [touched, setTouched] = useState<Partial<Record<RegisterField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const inputRefs = useRef<Partial<Record<RegisterField, HTMLInputElement | null>>>({});

  const validate = (nextValues: RegisterValues) => {
    const nextErrors: RegisterErrors = {};
    const name = nextValues.name.trim();
    const identity = nextValues.identity.trim();
    const email = nextValues.email.trim().toLowerCase();

    if (!name) nextErrors.name = "Nama lengkap wajib diisi.";
    if (!identity) nextErrors.identity = "NIM wajib diisi.";
    else if (!/^[0-9]+$/.test(identity))
      nextErrors.identity = "NIM hanya boleh berisi angka bulat positif (0–9).";
    else if (identity.length < 8) nextErrors.identity = "NIM harus terdiri dari minimal 8 digit.";

    if (!email) nextErrors.email = "Email wajib diisi.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      nextErrors.email = "Format email tidak valid.";

    if (!nextValues.password) nextErrors.password = "Kata sandi wajib diisi.";
    else if (nextValues.password.length < 8)
      nextErrors.password = "Kata sandi harus terdiri dari minimal 8 karakter.";

    if (!nextValues.confirm) nextErrors.confirm = "Konfirmasi kata sandi wajib diisi.";
    else if (nextValues.password !== nextValues.confirm)
      nextErrors.confirm = "Konfirmasi kata sandi belum sesuai.";

    if (identity && users.some((user) => user.identity === identity))
      nextErrors.identity = "NIM sudah terdaftar.";
    if (email && users.some((user) => user.email.toLowerCase() === email))
      nextErrors.email = "Email sudah terdaftar.";

    return nextErrors;
  };

  const updateField = (field: RegisterField, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors(validate(nextValues));
  };

  const blurField = (field: RegisterField) => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors(validate(values));
  };

  const updateIdentity = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/[^0-9]/g, "");
    const nextValues = { ...values, identity: digitsOnly };
    setValues(nextValues);
    if (rawValue !== digitsOnly) {
      setTouched((current) => ({ ...current, identity: true }));
      setErrors({
        ...validate(nextValues),
        identity: "NIM hanya boleh berisi angka bulat positif (0–9).",
      });
    } else if (touched.identity || submitted) {
      setErrors(validate(nextValues));
    } else {
      setTouched((current) => ({ ...current, identity: true }));
      setErrors(validate(nextValues));
    }
  };

  const pasteIdentity = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedText = event.clipboardData.getData("text");
    if (!/^[0-9]+$/.test(pastedText)) {
      setTouched((current) => ({ ...current, identity: true }));
      setErrors({
        ...validate(values),
        identity: "NIM hanya boleh berisi angka bulat positif (0–9).",
      });
      return;
    }
    const start = event.currentTarget.selectionStart ?? values.identity.length;
    const end = event.currentTarget.selectionEnd ?? start;
    updateIdentity(`${values.identity.slice(0, start)}${pastedText}${values.identity.slice(end)}`);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate(values);
    const fields: RegisterField[] = ["name", "identity", "email", "password", "confirm"];
    setSubmitted(true);
    setTouched(Object.fromEntries(fields.map((field) => [field, true])));
    setErrors(nextErrors);
    const firstInvalidField = fields.find((field) => nextErrors[field]);
    if (firstInvalidField) {
      window.setTimeout(() => inputRefs.current[firstInvalidField]?.focus(), 0);
      return;
    }
    const name = values.name.trim();
    const identity = values.identity;
    const email = values.email.trim().toLowerCase();
    const password = values.password;
    onSuccess({
      id: `u${Date.now()}`,
      name,
      identity,
      email,
      role: "student",
      active: true,
      password,
      updatedAt: new Date().toISOString(),
    });
  };
  return (
    <div className="register-page">
      <form className="auth-card register-card" onSubmit={submit} noValidate>
        <Logo />
        <button className="back-link" type="button" onClick={onBack}>
          ← Kembali ke Halaman Login
        </button>
        <h2>Buat akun KelasHub</h2>
        <p className="muted">Daftarkan akun Mahasiswa dengan melengkapi informasi akademik Anda.</p>
        <div className="form-grid">
          <label>
            Nama lengkap
            <input
              ref={(element) => {
                inputRefs.current.name = element;
              }}
              name="name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              onBlur={() => blurField("name")}
              className={errors.name && (touched.name || submitted) ? "input-error" : ""}
              aria-invalid={Boolean(errors.name && (touched.name || submitted))}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              placeholder="Nama lengkap"
            />
            {errors.name && (touched.name || submitted) && (
              <span id="register-name-error" className="field-error" role="alert">
                {errors.name}
              </span>
            )}
          </label>
          <label>
            NIM
            <input
              ref={(element) => {
                inputRefs.current.identity = element;
              }}
              type="text"
              name="identity"
              value={values.identity}
              onChange={(event) => updateIdentity(event.target.value)}
              onPaste={pasteIdentity}
              onBlur={() => blurField("identity")}
              inputMode="numeric"
              pattern="[0-9]*"
              className={errors.identity && (touched.identity || submitted) ? "input-error" : ""}
              aria-invalid={Boolean(errors.identity && (touched.identity || submitted))}
              aria-describedby={errors.identity ? "register-identity-error" : undefined}
              placeholder="Nomor induk mahasiswa"
            />
            {errors.identity && (touched.identity || submitted) && (
              <span id="register-identity-error" className="field-error" role="alert">
                {errors.identity}
              </span>
            )}
          </label>
          <label className="span-2">
            Email
            <input
              ref={(element) => {
                inputRefs.current.email = element;
              }}
              name="email"
              type="email"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              onBlur={() => blurField("email")}
              className={errors.email && (touched.email || submitted) ? "input-error" : ""}
              aria-invalid={Boolean(errors.email && (touched.email || submitted))}
              aria-describedby={errors.email ? "register-email-error" : undefined}
              placeholder="nama@universitas.ac.id"
            />
            {errors.email && (touched.email || submitted) && (
              <span id="register-email-error" className="field-error" role="alert">
                {errors.email}
              </span>
            )}
          </label>
          <label>
            Kata sandi
            <div className="password-field">
              <input
                ref={(element) => {
                  inputRefs.current.password = element;
                }}
                name="password"
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                onBlur={() => blurField("password")}
                className={errors.password && (touched.password || submitted) ? "input-error" : ""}
                aria-invalid={Boolean(errors.password && (touched.password || submitted))}
                aria-describedby={errors.password ? "register-password-error" : undefined}
                placeholder="Minimal 8 karakter"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
            {errors.password && (touched.password || submitted) && (
              <span id="register-password-error" className="field-error" role="alert">
                {errors.password}
              </span>
            )}
          </label>
          <label>
            Konfirmasi kata sandi
            <div className="password-field">
              <input
                ref={(element) => {
                  inputRefs.current.confirm = element;
                }}
                name="confirm"
                type={showConfirmation ? "text" : "password"}
                value={values.confirm}
                onChange={(event) => updateField("confirm", event.target.value)}
                onBlur={() => blurField("confirm")}
                className={errors.confirm && (touched.confirm || submitted) ? "input-error" : ""}
                aria-invalid={Boolean(errors.confirm && (touched.confirm || submitted))}
                aria-describedby={errors.confirm ? "register-confirm-error" : undefined}
                placeholder="Ulangi kata sandi"
              />
              <button
                type="button"
                onClick={() => setShowConfirmation(!showConfirmation)}
                aria-label={
                  showConfirmation
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
                title={
                  showConfirmation
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
              >
                <Icon name={showConfirmation ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
            {errors.confirm && (touched.confirm || submitted) && (
              <span id="register-confirm-error" className="field-error" role="alert">
                {errors.confirm}
              </span>
            )}
          </label>
        </div>
        <button className="primary-btn wide auth-submit register-submit">
          Daftar Akun ke KelasHub
        </button>
        <p className="auth-link">
          Sudah memiliki akun?{" "}
          <button type="button" onClick={onBack}>
            Masuk
          </button>
        </p>
      </form>
    </div>
  );
}

function PasswordRecovery({
  screen,
  onNavigate,
  onBack,
}: {
  screen: Exclude<AuthScreen, "login" | "register">;
  onNavigate: (screen: AuthScreen) => void;
  onBack: () => void;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const submitEmail = (event: FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) return setEmailError("Email terdaftar wajib diisi.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
      return setEmailError("Masukkan format email yang valid.");
    setEmailError("");
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      onNavigate("forgotSent");
    }, 700);
  };

  const submitPassword = (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8)
      return setPasswordError("Kata sandi baru harus terdiri dari minimal 8 karakter.");
    if (password !== confirmation) return setPasswordError("Konfirmasi kata sandi belum sesuai.");
    setPasswordError("");
    onNavigate("resetSuccess");
  };

  if (screen === "forgotSent")
    return (
      <RecoveryLayout icon="mail" tone="blue">
        <span className="eyebrow blue">Pemulihan akun</span>
        <h1>Periksa Email Anda</h1>
        <p>
          Jika alamat email tersebut terdaftar pada KelasHub, instruksi pemulihan kata sandi akan
          dikirimkan ke alamat email tersebut.
        </p>
        <button className="primary-btn wide recovery-primary" onClick={onBack}>
          Kembali ke Halaman Login
        </button>
        <button className="prototype-link" onClick={() => onNavigate("reset")}>
          Simulasikan Buka Tautan Pemulihan
        </button>
      </RecoveryLayout>
    );

  if (screen === "reset")
    return (
      <RecoveryLayout icon="lock" tone="blue">
        <span className="eyebrow blue">Keamanan akun</span>
        <h1>Buat Kata Sandi Baru</h1>
        <p>Buat kata sandi baru untuk mengamankan akun KelasHub Anda.</p>
        <form className="recovery-form" onSubmit={submitPassword}>
          <label>
            Kata Sandi Baru
            <div className="password-field">
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="Minimal 8 karakter"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
          </label>
          <label>
            Konfirmasi Kata Sandi Baru
            <div className="password-field">
              <input
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                type={showConfirmation ? "text" : "password"}
                placeholder="Masukkan kembali kata sandi baru"
              />
              <button
                type="button"
                onClick={() => setShowConfirmation(!showConfirmation)}
                aria-label={
                  showConfirmation
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
                title={
                  showConfirmation
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
              >
                <Icon name={showConfirmation ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
          </label>
          {passwordError && <div className="form-error">{passwordError}</div>}
          <button className="primary-btn wide recovery-primary">Simpan Kata Sandi</button>
        </form>
      </RecoveryLayout>
    );

  if (screen === "resetSuccess")
    return (
      <RecoveryLayout icon="check" tone="success">
        <span className="eyebrow blue">Pemulihan selesai</span>
        <h1>Kata Sandi Berhasil Diubah</h1>
        <p>
          Kata sandi akun KelasHub Anda berhasil diperbarui. Silakan masuk menggunakan kata sandi
          baru.
        </p>
        <button className="primary-btn wide recovery-primary" onClick={onBack}>
          Kembali ke Halaman Login
        </button>
      </RecoveryLayout>
    );

  return (
    <RecoveryLayout icon="lock" tone="blue">
      <span className="eyebrow blue">Pemulihan akun</span>
      <h1>Lupa Kata Sandi?</h1>
      <p>
        Jangan khawatir. Masukkan email yang terdaftar pada akun KelasHub Anda untuk menerima
        instruksi pemulihan kata sandi.
      </p>
      <form className="recovery-form" onSubmit={submitEmail}>
        <label>
          Email Terdaftar
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            placeholder="nama@universitas.ac.id"
            autoComplete="email"
          />
        </label>
        {emailError && <div className="form-error">{emailError}</div>}
        <button className="primary-btn wide recovery-primary" disabled={loading}>
          {loading ? <span className="button-loader" /> : "Kirim Instruksi"}
        </button>
      </form>
      <button className="prototype-link back-to-login" onClick={onBack} disabled={loading}>
        ← Kembali ke Halaman Login
      </button>
    </RecoveryLayout>
  );
}

function RecoveryLayout({
  icon,
  tone,
  children,
}: {
  icon: string;
  tone: "blue" | "success";
  children: ReactNode;
}) {
  return (
    <main className="recovery-page">
      <section className="recovery-card">
        <Logo />
        <span className={`recovery-icon ${tone}`}>
          <Icon name={icon} size={27} />
        </span>
        {children}
      </section>
    </main>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow blue">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
  note,
}: {
  label: string;
  value: number | string;
  icon: string;
  tone: string;
  note?: string;
}) {
  return (
    <div className={`stat-card ${tone}`}>
      <div className="stat-icon">
        <Icon name={icon} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {note && <small>{note}</small>}
      </div>
    </div>
  );
}

function Dashboard({
  role,
  currentUserName,
  courses,
  assignments,
  submissions,
  onNavigate,
  onCourse,
  onAssignment,
}: {
  role: Role;
  currentUserName: string;
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  onNavigate: (p: Page) => void;
  onCourse: (id: string) => void;
  onAssignment: (id: string) => void;
}) {
  const visibleCourses =
    role === "student" ? courses.filter((c) => c.year === "2026/2027") : courses;
  const visibleAssignments = assignments.filter((assignment) =>
    visibleCourses.some((course) => course.id === assignment.courseId),
  );
  const mySubmissions = submissions.filter((submission) => submission.nim === "2310110042");
  const mySubmissionIds = mySubmissions.map((submission) => submission.assignmentId);
  const lecturerSubmissions = submissions.filter((submission) =>
    visibleAssignments.some((assignment) => assignment.id === submission.assignmentId),
  );
  const pendingGrade = lecturerSubmissions.filter(
    (submission) => submission.grade === undefined,
  ).length;
  const demoToday = new Date("2026-10-15T12:00");
  const studentWaiting = mySubmissions.filter(
    (submission) => submission.grade === undefined,
  ).length;
  const studentGraded = mySubmissions.filter((submission) => submission.grade !== undefined).length;
  const studentLate = visibleAssignments.filter(
    (assignment) =>
      !mySubmissionIds.includes(assignment.id) && new Date(assignment.due) < demoToday,
  ).length;
  const studentUnsubmitted = visibleAssignments.filter(
    (assignment) =>
      !mySubmissionIds.includes(assignment.id) && new Date(assignment.due) >= demoToday,
  ).length;
  const upcomingAssignments = [...visibleAssignments]
    .filter((assignment) => new Date(assignment.due) >= demoToday)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 3);
  const gradedCount = lecturerSubmissions.length - pendingGrade;
  const totalStudents = visibleCourses.reduce((total, course) => total + course.students, 0);
  const progressTotal = role === "student" ? visibleAssignments.length : lecturerSubmissions.length;
  const progressDone = role === "student" ? studentGraded + studentWaiting : gradedCount;
  const progress = progressTotal ? Math.round((progressDone / progressTotal) * 100) : 0;
  return (
    <>
      <PageHeading
        eyebrow={
          role === "student" ? "Semester 3 · Ganjil 2026/2027" : "Ganjil · Tahun Akademik 2026/2027"
        }
        title={
          role === "student"
            ? "Halo, Nadia. Siap belajar hari ini?"
            : `Halo, ${currentUserName}. Selamat mengajar!`
        }
        description={
          role === "student"
            ? "Berikut ringkasan aktivitas akademik dan tugas yang perlu Anda perhatikan."
            : "Pantau kelas, pengumpulan terbaru, dan progres penilaian Anda."
        }
      />
      <div className="stats-grid">
        <StatCard
          label="Total Tugas"
          value={visibleAssignments.length}
          icon="clipboard"
          tone="blue"
          note="Periode berjalan"
        />
        {role === "student" ? (
          <>
            <StatCard
              label="Belum Dikumpulkan"
              value={studentUnsubmitted}
              icon="history"
              tone="gray"
              note="Perlu tindakan"
            />
            <StatCard
              label="Menunggu Penilaian"
              value={studentWaiting}
              icon="history"
              tone="yellow"
              note="Sudah dikumpulkan"
            />
            <StatCard
              label="Sudah Dinilai"
              value={studentGraded}
              icon="check"
              tone="green"
              note="Nilai diterbitkan"
            />
            <StatCard
              label="Tugas Terlambat"
              value={studentLate}
              icon="clipboard"
              tone="red"
              note="Lewat tenggat"
            />
          </>
        ) : (
          <>
            <StatCard
              label="Total Mata Kuliah"
              value={visibleCourses.length}
              icon="book"
              tone="blue2"
              note="Kelas yang diampu"
            />
            <StatCard
              label="Total Mahasiswa"
              value={totalStudents}
              icon="user"
              tone="cyan"
              note="Dari seluruh kelas"
            />
            <StatCard
              label="Menunggu Penilaian"
              value={pendingGrade}
              icon="history"
              tone="yellow"
              note="Perlu tindakan"
            />
            <StatCard
              label="Sudah Dinilai"
              value={gradedCount}
              icon="check"
              tone="green"
              note="Penilaian selesai"
            />
          </>
        )}
      </div>
      <div className="dashboard-grid">
        <section className="panel course-panel">
          <div className="panel-head">
            <div>
              <h2>Mata kuliah {role === "student" ? "Anda" : "yang diampu"}</h2>
              <p>Aktivitas kelas pada periode berjalan</p>
            </div>
            <button className="text-btn" onClick={() => onNavigate("courses")}>
              Lihat semua <Icon name="arrow" size={15} />
            </button>
          </div>
          <div className="course-list">
            {visibleCourses.slice(0, 3).map((course) => (
              <button className="course-row" key={course.id} onClick={() => onCourse(course.id)}>
                <span className="course-icon">
                  <Icon name={courseIcon(course)} size={19} />
                </span>
                <span className="course-info">
                  <strong>{course.name}</strong>
                  <small>
                    {course.code} · Semester {course.semester}
                  </small>
                </span>
                <span className="course-meta">
                  <strong>{assignments.filter((a) => a.courseId === course.id).length}</strong>
                  <small>Tugas</small>
                </span>
                <Icon name="arrow" size={18} />
              </button>
            ))}
          </div>
        </section>
        <section className="panel deadline-panel">
          <div className="panel-head">
            <div>
              <h2>Tugas dengan tenggat terdekat</h2>
              <p>Jadwal tugas pada periode berjalan</p>
            </div>
          </div>
          <div className="timeline">
            {upcomingAssignments.map((assignment) => (
              <button key={assignment.id} onClick={() => onAssignment(assignment.id)}>
                <span className="date-box">
                  <strong>{new Date(assignment.due).getDate()}</strong>
                  <small>OKT</small>
                </span>
                <span>
                  <strong>{assignment.title}</strong>
                  <small>{courses.find((course) => course.id === assignment.courseId)?.name}</small>
                </span>
                <i>
                  <Icon name="arrow" size={16} />
                </i>
              </button>
            ))}
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-head">
            <div>
              <h2>{role === "student" ? "Tugas & aktivitas terbaru" : "Pengumpulan terbaru"}</h2>
              <p>
                {role === "student"
                  ? "Pembaruan tugas dan pengumpulan Anda"
                  : "Aktivitas pengumpulan mahasiswa"}
              </p>
            </div>
            <button
              className="text-btn"
              onClick={() => onNavigate(role === "student" ? "assignments" : "submissions")}
            >
              Lihat semua
            </button>
          </div>
          <div className="activity-list">
            {role === "student" ? (
              <>
                {[...visibleAssignments]
                  .sort((a, b) => b.assigned.localeCompare(a.assigned))
                  .slice(0, 2)
                  .map((assignment) => (
                    <button
                      key={assignment.id}
                      onClick={() => onAssignment(assignment.id)}
                      className="activity-row"
                    >
                      <span className="mini-avatar">
                        <Icon name="clipboard" size={16} />
                      </span>
                      <span>
                        <strong>{assignment.title}</strong>
                        <small>
                          Tugas terbaru ·{" "}
                          {courses.find((course) => course.id === assignment.courseId)?.code}
                        </small>
                      </span>
                      <small>{fmtDate(assignment.assigned)}</small>
                    </button>
                  ))}
                {mySubmissions
                  .slice(-1)
                  .reverse()
                  .map((submission) => (
                    <button
                      key={submission.id}
                      onClick={() => onNavigate("submissions")}
                      className="activity-row"
                    >
                      <span className="mini-avatar">NP</span>
                      <span>
                        <strong>
                          {
                            assignments.find(
                              (assignment) => assignment.id === submission.assignmentId,
                            )?.title
                          }
                        </strong>
                        <small>
                          Aktivitas pengumpulan ·{" "}
                          {submission.grade === undefined
                            ? "Menunggu penilaian"
                            : `Nilai ${submission.grade}`}
                        </small>
                      </span>
                      <small>{fmtDate(submission.submittedAt)}</small>
                    </button>
                  ))}
              </>
            ) : (
              lecturerSubmissions
                .slice(-3)
                .reverse()
                .map((submission) => (
                  <button
                    key={submission.id}
                    onClick={() => onNavigate("submissions")}
                    className="activity-row"
                  >
                    <span className="mini-avatar">
                      {submission.student
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    <span>
                      <strong>{submission.student}</strong>
                      <small>
                        Mengumpulkan{" "}
                        {
                          assignments.find(
                            (assignment) => assignment.id === submission.assignmentId,
                          )?.title
                        }
                      </small>
                    </span>
                    <small>{fmtDate(submission.submittedAt)}</small>
                  </button>
                ))
            )}
          </div>
        </section>
        <section className="panel progress-panel">
          <div className="panel-head">
            <div>
              <h2>{role === "student" ? "Progres pengumpulan" : "Ringkasan penilaian"}</h2>
              <p>Periode akademik berjalan</p>
            </div>
          </div>
          <div
            className="progress-circle"
            style={{ "--progress": `${progress}%` } as React.CSSProperties}
          >
            <div>
              <strong>{progress}%</strong>
              <span>Selesai</span>
            </div>
          </div>
          <div className="legend">
            <span>
              <i className="dot green" />
              Selesai
            </span>
            <span>
              <i className="dot orange" />
              Perlu tindakan
            </span>
          </div>
        </section>
      </div>
    </>
  );
}

function AcademicFilters({
  semester,
  setSemester,
  year,
  setYear,
  period,
  setPeriod,
}: {
  semester: string;
  setSemester: (v: string) => void;
  year: string;
  setYear: (v: string) => void;
  period: string;
  setPeriod: (v: string) => void;
}) {
  return (
    <div className="filters">
      <select value={year} onChange={(e) => setYear(e.target.value)}>
        <option>2026/2027</option>
        <option>2025/2026</option>
      </select>
      <select value={period} onChange={(e) => setPeriod(e.target.value)}>
        <option>Semua Periode</option>
        <option>Ganjil</option>
        <option>Genap</option>
      </select>
      <select value={semester} onChange={(e) => setSemester(e.target.value)}>
        <option value="all">Semua Semester</option>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <option key={n} value={n}>
            Semester {n}
          </option>
        ))}
      </select>
    </div>
  );
}

function CoursesPage({
  role,
  courses,
  assignments,
  submissions,
  selected,
  setSelected,
  initialTab,
  onAssignment,
  onSubmissions,
}: {
  role: Role;
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  selected: string | null;
  setSelected: (id: string | null) => void;
  initialTab: string;
  onAssignment: (id: string) => void;
  onSubmissions: (assignmentId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState("all");
  const [year, setYear] = useState("2026/2027");
  const [period, setPeriod] = useState("Semua Periode");
  const [tab, setTab] = useState(initialTab);
  const [studentQuery, setStudentQuery] = useState("");
  const owned = courses.filter((c) =>
    role === "student" ? c.year === "2026/2027" || c.id === "c5" : true,
  );
  const filtered = owned.filter(
    (c) =>
      c.year === year &&
      (period === "Semua Periode" || c.period === period) &&
      (semester === "all" || c.semester === Number(semester)) &&
      `${c.name} ${c.code}`.toLowerCase().includes(query.toLowerCase()),
  );
  const course = courses.find((c) => c.id === selected);
  if (course) {
    const courseStudents = [
      { name: "Nadia Putri", nim: "2310110042", status: "Aktif" },
      { name: "Ahmad Fauzan", nim: "2310110019", status: "Aktif" },
      { name: "Siti Aulia", nim: "2310110031", status: "Aktif" },
    ];
    const normalizedStudentQuery = studentQuery.trim().toLowerCase();
    const filteredStudents = courseStudents.filter((student) =>
      `${student.name} ${student.nim}`.toLowerCase().includes(normalizedStudentQuery),
    );
    const tabs =
      role === "student"
        ? ["Ringkasan", "Tugas"]
        : ["Ringkasan", "Daftar Mahasiswa", "Tugas", "Pengumpulan"];
    return (
      <>
        <button className="back-link" onClick={() => setSelected(null)}>
          ← Kembali ke daftar mata kuliah
        </button>
        <div className="course-hero" style={{ "--course": course.color } as React.CSSProperties}>
          <div className="course-symbol">
            <Icon name={courseIcon(course)} size={28} />
          </div>
          <div>
            <span>
              {course.code} · Semester Kurikulum {course.semester}
            </span>
            <h1>{course.name}</h1>
            <p>
              {course.year} · Periode {course.period} · {course.students} mahasiswa
            </p>
          </div>
        </div>
        <div className="tabs">
          {tabs.map((t) => (
            <button className={tab === t ? "active" : ""} onClick={() => setTab(t)} key={t}>
              {t}
            </button>
          ))}
        </div>
        <section className="panel detail-panel">
          <h2>{tab}</h2>
          {tab === "Ringkasan" && (
            <div className="summary-grid">
              <Info label="Dosen Pengampu" value={course.lecturer} />
              <Info label="Kode Mata Kuliah" value={course.code} />
              <Info label="Semester Kurikulum" value={`Semester ${course.semester}`} />
              <Info label="Peserta Kelas" value={`${course.students} mahasiswa`} />
            </div>
          )}
          {tab === "Tugas" && (
            <SimpleItems
              items={assignments
                .filter((a) => a.courseId === course.id)
                .map((a) => ({
                  id: a.id,
                  title: a.title,
                  meta: `Tenggat ${fmtDate(a.due, true)}`,
                }))}
              onItemClick={(item) => onAssignment(item.id!)}
            />
          )}
          {tab === "Daftar Mahasiswa" && (
            <>
              <div className="student-list-tools">
                <div className="student-search">
                  <Icon name="search" size={18} />
                  <input
                    value={studentQuery}
                    onChange={(event) => setStudentQuery(event.target.value)}
                    placeholder="Cari nama atau NIM mahasiswa..."
                    aria-label="Cari nama atau NIM mahasiswa"
                  />
                  {studentQuery && (
                    <button
                      type="button"
                      onClick={() => setStudentQuery("")}
                      aria-label="Hapus pencarian mahasiswa"
                    >
                      <Icon name="close" size={17} />
                    </button>
                  )}
                </div>
                <span>
                  {filteredStudents.length} dari {courseStudents.length} mahasiswa
                </span>
              </div>
              {filteredStudents.length ? (
                <div className="simple-list student-list">
                  {filteredStudents.map((student) => (
                    <div key={student.nim}>
                      <span>
                        <Icon name="userRound" size={20} />
                      </span>
                      <div>
                        <strong>
                          {student.name} · {student.nim}
                        </strong>
                        <small>{student.status}</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty student-search-empty">
                  <span>
                    <Icon name="search" size={26} />
                  </span>
                  <h3>Mahasiswa tidak ditemukan</h3>
                  <p>Periksa kembali nama atau NIM yang dimasukkan.</p>
                </div>
              )}
            </>
          )}
          {tab === "Pengumpulan" && (
            <SimpleItems
              items={assignments
                .filter(
                  (assignment) =>
                    assignment.courseId === course.id &&
                    submissions.some((submission) => submission.assignmentId === assignment.id),
                )
                .map((assignment) => {
                  const assignmentSubmissions = submissions.filter(
                    (submission) => submission.assignmentId === assignment.id,
                  );
                  const waiting = assignmentSubmissions.filter(
                    (submission) => submission.grade === undefined,
                  ).length;
                  return {
                    id: assignment.id,
                    title: assignment.title,
                    meta: `${assignmentSubmissions.length} pengumpulan · ${waiting} menunggu penilaian`,
                  };
                })}
              onItemClick={(item) => onSubmissions(item.id!)}
            />
          )}
        </section>
      </>
    );
  }
  return (
    <>
      <PageHeading
        eyebrow="Akademik"
        title="Mata Kuliah"
        description={
          role === "student"
            ? "Mata kuliah yang Anda ikuti berdasarkan riwayat KRS."
            : "Kelas yang ditugaskan kepada Anda pada periode akademik."
        }
      />
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau kode mata kuliah"
          />
        </div>
        <AcademicFilters {...{ semester, setSemester, year, setYear, period, setPeriod }} />
      </div>
      <div className="result-count">
        Menampilkan <strong>{filtered.length}</strong> mata kuliah
      </div>
      <div className="cards-grid">
        {filtered.map((c) => (
          <article className="course-card" key={c.id}>
            <div className="course-card-top">
              <div className="course-card-identity">
                <span className="course-card-icon">
                  <Icon name={courseIcon(c)} size={20} />
                </span>
                <strong>{c.code}</strong>
              </div>
              <small>Semester {c.semester}</small>
            </div>
            <div className="course-card-body">
              <h3>{c.name}</h3>
              <p>{c.lecturer}</p>
              <div className="meta-pills">
                <span>
                  {c.period} {c.year}
                </span>
                <span>{c.students} mahasiswa</span>
              </div>
              <div className="course-card-stats">
                <span>
                  <strong>{assignments.filter((a) => a.courseId === c.id).length}</strong> Tugas
                </span>
                <span>
                  <strong>
                    {
                      submissions.filter(
                        (submission) =>
                          assignments.find(
                            (assignment) => assignment.id === submission.assignmentId,
                          )?.courseId === c.id,
                      ).length
                    }
                  </strong>{" "}
                  Pengumpulan
                </span>
              </div>
              <button className="secondary-btn wide" onClick={() => setSelected(c.id)}>
                Lihat Detail <Icon name="arrow" size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && <Empty text="Tidak ada mata kuliah yang sesuai dengan filter." />}
    </>
  );
}

function AssignmentsPage({
  role,
  courses,
  assignments,
  setAssignments,
  submissions,
  setSubmissions,
  selected,
  setSelected,
  onBackToCourse,
  notify,
}: {
  role: Role;
  courses: Course[];
  assignments: Assignment[];
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
  selected: string | null;
  setSelected: (id: string | null) => void;
  onBackToCourse?: () => void;
  notify: (s: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [status, setStatus] = useState("all");
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);
  const visibleCourses =
    role === "student" ? courses.filter((c) => c.year === "2026/2027") : courses;
  const requestedAssignment = assignments.find((item) => item.id === selected);
  const assignment =
    requestedAssignment &&
    (role !== "lecturer" ||
      visibleCourses.some((course) => course.id === requestedAssignment.courseId))
      ? requestedAssignment
      : undefined;
  useEffect(() => {
    if (role === "lecturer" && selected && requestedAssignment && !assignment) {
      setSelected(null);
      notify("Akses ditolak. Tugas ini bukan bagian dari mata kuliah yang Anda ampu.");
    }
  }, [assignment, notify, requestedAssignment, role, selected, setSelected]);
  const mine = submissions.find((s) => s.assignmentId === selected && s.nim === "2310110042");
  const statusOf = (a: Assignment) => {
    const s = submissions.find((x) => x.assignmentId === a.id && x.nim === "2310110042");
    return s?.grade !== undefined
      ? "Sudah Dinilai"
      : s
        ? "Menunggu Penilaian"
        : new Date(a.due) < new Date("2026-10-15")
          ? "Terlambat"
          : "Belum Dikumpulkan";
  };
  const filtered = assignments
    .filter(
      (a) =>
        visibleCourses.some((c) => c.id === a.courseId) &&
        (courseFilter === "all" || a.courseId === courseFilter) &&
        (status === "all" || statusOf(a) === status) &&
        a.title.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  if (assignment)
    return (
      <>
        <AssignmentDetail
          assignment={assignment}
          role={role}
          courses={courses}
          submission={mine}
          onBack={onBackToCourse || (() => setSelected(null))}
          backLabel={onBackToCourse ? "Kembali ke Detail Mata Kuliah" : undefined}
          onSubmit={(file, note) => {
            setSubmissions((prev) => [
              ...prev.filter((s) => !(s.assignmentId === assignment.id && s.nim === "2310110042")),
              {
                id: `s${Date.now()}`,
                assignmentId: assignment.id,
                student: "Nadia Putri",
                nim: "2310110042",
                submittedAt: new Date().toISOString(),
                file,
                note,
              },
            ]);
            notify("Tugas berhasil dikumpulkan dan menunggu penilaian");
          }}
          onEdit={() => setModal("edit")}
          notify={notify}
        />
        {modal === "edit" && (
          <AssignmentModal
            existing={assignment}
            courses={courses}
            notify={notify}
            onClose={() => setModal(null)}
            onSave={(data) => {
              if (!visibleCourses.some((course) => course.id === data.courseId)) {
                notify("Akses ditolak. Mata kuliah tersebut tidak ditugaskan kepada Anda.");
                setModal(null);
                return;
              }
              setAssignments((items) =>
                items.map((item) =>
                  item.id === assignment.id ? { ...data, id: assignment.id } : item,
                ),
              );
              notify("Perubahan tugas berhasil disimpan");
              setModal(null);
            }}
          />
        )}
      </>
    );
  return (
    <>
      <PageHeading
        eyebrow={role === "student" ? "Aktivitas Belajar" : "Kelola Kelas"}
        title={role === "student" ? "Tugas Saya" : "Manajemen Tugas"}
        description={
          role === "student"
            ? "Pantau tenggat dan status seluruh tugas Anda."
            : "Buat dan kelola tugas untuk mata kuliah yang Anda ampu."
        }
        action={
          role === "lecturer" ? (
            <button className="primary-btn" onClick={() => setModal("add")}>
              <Icon name="plus" size={18} /> Buat Tugas
            </button>
          ) : undefined
        }
      />
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tugas"
          />
        </div>
        <div className="filters">
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
            <option value="all">Semua Mata Kuliah</option>
            {visibleCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {role === "student" && (
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">Semua Status</option>
              <option>Belum Dikumpulkan</option>
              <option>Menunggu Penilaian</option>
              <option>Sudah Dinilai</option>
              <option>Terlambat</option>
            </select>
          )}
        </div>
      </div>
      <div className="list-panel">
        {filtered.map((a) => {
          const st = statusOf(a);
          const c = courses.find((x) => x.id === a.courseId)!;
          return (
            <article className="assignment-row" key={a.id}>
              <div
                className="assignment-icon"
                style={{ color: c.color, background: `${c.color}15` }}
              >
                <Icon name="clipboard" />
              </div>
              <div className="assignment-main">
                <span className="course-code">
                  {c.code} · {c.name}
                </span>
                <h3>{a.title}</h3>
                <p>
                  Diberikan {fmtDate(a.assigned)} · Tenggat <strong>{fmtDate(a.due, true)}</strong>
                </p>
              </div>
              {role === "student" && <Status label={st} />}
              <button className="secondary-btn" onClick={() => setSelected(a.id)}>
                Lihat Detail
              </button>
              {role === "lecturer" && (
                <button className="danger-link" onClick={() => setDeleteTarget(a)}>
                  Hapus
                </button>
              )}
            </article>
          );
        })}
      </div>
      {!filtered.length && (
        <Empty
          text={
            role === "lecturer" && !visibleCourses.length
              ? "Belum ada mata kuliah yang ditugaskan kepada Anda."
              : "Tidak ada tugas yang ditemukan."
          }
        />
      )}
      {modal && (
        <AssignmentModal
          courses={courses}
          notify={notify}
          onClose={() => setModal(null)}
          onSave={(data) => {
            if (!visibleCourses.some((course) => course.id === data.courseId)) {
              notify("Akses ditolak. Mata kuliah tersebut tidak ditugaskan kepada Anda.");
              setModal(null);
              return;
            }
            setAssignments((items) => [...items, { ...data, id: `a${Date.now()}` }]);
            notify("Tugas baru berhasil dibuat");
            setModal(null);
          }}
        />
      )}
      {deleteTarget && (
        <ConfirmationDialog
          itemName={`tugas ${deleteTarget.title}`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (!assignments.some((assignment) => assignment.id === deleteTarget.id)) {
              setDeleteTarget(null);
              notify("Penghapusan Gagal. Data tidak dapat dihapus. Silakan coba kembali.");
              return;
            }
            setAssignments((current) =>
              current.filter((assignment) => assignment.id !== deleteTarget.id),
            );
            setDeleteTarget(null);
            notify("Penghapusan Berhasil. Tugas berhasil dihapus.");
          }}
        />
      )}
    </>
  );
}

function AssignmentDetail({
  assignment,
  role,
  courses,
  submission,
  onBack,
  backLabel,
  onSubmit,
  onEdit,
  notify,
}: {
  assignment: Assignment;
  role: Role;
  courses: Course[];
  submission?: Submission;
  onBack: () => void;
  backLabel?: string;
  onSubmit: (f: string, n: string) => void;
  onEdit: () => void;
  notify: (message: string) => void;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeFileOpen, setRemoveFileOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const course = courses.find((c) => c.id === assignment.courseId)!;
  const selectSubmissionFile = (nextFile: File) => {
    if (isSameFile(selectedFile, nextFile) || (!selectedFile && nextFile.name === submission?.file))
      return setError("File yang sama sudah dipilih.");
    const validationError = validateUploadFile(
      nextFile,
      [".pdf", ".docx", ".zip"],
      15 * 1024 * 1024,
    );
    if (validationError) return setError(validationError);
    setSelectedFile(nextFile);
    setError("");
  };
  const submissionDrop = useFileDrop(selectSubmissionFile);
  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← {backLabel || "Kembali ke daftar tugas"}
      </button>
      <PageHeading
        eyebrow={`${course.code} · ${course.name}`}
        title={assignment.title}
        description={`Diberikan ${fmtDate(assignment.assigned)} · Tenggat ${fmtDate(assignment.due, true)}`}
        action={
          role === "lecturer" ? (
            <button className="secondary-btn" onClick={onEdit}>
              Edit Tugas
            </button>
          ) : (
            <Status
              label={
                submission?.grade !== undefined
                  ? "Sudah Dinilai"
                  : submission
                    ? "Menunggu Penilaian"
                    : "Belum Dikumpulkan"
              }
            />
          )
        }
      />
      <div className="detail-layout">
        <section className="panel content-panel">
          <h2>Deskripsi dan Instruksi</h2>
          <p>{assignment.description}</p>
          <h3>Ketentuan Pengumpulan</h3>
          <p>{assignment.rules}</p>
          {assignment.attachment && (
            <button
              className="file-chip"
              onClick={() => alert(`Simulasi membuka ${assignment.attachment}`)}
            >
              <Icon name="folder" />
              <span>
                <strong>{assignment.attachment}</strong>
                <small>Lampiran dosen · Klik untuk melihat</small>
              </span>
            </button>
          )}
        </section>
        <aside className="panel assignment-side">
          <h2>Informasi Tugas</h2>
          <Info label="Mata Kuliah" value={course.name} />
          <Info label="Dosen" value={course.lecturer} />
          <Info label="Tenggat" value={fmtDate(assignment.due, true)} />
        </aside>
      </div>
      {role === "student" && (
        <section className="panel submission-form">
          <div className="panel-head">
            <div>
              <h2>Pengumpulan Tugas</h2>
              <p>
                {submission
                  ? "Anda sudah mengumpulkan tugas ini. Anda dapat memperbarui file."
                  : "Unggah hasil pekerjaan Anda sebelum tenggat."}
              </p>
            </div>
          </div>
          <div
            className={`upload-zone ${submissionDrop.isDragging ? "dragging" : ""} ${selectedFile ? "has-file" : ""}`}
            {...submissionDrop.dropProps}
          >
            <Icon name={selectedFile ? "file" : "upload"} size={28} />
            <strong>
              {submissionDrop.isDragging
                ? "Lepaskan file untuk mengunggah"
                : selectedFile?.name || submission?.file || "Pilih file tugas"}
            </strong>
            <span>
              {selectedFile
                ? `${formatFileSize(selectedFile.size)} · Siap diunggah`
                : "PDF, DOCX, atau ZIP · Maksimal 15 MB"}
            </span>
            <div className="upload-zone-actions">
              <label className="upload-picker">
                Pilih Tugas
                <input
                  type="file"
                  accept=".pdf,.docx,.zip"
                  onChange={(event) => {
                    const nextFile = event.target.files?.[0];
                    if (nextFile) selectSubmissionFile(nextFile);
                    event.target.value = "";
                  }}
                />
              </label>
              {selectedFile && (
                <button
                  type="button"
                  className="upload-remove"
                  onClick={() => setRemoveFileOpen(true)}
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
          <label>
            Catatan untuk dosen
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tambahkan catatan bila diperlukan"
            />
          </label>
          {error && <div className="form-error">{error}</div>}
          <div className="form-actions">
            <button
              className="secondary-btn"
              onClick={() => alert("Draft berhasil disimpan sementara.")}
            >
              Simpan Draft
            </button>
            <button
              className="primary-btn"
              onClick={() => {
                const chosen = selectedFile?.name || submission?.file;
                if (!chosen) return setError("Pilih file sebelum mengumpulkan tugas.");
                if (confirm("Kumpulkan tugas ini sekarang?")) {
                  setError("");
                  onSubmit(chosen, note || submission?.note || "");
                  setSelectedFile(null);
                }
              }}
            >
              Kumpulkan Tugas
            </button>
          </div>
        </section>
      )}
      {removeFileOpen && selectedFile && (
        <ConfirmationDialog
          itemName={`file ${selectedFile.name}`}
          onCancel={() => setRemoveFileOpen(false)}
          onConfirm={() => {
            setSelectedFile(null);
            setError("");
            setRemoveFileOpen(false);
            notify("Penghapusan Berhasil. File pilihan berhasil dihapus.");
          }}
        />
      )}
    </>
  );
}

function AssignmentModal({
  existing,
  courses,
  notify,
  onClose,
  onSave,
}: {
  existing?: Assignment;
  courses: Course[];
  notify: (message: string) => void;
  onClose: () => void;
  onSave: (a: Omit<Assignment, "id">) => void;
}) {
  const [error, setError] = useState("");
  const [attachment, setAttachment] = useState(existing?.attachment || "");
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [removeAttachmentOpen, setRemoveAttachmentOpen] = useState(false);
  const [deadlineMode, setDeadlineMode] = useState<1 | 3 | 7 | "manual" | null>(
    existing ? "manual" : null,
  );
  const [manualDue, setManualDue] = useState(existing?.due || "");
  const [deadlinePreview, setDeadlinePreview] = useState<Date | null>(
    existing?.due ? new Date(existing.due) : null,
  );
  const selectAttachment = (nextFile: File) => {
    if (
      isSameFile(attachmentFile, nextFile) ||
      (!attachmentFile && nextFile.name === existing?.attachment)
    )
      return setError("File yang sama sudah dipilih.");
    const validationError = validateUploadFile(nextFile, [
      ".pdf",
      ".doc",
      ".docx",
      ".zip",
      ".ppt",
      ".pptx",
    ]);
    if (validationError) return setError(validationError);
    setAttachment(nextFile.name);
    setAttachmentFile(nextFile);
    setError("");
  };
  const attachmentDrop = useFileDrop(selectAttachment);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const courseId = String(d.get("courseId"));
    const assigned = String(d.get("assigned"));
    const publicationTime = new Date();
    if (!courses.some((course) => course.id === courseId))
      return setError("Akses ditolak. Mata kuliah tersebut tidak ditugaskan kepada Anda.");
    if (!d.get("title") || !d.get("description")) return setError("Lengkapi seluruh kolom wajib.");
    if (!existing && deadlineMode === null)
      return setError("Pilih metode batas waktu pengumpulan.");

    const due =
      !existing && typeof deadlineMode === "number"
        ? toLocalDateTimeValue(
            new Date(publicationTime.getTime() + deadlineMode * 24 * 60 * 60 * 1000),
            true,
          )
        : manualDue;
    if (!due) return setError("Tentukan tanggal dan waktu deadline.");

    const dueDate = new Date(due);
    if (Number.isNaN(dueDate.getTime())) return setError("Tanggal dan waktu deadline tidak valid.");
    if (existing) {
      if (dueDate <= new Date(assigned))
        return setError("Tenggat harus berada setelah tanggal pemberian.");
    } else if (dueDate <= publicationTime) {
      return setError("Deadline harus berada setelah waktu publikasi tugas.");
    }
    onSave({
      courseId,
      title: String(d.get("title")),
      description: String(d.get("description")),
      assigned,
      due,
      rules: String(d.get("rules")),
      attachment,
    });
  };
  return (
    <Modal title={existing ? "Edit Tugas" : "Buat Tugas Baru"} onClose={onClose}>
      <form onSubmit={submit} className="modal-form">
        <label>
          Mata kuliah
          <select
            name="courseId"
            defaultValue={existing?.courseId || courses[0]?.id || ""}
            disabled={!courses.length}
          >
            {courses.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {!courses.length && (
            <span className="field-help">
              Anda belum memiliki mata kuliah yang diampu. Silakan hubungi Admin.
            </span>
          )}
        </label>
        <label>
          Judul tugas
          <input
            name="title"
            defaultValue={existing?.title}
            placeholder="Masukkan judul tugas..."
          />
        </label>
        <label>
          Deskripsi dan instruksi
          <textarea
            name="description"
            defaultValue={existing?.description}
            placeholder="Tuliskan deskripsi dan instruksi tugas di sini..."
          />
        </label>
        {!existing && (
          <div className="quick-deadline">
            <span className="field-label">Batas Waktu Pengumpulan</span>
            <div className="quick-deadline-options">
              {[
                { value: 1 as const, label: "1 Hari" },
                { value: 3 as const, label: "3 Hari" },
                { value: 7 as const, label: "7 Hari" },
                { value: "manual" as const, label: "Atur Manual" },
              ].map((option) => (
                <button
                  type="button"
                  className={deadlineMode === option.value ? "selected" : ""}
                  aria-pressed={deadlineMode === option.value}
                  onClick={() => {
                    setDeadlineMode(option.value);
                    setError("");
                    if (typeof option.value === "number") {
                      setDeadlinePreview(new Date(Date.now() + option.value * 24 * 60 * 60 * 1000));
                    } else {
                      setDeadlinePreview(manualDue ? new Date(manualDue) : null);
                    }
                  }}
                  key={option.label}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {deadlinePreview && !Number.isNaN(deadlinePreview.getTime()) && (
              <div className="deadline-preview" data-deadline={deadlinePreview.toISOString()}>
                <strong>Deadline: {formatDeadlinePreview(deadlinePreview)}</strong>
                {deadlineMode !== "manual" && (
                  <small>Batas waktu dihitung secara otomatis sejak tugas dipublikasikan.</small>
                )}
              </div>
            )}
          </div>
        )}
        <div className={`form-grid ${!existing && deadlineMode !== "manual" ? "single" : ""}`}>
          <label>
            Tanggal pemberian
            <input
              name="assigned"
              type="date"
              defaultValue={existing?.assigned || toLocalDateValue(new Date())}
            />
          </label>
          {(existing || deadlineMode === "manual") && (
            <label>
              Tenggat
              <input
                name="due"
                type="datetime-local"
                step="1"
                value={manualDue}
                onChange={(event) => {
                  setManualDue(event.target.value);
                  const nextDeadline = new Date(event.target.value);
                  setDeadlinePreview(
                    event.target.value && !Number.isNaN(nextDeadline.getTime())
                      ? nextDeadline
                      : null,
                  );
                  setError("");
                }}
              />
            </label>
          )}
        </div>
        <label>
          Ketentuan pengumpulan
          <input
            name="rules"
            defaultValue={existing?.rules}
            placeholder="Format, ukuran, dan ketentuan lainnya"
          />
        </label>
        <div className="modal-upload-field">
          <span className="field-label">Lampiran pendukung</span>
          <div
            className={`compact-upload-zone ${attachmentDrop.isDragging ? "dragging" : ""} ${attachmentFile ? "has-file" : ""}`}
            {...attachmentDrop.dropProps}
          >
            <Icon name={attachmentFile ? "file" : "upload"} size={22} />
            <span className="upload-file-copy">
              <strong>
                {attachmentDrop.isDragging
                  ? "Lepaskan file untuk mengunggah"
                  : attachment || "Pilih lampiran pendukung"}
              </strong>
              <small>
                {attachmentFile
                  ? `${formatFileSize(attachmentFile.size)} · Siap ditambahkan`
                  : "Opsional · PDF, DOCX, ZIP, PPT, atau PPTX"}
              </small>
            </span>
            <div className="compact-upload-actions">
              <label className="secondary-btn upload-picker">
                Pilih File
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.ppt,.pptx"
                  onChange={(event) => {
                    const nextFile = event.target.files?.[0];
                    if (nextFile) selectAttachment(nextFile);
                    event.target.value = "";
                  }}
                />
              </label>
              {attachmentFile && (
                <button
                  type="button"
                  className="upload-remove"
                  onClick={() => setRemoveAttachmentOpen(true)}
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="form-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Batal
          </button>
          <button className="primary-btn" disabled={!courses.length}>
            Simpan Tugas
          </button>
        </div>
      </form>
      {removeAttachmentOpen && attachmentFile && (
        <ConfirmationDialog
          itemName={`lampiran ${attachmentFile.name}`}
          onCancel={() => setRemoveAttachmentOpen(false)}
          onConfirm={() => {
            setAttachment(existing?.attachment || "");
            setAttachmentFile(null);
            setError("");
            setRemoveAttachmentOpen(false);
            notify("Penghapusan Berhasil. Lampiran berhasil dihapus.");
          }}
        />
      )}
    </Modal>
  );
}

function SubmissionsPage({
  role,
  courses,
  assignments,
  submissions,
  setSubmissions,
  selected,
  setSelected,
  assignmentFilter,
  onBackToCourse,
  onGrade,
  notify,
}: {
  role: Role;
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
  selected: string | null;
  setSelected: (s: string | null) => void;
  assignmentFilter?: string | null;
  onBackToCourse?: () => void;
  onGrade: (s: string) => void;
  notify: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [quickGrade, setQuickGrade] = useState<number | null>(null);
  useEffect(() => {
    const currentSubmission = submissions.find((submission) => submission.id === selected);
    setQuickGrade(currentSubmission?.grade ?? null);
  }, [selected]);
  const items = submissions
    .filter((submission) =>
      role === "lecturer"
        ? assignments.some(
            (assignment) =>
              assignment.id === submission.assignmentId &&
              courses.some((course) => course.id === assignment.courseId),
          )
        : submission.nim === "2310110042",
    )
    .filter((submission) => !assignmentFilter || submission.assignmentId === assignmentFilter)
    .filter(
      (s) =>
        (status === "all" ||
          (status === "graded" ? s.grade !== undefined : s.grade === undefined)) &&
        `${s.student} ${assignments.find((a) => a.id === s.assignmentId)?.title || "Tugas"}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    );
  const detail = items.find((s) => s.id === selected);
  const filteredAssignment = assignments.find((assignment) => assignment.id === assignmentFilter);
  if (detail) {
    const a = assignments.find((x) => x.id === detail.assignmentId);
    const c = courses.find((x) => x.id === a?.courseId);
    return (
      <>
        <button className="back-link" onClick={() => setSelected(null)}>
          ← Kembali ke daftar pengumpulan
        </button>
        <PageHeading title="Detail Pengumpulan" description={`${detail.student} · ${detail.nim}`} />
        <div className="detail-layout">
          <section className="panel content-panel">
            <h2>{a?.title || "Tugas"}</h2>
            <Info label="Mata Kuliah" value={c?.name || "-"} />
            <Info label="Waktu Pengumpulan" value={fmtDate(detail.submittedAt, true)} />
            <Info label="Catatan Mahasiswa" value={detail.note || "Tidak ada catatan"} />
            <button className="file-chip" onClick={() => alert(`Simulasi membuka ${detail.file}`)}>
              <Icon name="folder" />
              <span>
                <strong>{detail.file}</strong>
                <small>Klik untuk melihat file</small>
              </span>
            </button>
          </section>
          <aside className="panel assignment-side">
            <h2>Status</h2>
            <Status label={detail.grade === undefined ? "Menunggu Penilaian" : "Sudah Dinilai"} />
            {detail.grade !== undefined && (
              <>
                <Info label="Nilai" value={`${detail.grade} / 100`} />
                <Info label="Umpan Balik" value={detail.feedback || "-"} />
              </>
            )}
            {role === "lecturer" && (
              <>
                <div className="quick-grading">
                  <h3>Penilaian Cepat</h3>
                  <p>Nilai menggunakan skala 0–100.</p>
                  <div className="quick-grade-options" aria-label="Pilihan nilai cepat">
                    {[70, 80, 90, 100].map((value) => (
                      <button
                        type="button"
                        className={quickGrade === value ? "selected" : ""}
                        onClick={() => setQuickGrade(value)}
                        aria-pressed={quickGrade === value}
                        key={value}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                  <p className="quick-grade-state">
                    {detail.grade === undefined
                      ? "Pilih nilai, lalu simpan untuk menerbitkan penilaian."
                      : `Penilaian sudah diberikan: ${detail.grade}/100. Pilih nilai lain untuk memperbarui.`}
                  </p>
                  <button
                    type="button"
                    className="primary-btn wide quick-grade-save"
                    disabled={
                      quickGrade === null ||
                      quickGrade === detail.grade ||
                      !!validateGradeValue(quickGrade)
                    }
                    onClick={() => {
                      if (quickGrade === null) return;
                      const validationError = validateGradeValue(quickGrade);
                      if (validationError) {
                        notify(validationError);
                        return;
                      }
                      const gradeToSave = quickGrade;
                      setSubmissions((current) =>
                        current.map((submission) =>
                          submission.id === detail.id
                            ? { ...submission, grade: gradeToSave }
                            : submission,
                        ),
                      );
                      notify(`Nilai ${gradeToSave} berhasil disimpan untuk ${detail.student}`);
                    }}
                  >
                    Simpan Penilaian
                  </button>
                </div>
                <button className="primary-btn wide" onClick={() => onGrade(detail.id)}>
                  {detail.grade === undefined ? "Beri Penilaian" : "Perbarui Penilaian"}
                </button>
              </>
            )}
          </aside>
        </div>
      </>
    );
  }
  return (
    <>
      {onBackToCourse && (
        <button className="back-link" onClick={onBackToCourse}>
          ← Kembali ke Detail Mata Kuliah
        </button>
      )}
      <PageHeading
        eyebrow="Rekam Aktivitas"
        title={role === "student" ? "Riwayat Pengumpulan" : "Pengumpulan Mahasiswa"}
        description={
          role === "student"
            ? "Lihat status, nilai, dan umpan balik tugas yang telah dikumpulkan."
            : filteredAssignment
              ? `Periksa pengumpulan mahasiswa untuk tugas ${filteredAssignment.title}.`
              : "Periksa seluruh hasil pengumpulan mahasiswa."
        }
      />
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={role === "student" ? "Cari tugas" : "Cari mahasiswa atau tugas"}
          />
        </div>
        <div className="filters">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Semua Status</option>
            <option value="waiting">Menunggu Penilaian</option>
            <option value="graded">Sudah Dinilai</option>
          </select>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {role === "lecturer" && <th>Mahasiswa</th>}
              <th>Tugas & Mata Kuliah</th>
              <th>Waktu Pengumpulan</th>
              <th>Status</th>
              <th>Nilai</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => {
              const a = assignments.find((x) => x.id === s.assignmentId);
              const c = courses.find((x) => x.id === a?.courseId);
              return (
                <tr key={s.id}>
                  {role === "lecturer" && (
                    <td>
                      <strong>{s.student}</strong>
                      <small>{s.nim}</small>
                    </td>
                  )}
                  <td>
                    <strong>{a?.title || "Tugas"}</strong>
                    <small>{c?.name || "Mata kuliah"}</small>
                  </td>
                  <td>{fmtDate(s.submittedAt, true)}</td>
                  <td>
                    <Status
                      label={s.grade === undefined ? "Menunggu Penilaian" : "Sudah Dinilai"}
                    />
                  </td>
                  <td>
                    <strong>{s.grade ?? "—"}</strong>
                  </td>
                  <td>
                    <button className="text-btn" onClick={() => setSelected(s.id)}>
                      Lihat Detail
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!items.length && <Empty text="Belum ada riwayat pengumpulan." />}
    </>
  );
}

function GradesPage({
  courses,
  assignments,
  submissions,
  setSubmissions,
  selected,
  setSelected,
  notify,
}: {
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
  selected: string | null;
  setSelected: (s: string | null) => void;
  notify: (s: string) => void;
}) {
  const lecturerCourseIds = courses.map((course) => course.id);
  const lecturerAssignmentIds = assignments
    .filter((assignment) => lecturerCourseIds.includes(assignment.courseId))
    .map((assignment) => assignment.id);
  const visibleSubmissions = submissions.filter((submission) =>
    lecturerAssignmentIds.includes(submission.assignmentId),
  );
  const item =
    visibleSubmissions.find((submission) => submission.id === selected) ||
    visibleSubmissions.find((submission) => submission.grade === undefined) ||
    visibleSubmissions[0];
  const [grade, setGrade] = useState(String(item?.grade ?? ""));
  const [feedback, setFeedback] = useState(item?.feedback || "");
  const [error, setError] = useState("");
  useEffect(() => {
    setGrade(String(item?.grade ?? ""));
    setFeedback(item?.feedback || "");
    setError("");
  }, [item?.id]);
  if (!item) return <Empty text="Belum ada pengumpulan untuk dinilai." />;
  const assignment = assignments.find((a) => a.id === item.assignmentId);
  return (
    <>
      <PageHeading
        eyebrow="Evaluasi Pembelajaran"
        title="Penilaian Tugas"
        description="Berikan nilai objektif dan umpan balik yang membantu mahasiswa berkembang."
      />
      <div className="grade-layout">
        <section className="panel grade-list">
          <h2>Daftar Pengumpulan</h2>
          {visibleSubmissions.map((s) => (
            <button
              key={s.id}
              className={s.id === item.id ? "active" : ""}
              onClick={() => setSelected(s.id)}
            >
              <span className="mini-avatar">
                {s.student
                  .split(" ")
                  .map((x) => x[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <span>
                <strong>{s.student}</strong>
                <small>
                  {assignments.find((assignment) => assignment.id === s.assignmentId)?.title ||
                    "Tugas"}
                </small>
              </span>
              <Status label={s.grade === undefined ? "Menunggu Penilaian" : "Sudah Dinilai"} />
            </button>
          ))}
        </section>
        <section className="panel grading-form">
          <div className="student-head">
            <span className="large-avatar">
              {item.student
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </span>
            <div>
              <h2>{item.student}</h2>
              <p>
                {item.nim} · {assignment?.title}
              </p>
            </div>
          </div>
          <button className="file-chip" onClick={() => alert(`Simulasi membuka ${item.file}`)}>
            <Icon name="folder" />
            <span>
              <strong>{item.file}</strong>
              <small>File pengumpulan mahasiswa</small>
            </span>
          </button>
          <label>
            Nilai (0–100)
            <input
              className="grade-input"
              type="number"
              min="0"
              max="100"
              value={grade}
              onChange={(e) => {
                const nextGrade = e.target.value;
                setGrade(nextGrade);
                setError(validateGradeValue(nextGrade));
              }}
              placeholder="0"
            />
          </label>
          <label>
            Umpan balik
            <textarea
              rows={5}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tuliskan apresiasi dan saran perbaikan yang spesifik..."
            />
          </label>
          {error && <div className="form-error">{error}</div>}
          <button
            className="primary-btn"
            style={{ marginTop: "16px" }}
            disabled={!!validateGradeValue(grade)}
            onClick={() => {
              const validationError = validateGradeValue(grade);
              if (validationError) return setError(validationError);
              const n = Number(grade);
              setSubmissions((x) =>
                x.map((s) => (s.id === item.id ? { ...s, grade: n, feedback } : s)),
              );
              setError("");
              notify("Penilaian berhasil disimpan dan diterbitkan");
            }}
          >
            Simpan Penilaian
          </button>
        </section>
      </div>
    </>
  );
}

function ProfilePage({
  role,
  profile,
  setProfile,
  notify,
  logout,
}: {
  role: Role;
  profile: ProfileData;
  setProfile: (profile: ProfileData) => void;
  notify: (s: string) => void;
  logout: () => void;
}) {
  const [tab, setTab] = useState<"personal" | "academic" | "security">("personal");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState("");
  const [nameRequestOpen, setNameRequestOpen] = useState(false);
  const [requestedName, setRequestedName] = useState("");
  const [requestReason, setRequestReason] = useState("");
  const [requestError, setRequestError] = useState("");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhotoOpen, setRemovePhotoOpen] = useState(false);
  const accountEmail =
    role === "student"
      ? "nadia.putri@mahasiswa.ac.id"
      : role === "lecturer"
        ? "rina.kusuma@universitas.ac.id"
        : "admin@kelashub.ac.id";
  const academicFields =
    role === "student"
      ? [
          ["NIM", "2310110042"],
          ["Nama Lengkap", profile.name],
          ["Fakultas", "Fakultas Teknik dan Informatika"],
          ["Program Studi", "Teknik Informatika"],
          ["Semester Aktif", "Semester 3"],
          ["Tahun Akademik", "2026/2027 · Ganjil"],
          ["Status Mahasiswa", "Aktif"],
        ]
      : role === "lecturer"
        ? [
            ["NIDN / NIP", "0412078502 / 198507122015041001"],
            ["Fakultas", "Fakultas Teknik dan Informatika"],
            ["Program Studi", "Teknik Informatika"],
            ["Jabatan Akademik", "Lektor"],
            ["Status Akun", "Aktif"],
          ]
        : [];

  const startEditing = () => {
    setDraft(profile);
    setPhotoFile(null);
    setError("");
    setEditing(true);
    setTab("personal");
  };
  const cancelEditing = () => {
    setDraft(profile);
    setPhotoFile(null);
    setError("");
    setEditing(false);
  };
  const saveProfile = () => {
    if (!/^[0-9+\s()-]{8,20}$/.test(draft.phone.trim()))
      return setError("Masukkan nomor telepon yang valid.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.personalEmail.trim()))
      return setError("Masukkan format email pribadi yang valid.");
    setProfile(draft);
    setPhotoFile(null);
    setEditing(false);
    setError("");
    notify("Perubahan profil berhasil disimpan");
  };
  const selectPhotoFile = (file: File) => {
    if (isSameFile(photoFile, file)) return setError("File yang sama sudah dipilih.");
    const validationError = validateUploadFile(file, [".jpg", ".jpeg", ".png"]);
    if (validationError || (file.type && !["image/png", "image/jpeg"].includes(file.type)))
      return setError(validationError || "Format file tidak didukung. Gunakan JPG atau PNG.");
    setPhotoFile(file);
    setError("");
    const reader = new FileReader();
    reader.onload = () =>
      setDraft((current) => ({ ...current, photo: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };
  const selectPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) selectPhotoFile(file);
    event.target.value = "";
  };
  const photoDrop = useFileDrop(selectPhotoFile, editing);
  const submitNameRequest = (event: FormEvent) => {
    event.preventDefault();
    if (!requestedName.trim() || !requestReason.trim())
      return setRequestError("Nama baru dan alasan perubahan wajib diisi.");
    setNameRequestOpen(false);
    setRequestedName("");
    setRequestReason("");
    setRequestError("");
    notify("Pengajuan perubahan nama telah diterima");
  };
  const submitPassword = (event: FormEvent) => {
    event.preventDefault();
    if (currentPassword !== (role === "admin" ? "admin123" : "demo123"))
      return setPasswordError("Kata sandi saat ini tidak sesuai.");
    if (newPassword.length < 8)
      return setPasswordError("Kata sandi baru harus terdiri dari minimal 8 karakter.");
    if (newPassword !== passwordConfirmation)
      return setPasswordError("Konfirmasi kata sandi baru belum sesuai.");
    setPasswordOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setPasswordConfirmation("");
    setPasswordError("");
    notify("Kata sandi berhasil diperbarui");
  };

  return (
    <>
      <PageHeading
        eyebrow="Akun Saya"
        title="Profil & Pengaturan"
        description={
          role === "admin"
            ? "Kelola informasi pribadi dan keamanan akun administrator."
            : "Kelola biodata pribadi, lihat informasi akademik, dan jaga keamanan akun Anda."
        }
      />
      <section className="panel profile-hero-card">
        <div className="profile-photo-wrap">
          {profile.photo ? (
            <img src={profile.photo} alt={`Foto profil ${profile.name}`} />
          ) : (
            <span>{profile.initials}</span>
          )}
        </div>
        <div className="profile-hero-info">
          <h2>{profile.name}</h2>
          <div className="profile-meta">
            <span>
              {role === "student" ? "Mahasiswa" : role === "lecturer" ? "Dosen" : "Admin"}
            </span>
            {role !== "admin" && <span>Teknik Informatika</span>}
            <span>
              {role === "student"
                ? "Semester 3"
                : role === "lecturer"
                  ? "Fakultas Teknik dan Informatika"
                  : "Administrator Platform"}
            </span>
          </div>
        </div>
        {!editing && (
          <button className="primary-btn profile-edit-btn" onClick={startEditing}>
            <Icon name="user" size={18} /> Edit Profil
          </button>
        )}
      </section>

      <div className="profile-tabs" role="tablist" aria-label="Bagian profil">
        <button className={tab === "personal" ? "active" : ""} onClick={() => setTab("personal")}>
          <Icon name="user" size={18} /> Informasi Pribadi
        </button>
        {role !== "admin" && (
          <button className={tab === "academic" ? "active" : ""} onClick={() => setTab("academic")}>
            <Icon name="book" size={18} /> Informasi Akademik
          </button>
        )}
        <button className={tab === "security" ? "active" : ""} onClick={() => setTab("security")}>
          <Icon name="lock" size={18} /> Keamanan Akun
        </button>
      </div>

      {tab === "personal" && (
        <section className="panel profile-section">
          <div className="profile-section-head">
            <div>
              <h2>Informasi Pribadi</h2>
              <p>Informasi yang dapat Anda kelola secara mandiri.</p>
            </div>
            {editing && (
              <div className="profile-edit-actions">
                <button className="secondary-btn" onClick={cancelEditing}>
                  Batalkan
                </button>
                <button className="primary-btn" onClick={saveProfile}>
                  Simpan Perubahan
                </button>
              </div>
            )}
          </div>
          <div
            className={`profile-photo-editor ${photoDrop.isDragging ? "dragging" : ""} ${photoFile ? "has-file" : ""}`}
            {...photoDrop.dropProps}
          >
            <div className="profile-photo-preview">
              {(editing ? draft.photo : profile.photo) ? (
                <img
                  src={(editing ? draft.photo : profile.photo) as string}
                  alt="Preview foto profil"
                />
              ) : (
                <span>{profile.initials}</span>
              )}
            </div>
            <div>
              <strong>Foto Profil</strong>
              <p>
                {photoDrop.isDragging
                  ? "Lepaskan file untuk mengunggah"
                  : "Gunakan gambar JPG atau PNG agar profil mudah dikenali."}
              </p>
              {photoFile && !photoDrop.isDragging && (
                <div className="profile-upload-file">
                  <Icon name="file" size={18} />
                  <span>
                    <strong>{photoFile.name}</strong>
                    <small>{formatFileSize(photoFile.size)}</small>
                  </span>
                  <button
                    type="button"
                    className="upload-remove"
                    onClick={() => setRemovePhotoOpen(true)}
                  >
                    Hapus
                  </button>
                </div>
              )}
              {editing && (
                <label className="secondary-btn photo-picker">
                  Ganti Foto
                  <input type="file" accept="image/png,image/jpeg" onChange={selectPhoto} />
                </label>
              )}
            </div>
          </div>
          <div className="profile-fields">
            <label>
              Nama Lengkap
              <div className="locked-field-row">
                <input value={profile.name} disabled />
                <button className="text-btn" onClick={() => setNameRequestOpen(true)}>
                  Ajukan Perubahan Nama
                </button>
              </div>
            </label>
            <label>
              Nomor Telepon
              <input
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                disabled={!editing}
                placeholder="Contoh: 0812 3456 7890"
              />
            </label>
            <label>
              Email Pribadi
              <input
                value={draft.personalEmail}
                onChange={(event) => setDraft({ ...draft, personalEmail: event.target.value })}
                disabled={!editing}
                type="email"
                placeholder="nama@email.com"
              />
            </label>
            {role === "student" ? (
              <label>
                Alamat
                <input
                  value={draft.address}
                  onChange={(event) => setDraft({ ...draft, address: event.target.value })}
                  disabled={!editing}
                  placeholder="Kota dan alamat tempat tinggal"
                />
              </label>
            ) : role === "lecturer" ? (
              <>
                <label>
                  Bidang Keahlian
                  <textarea
                    value={draft.expertise}
                    onChange={(event) => setDraft({ ...draft, expertise: event.target.value })}
                    disabled={!editing}
                    placeholder="Pisahkan setiap bidang dengan koma"
                  />
                </label>
                <label>
                  Jadwal Konsultasi
                  <input
                    value={draft.consultation}
                    onChange={(event) => setDraft({ ...draft, consultation: event.target.value })}
                    disabled={!editing}
                    placeholder="Contoh: Selasa, 13.00–15.00"
                  />
                </label>
                <label>
                  Lokasi atau Ruang Kerja
                  <input
                    value={draft.office}
                    onChange={(event) => setDraft({ ...draft, office: event.target.value })}
                    disabled={!editing}
                    placeholder="Gedung dan nomor ruang"
                  />
                </label>
              </>
            ) : (
              <label>
                Lokasi
                <input
                  value={draft.address}
                  onChange={(event) => setDraft({ ...draft, address: event.target.value })}
                  disabled={!editing}
                  placeholder="Kota atau lokasi kerja"
                />
              </label>
            )}
            <label className="span-2">
              Deskripsi Singkat / Bio
              <textarea
                value={draft.bio}
                onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
                disabled={!editing}
                rows={4}
                placeholder="Ceritakan secara singkat tentang diri Anda"
              />
            </label>
          </div>
          {error && <div className="form-error">{error}</div>}
        </section>
      )}

      {tab === "academic" && role !== "admin" && (
        <section className="panel profile-section">
          <div className="profile-section-head">
            <div>
              <h2>Informasi Akademik</h2>
              <p>Data resmi yang terhubung dengan sistem akademik universitas.</p>
            </div>
            <span className="managed-badge">
              <Icon name="lock" size={15} /> Dikelola Administrator
            </span>
          </div>
          <div className="academic-grid">
            {academicFields.map(([label, value]) => (
              <div className="academic-field" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className="admin-note">
            <Icon name="lock" size={19} />
            <p>
              Informasi akademik resmi dikelola oleh administrator. Hubungi administrator apabila
              terdapat data yang perlu diperbaiki.
            </p>
          </div>
        </section>
      )}

      {tab === "security" && (
        <section className="panel profile-section">
          <div className="profile-section-head">
            <div>
              <h2>Keamanan Akun</h2>
              <p>Kelola akses masuk dan keamanan kata sandi akun Anda.</p>
            </div>
          </div>
          <div className="security-list">
            <div>
              <span className="security-icon">
                <Icon name="mail" />
              </span>
              <div>
                <strong>Email Akun</strong>
                <p>{accountEmail}</p>
              </div>
              <span className="verified-badge">
                <Icon name="check" size={14} /> Terverifikasi
              </span>
            </div>
            <div>
              <span className="security-icon">
                <Icon name="lock" />
              </span>
              <div>
                <strong>Kata Sandi</strong>
                <p>Gunakan minimal 8 karakter dan perbarui secara berkala.</p>
              </div>
              <button className="secondary-btn" onClick={() => setPasswordOpen(true)}>
                Ganti Kata Sandi
              </button>
            </div>
          </div>
          <button className="logout-profile" onClick={logout}>
            <Icon name="logout" /> Keluar dari Akun
          </button>
        </section>
      )}

      {nameRequestOpen && (
        <Modal title="Ajukan Perubahan Nama" onClose={() => setNameRequestOpen(false)}>
          <form className="modal-form" onSubmit={submitNameRequest}>
            <p className="modal-description">
              Nama resmi hanya dapat diubah setelah mendapat persetujuan administrator.
            </p>
            <label>
              Nama Baru
              <input
                value={requestedName}
                onChange={(event) => setRequestedName(event.target.value)}
                placeholder="Masukkan nama lengkap yang benar"
              />
            </label>
            <label>
              Alasan Perubahan
              <textarea
                value={requestReason}
                onChange={(event) => setRequestReason(event.target.value)}
                placeholder="Jelaskan alasan pengajuan perubahan nama"
              />
            </label>
            {requestError && <div className="form-error">{requestError}</div>}
            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setNameRequestOpen(false)}
              >
                Batal
              </button>
              <button className="primary-btn">Kirim Pengajuan</button>
            </div>
          </form>
        </Modal>
      )}

      {passwordOpen && (
        <Modal title="Ganti Kata Sandi" onClose={() => setPasswordOpen(false)}>
          <form className="modal-form" onSubmit={submitPassword}>
            <label>
              Kata Sandi Saat Ini
              <div className="password-field">
                <input
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Masukkan kata sandi saat ini"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  aria-label={
                    showCurrentPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                >
                  <Icon name={showCurrentPassword ? "eyeOff" : "eye"} size={19} />
                </button>
              </div>
            </label>
            <label>
              Kata Sandi Baru
              <div className="password-field">
                <input
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Minimal 8 karakter"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  aria-label={showNewPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  <Icon name={showNewPassword ? "eyeOff" : "eye"} size={19} />
                </button>
              </div>
            </label>
            <label>
              Konfirmasi Kata Sandi Baru
              <div className="password-field">
                <input
                  value={passwordConfirmation}
                  onChange={(event) => setPasswordConfirmation(event.target.value)}
                  type={showPasswordConfirmation ? "text" : "password"}
                  placeholder="Masukkan kembali kata sandi baru"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                  aria-label={
                    showPasswordConfirmation
                      ? "Sembunyikan konfirmasi kata sandi"
                      : "Tampilkan konfirmasi kata sandi"
                  }
                >
                  <Icon name={showPasswordConfirmation ? "eyeOff" : "eye"} size={19} />
                </button>
              </div>
            </label>
            {passwordError && <div className="form-error">{passwordError}</div>}
            <p className="password-hint">Untuk simulasi, kata sandi saat ini adalah demo123.</p>
            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setPasswordOpen(false)}
              >
                Batal
              </button>
              <button className="primary-btn">Simpan Kata Sandi</button>
            </div>
          </form>
        </Modal>
      )}
      {removePhotoOpen && photoFile && (
        <ConfirmationDialog
          itemName={`foto ${photoFile.name}`}
          onCancel={() => setRemovePhotoOpen(false)}
          onConfirm={() => {
            setDraft((current) => ({ ...current, photo: profile.photo }));
            setPhotoFile(null);
            setError("");
            setRemovePhotoOpen(false);
            notify("Penghapusan Berhasil. Foto pilihan berhasil dihapus.");
          }}
        />
      )}
    </>
  );
}

function AdminDashboard({
  users,
  courses,
  assignments,
  submissions,
  onNavigate,
}: {
  users: UserAccount[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  onNavigate: (page: Page) => void;
}) {
  const activities = [
    ...users.slice(-2).map((user) => ({
      id: user.id,
      icon: "users",
      title: `${user.name} tercatat sebagai ${user.role === "student" ? "Mahasiswa" : "Dosen"}`,
      meta: `Pembaruan pengguna · ${fmtDate(user.updatedAt, true)}`,
    })),
    ...courses.slice(-2).map((course) => ({
      id: course.id,
      icon: "book",
      title: course.name,
      meta: `Mata kuliah ${course.archived ? "diarsipkan" : "aktif"} · ${course.code}`,
    })),
    ...submissions.slice(-2).map((submission) => ({
      id: submission.id,
      icon: "clipboard",
      title: `${submission.student} mengumpulkan tugas`,
      meta: `Aktivitas akademik · ${fmtDate(submission.submittedAt, true)}`,
    })),
  ]
    .slice(-6)
    .reverse();

  return (
    <>
      <PageHeading
        eyebrow="Administrasi Platform"
        title="Dashboard Admin"
        description="Pantau kondisi akun, mata kuliah, dan aktivitas akademik KelasHub."
      />
      <div className="stats-grid admin-stats-grid">
        <StatCard
          label="Total Mahasiswa"
          value={users.filter((user) => user.role === "student").length}
          icon="users"
          tone="blue"
          note="Akun terdaftar"
        />
        <StatCard
          label="Total Dosen"
          value={users.filter((user) => user.role === "lecturer").length}
          icon="user"
          tone="cyan"
          note="Tenaga pengajar"
        />
        <StatCard
          label="Mata Kuliah"
          value={courses.filter((course) => !course.archived).length}
          icon="book"
          tone="blue2"
          note="Kelas aktif"
        />
        <StatCard
          label="Total Tugas"
          value={assignments.length}
          icon="clipboard"
          tone="orange"
          note="Seluruh mata kuliah"
        />
        <StatCard
          label="Akun Aktif"
          value={users.filter((user) => user.active).length}
          icon="check"
          tone="green"
          note="Dapat masuk"
        />
        <StatCard
          label="Belum Aktif"
          value={users.filter((user) => !user.active).length}
          icon="lock"
          tone="gray"
          note="Akses dibatasi"
        />
      </div>
      <div className="dashboard-grid admin-dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Aktivitas terbaru</h2>
              <p>Pembaruan pengguna dan aktivitas akademik terkini</p>
            </div>
          </div>
          <div className="activity-list">
            {activities.map((activity) => (
              <div className="activity-row" key={`${activity.icon}-${activity.id}`}>
                <span className="mini-avatar">
                  <Icon name={activity.icon} size={17} />
                </span>
                <span>
                  <strong>{activity.title}</strong>
                  <small>{activity.meta}</small>
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel admin-shortcuts">
          <div className="panel-head">
            <div>
              <h2>Akses cepat</h2>
              <p>Kelola data operasional KelasHub</p>
            </div>
          </div>
          <div>
            <button onClick={() => onNavigate("users")}>
              <span>
                <Icon name="users" />
              </span>
              <strong>Kelola Pengguna</strong>
              <Icon name="arrow" size={17} />
            </button>
            <button onClick={() => onNavigate("adminCourses")}>
              <span>
                <Icon name="book" />
              </span>
              <strong>Kelola Mata Kuliah</strong>
              <Icon name="arrow" size={17} />
            </button>
            <button onClick={() => onNavigate("announcements")}>
              <span>
                <Icon name="bell" />
              </span>
              <strong>Terbitkan Pengumuman</strong>
              <Icon name="arrow" size={17} />
            </button>
            <button onClick={() => onNavigate("monitoring")}>
              <span>
                <Icon name="activity" />
              </span>
              <strong>Lihat Monitoring</strong>
              <Icon name="arrow" size={17} />
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

function AdminUsersPage({
  users,
  setUsers,
  notify,
}: {
  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  notify: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<UserAccount | null | "new">(null);
  const [detail, setDetail] = useState<UserAccount | null>(null);
  const [resetTarget, setResetTarget] = useState<UserAccount | null>(null);
  const [resetResult, setResetResult] = useState<{
    status: "success" | "error";
    userName: string;
  } | null>(null);
  const [resetting, setResetting] = useState(false);
  const [accountStatusTarget, setAccountStatusTarget] = useState<UserAccount | null>(null);
  const [accountStatusResult, setAccountStatusResult] = useState<{
    status: "success" | "error";
    userName: string;
    activated: boolean;
  } | null>(null);
  const [updatingAccountStatus, setUpdatingAccountStatus] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = users.filter(
    (user) =>
      (!normalizedQuery ||
        `${user.name} ${user.identity}`.toLowerCase().includes(normalizedQuery)) &&
      (roleFilter === "all" || user.role === roleFilter) &&
      (statusFilter === "all" || String(user.active) === statusFilter),
  );

  return (
    <>
      <PageHeading
        eyebrow="Administrasi Akun"
        title="Manajemen Pengguna"
        description="Kelola akun Mahasiswa dan Dosen tanpa mengubah data akademik terkait."
        action={
          <button className="primary-btn" onClick={() => setEditing("new")}>
            <Icon name="plus" size={18} /> Tambah Pengguna
          </button>
        }
      />
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau nomor identitas"
          />
        </div>
        <div className="filters">
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="all">Semua Role</option>
            <option value="student">Mahasiswa</option>
            <option value="lecturer">Dosen</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>
      </div>
      <p className="result-count">
        Menampilkan <strong>{filtered.length}</strong> pengguna
      </p>
      <div className="table-wrap admin-table">
        <table>
          <thead>
            <tr>
              <th>Pengguna</th>
              <th>Nomor Identitas</th>
              <th>Role</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </td>
                <td>{user.identity}</td>
                <td>{user.role === "student" ? "Mahasiswa" : "Dosen"}</td>
                <td>
                  <Status label={user.active ? "Aktif" : "Nonaktif"} />
                </td>
                <td>
                  <div className="table-actions">
                    <button className="text-btn" onClick={() => setDetail(user)}>
                      Detail
                    </button>
                    <button className="text-btn" onClick={() => setEditing(user)}>
                      Edit
                    </button>
                    <button className="text-btn" onClick={() => setAccountStatusTarget(user)}>
                      {user.active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                    <button className="text-btn" onClick={() => setResetTarget(user)}>
                      Atur Ulang Kata Sandi
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && <Empty text="Tidak ada pengguna yang sesuai dengan pencarian." />}
      {editing && (
        <UserAccountModal
          existing={editing === "new" ? undefined : editing}
          users={users}
          onClose={() => setEditing(null)}
          onSave={(user) => {
            setUsers((current) =>
              current.some((item) => item.id === user.id)
                ? current.map((item) => (item.id === user.id ? user : item))
                : [...current, user],
            );
            setEditing(null);
            notify(
              editing === "new"
                ? "Pengguna baru berhasil ditambahkan"
                : "Data pengguna berhasil diperbarui",
            );
          }}
        />
      )}
      {detail && (
        <Modal title="Detail Pengguna" onClose={() => setDetail(null)}>
          <div className="admin-detail-grid">
            <Info label="Nama Lengkap" value={detail.name} />
            <Info
              label={detail.role === "student" ? "NIM" : "NIDN / NIP"}
              value={detail.identity}
            />
            <Info label="Email" value={detail.email} />
            <Info label="Role" value={detail.role === "student" ? "Mahasiswa" : "Dosen"} />
            <Info label="Status Akun" value={detail.active ? "Aktif" : "Nonaktif"} />
            <Info label="Terakhir Diperbarui" value={fmtDate(detail.updatedAt, true)} />
          </div>
          <div className="form-actions">
            <button className="primary-btn" onClick={() => setDetail(null)}>
              Tutup
            </button>
          </div>
        </Modal>
      )}
      {resetTarget && (
        <ConfirmationDialog
          title="Konfirmasi Atur Ulang Kata Sandi"
          description={`Apakah Anda yakin ingin mengatur ulang Kata Sandi akun ${resetTarget.name}? Kata Sandi akun tersebut akan diatur ulang.`}
          confirmLabel={resetting ? "Memproses..." : "Atur Ulang Kata Sandi"}
          confirmTone="primary"
          icon="lock"
          confirmDisabled={resetting}
          onCancel={() => {
            if (!resetting) setResetTarget(null);
          }}
          onConfirm={() => {
            if (resetting) return;
            setResetting(true);
            const accountExists = users.some((user) => user.id === resetTarget.id);
            if (!accountExists) {
              setResetResult({ status: "error", userName: resetTarget.name });
              setResetTarget(null);
              setResetting(false);
              return;
            }
            setUsers((current) =>
              current.map((user) =>
                user.id === resetTarget.id
                  ? {
                      ...user,
                      password: "demo123",
                      updatedAt: new Date().toISOString(),
                    }
                  : user,
              ),
            );
            setResetResult({ status: "success", userName: resetTarget.name });
            setResetTarget(null);
            setResetting(false);
          }}
        />
      )}
      {resetResult && (
        <ConfirmationDialog
          title={
            resetResult.status === "success" ? "Ubah Kata Sandi Berhasil" : "Ubah Kata Sandi Gagal"
          }
          description={
            resetResult.status === "success"
              ? `Kata Sandi akun ${resetResult.userName} berhasil diatur ulang.`
              : "Kata Sandi akun tidak dapat diatur ulang. Silakan coba kembali."
          }
          confirmLabel="OK"
          confirmTone={resetResult.status === "success" ? "primary" : "danger"}
          icon={resetResult.status === "success" ? "check" : "close"}
          singleAction
          onCancel={() => setResetResult(null)}
          onConfirm={() => setResetResult(null)}
        />
      )}
      {accountStatusTarget && (
        <ConfirmationDialog
          title={
            accountStatusTarget.active ? "Konfirmasi Nonaktifkan Akun" : "Konfirmasi Aktifkan Akun"
          }
          description={
            accountStatusTarget.active
              ? `Apakah Anda yakin ingin menonaktifkan akun ${accountStatusTarget.name}? Pengguna tersebut tidak akan dapat menggunakan akunnya untuk masuk ke KelasHub selama akun dinonaktifkan.`
              : `Apakah Anda yakin ingin mengaktifkan kembali akun ${accountStatusTarget.name}? Pengguna tersebut akan dapat menggunakan akunnya untuk masuk ke KelasHub.`
          }
          confirmLabel={
            updatingAccountStatus
              ? "Memproses..."
              : accountStatusTarget.active
                ? "Nonaktifkan"
                : "Aktifkan"
          }
          confirmTone={accountStatusTarget.active ? "danger" : "primary"}
          icon={accountStatusTarget.active ? "close" : "check"}
          confirmDisabled={updatingAccountStatus}
          onCancel={() => {
            if (!updatingAccountStatus) setAccountStatusTarget(null);
          }}
          onConfirm={() => {
            if (updatingAccountStatus) return;
            setUpdatingAccountStatus(true);
            const currentAccount = users.find((user) => user.id === accountStatusTarget.id);
            if (!currentAccount || currentAccount.active !== accountStatusTarget.active) {
              setAccountStatusResult({
                status: "error",
                userName: accountStatusTarget.name,
                activated: !accountStatusTarget.active,
              });
              setAccountStatusTarget(null);
              setUpdatingAccountStatus(false);
              return;
            }
            const activated = !accountStatusTarget.active;
            setUsers((current) =>
              current.map((user) =>
                user.id === accountStatusTarget.id
                  ? {
                      ...user,
                      active: activated,
                      updatedAt: new Date().toISOString(),
                    }
                  : user,
              ),
            );
            setAccountStatusResult({
              status: "success",
              userName: accountStatusTarget.name,
              activated,
            });
            setAccountStatusTarget(null);
            setUpdatingAccountStatus(false);
          }}
        />
      )}
      {accountStatusResult && (
        <ConfirmationDialog
          title={
            accountStatusResult.status === "error"
              ? accountStatusResult.activated
                ? "Pengaktifan Gagal"
                : "Penonaktifan Gagal"
              : accountStatusResult.activated
                ? "Akun Berhasil Diaktifkan"
                : "Akun Berhasil Dinonaktifkan"
          }
          description={
            accountStatusResult.status === "error"
              ? `Akun tidak dapat ${accountStatusResult.activated ? "diaktifkan" : "dinonaktifkan"}. Silakan coba kembali.`
              : `Akun ${accountStatusResult.userName} berhasil ${accountStatusResult.activated ? "diaktifkan" : "dinonaktifkan"}.`
          }
          confirmLabel="OK"
          confirmTone={accountStatusResult.status === "error" ? "danger" : "primary"}
          icon={accountStatusResult.status === "error" ? "close" : "check"}
          singleAction
          onCancel={() => setAccountStatusResult(null)}
          onConfirm={() => setAccountStatusResult(null)}
        />
      )}
    </>
  );
}

function UserAccountModal({
  existing,
  users,
  onClose,
  onSave,
}: {
  existing?: UserAccount;
  users: UserAccount[];
  onClose: () => void;
  onSave: (user: UserAccount) => void;
}) {
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const identity = String(data.get("identity")).trim();
    const email = String(data.get("email")).trim().toLowerCase();
    const role = String(data.get("role")) as ManagedRole;
    const password = existing?.password || String(data.get("password"));
    if (!name || !identity || !email)
      return setError("Nama, nomor identitas, dan email wajib diisi.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Format email belum valid.");
    if (!existing && password.length < 8)
      return setError("Kata sandi awal harus terdiri dari minimal 8 karakter.");
    if (
      users.some(
        (user) =>
          user.id !== existing?.id &&
          (user.identity.toLowerCase() === identity.toLowerCase() ||
            user.email.toLowerCase() === email),
      )
    )
      return setError("Nomor identitas atau email sudah digunakan.");
    onSave({
      id: existing?.id || `u${Date.now()}`,
      name,
      identity,
      email,
      role,
      active: data.get("active") === "true",
      password,
      updatedAt: new Date().toISOString(),
    });
  };
  return (
    <Modal title={existing ? "Edit Pengguna" : "Tambah Pengguna"} onClose={onClose}>
      <form className="modal-form" onSubmit={submit}>
        <label>
          Nama Lengkap
          <input name="name" placeholder="Nama Lengkap" defaultValue={existing?.name} />
        </label>
        <div className="form-grid">
          <label>
            Role
            <select name="role" defaultValue={existing?.role || "student"}>
              <option value="student">Mahasiswa</option>
              <option value="lecturer">Dosen</option>
            </select>
          </label>
          <label>
            Status
            <select name="active" defaultValue={String(existing?.active ?? true)}>
              <option value="true">Aktif</option>
              <option value="false">Nonaktif</option>
            </select>
          </label>
        </div>
        <label>
          NIM / NIDN / NIP
          <input name="identity" placeholder="NIM / NIDN / NIP" defaultValue={existing?.identity} />
        </label>
        <label>
          Email Akun
          <input
            name="email"
            type="email"
            placeholder="Email Akun"
            defaultValue={existing?.email}
          />
        </label>
        {!existing && (
          <label>
            Kata Sandi Awal
            <input name="password" type="password" defaultValue="demo123" minLength={8} />
            <span className="field-help">
              Kredensial ini dapat digunakan untuk login dan diatur ulang oleh Admin.
            </span>
          </label>
        )}
        {error && <div className="form-error">{error}</div>}
        <div className="form-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Batal
          </button>
          <button className="primary-btn">Simpan Pengguna</button>
        </div>
      </form>
    </Modal>
  );
}

function AdminCoursesPage({
  courses,
  setCourses,
  users,
  assignments,
  submissions,
  notify,
}: {
  courses: Course[];
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
  users: UserAccount[];
  assignments: Assignment[];
  submissions: Submission[];
  notify: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Course | null | "new">(null);
  const [statusTarget, setStatusTarget] = useState<Course | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = courses.filter((course) =>
    `${course.name} ${course.code} ${course.lecturer}`.toLowerCase().includes(normalizedQuery),
  );
  return (
    <>
      <PageHeading
        eyebrow="Administrasi Akademik"
        title="Manajemen Mata Kuliah"
        description="Kelola identitas kelas, dosen pengampu, dan mahasiswa terdaftar."
        action={
          <button className="primary-btn" onClick={() => setEditing("new")}>
            <Icon name="plus" size={18} /> Tambah Mata Kuliah
          </button>
        }
      />
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kode, mata kuliah, atau dosen"
          />
        </div>
      </div>
      <div className="table-wrap admin-table">
        <table>
          <thead>
            <tr>
              <th>Mata Kuliah</th>
              <th>Dosen Pengampu</th>
              <th>Akademik</th>
              <th>Mahasiswa</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((course) => (
              <tr key={course.id}>
                <td>
                  <strong>{course.name}</strong>
                  <small>
                    {course.code} · {course.credits || 3} SKS
                  </small>
                </td>
                <td>{course.lecturer}</td>
                <td>
                  <strong>{course.program || "Teknik Informatika"}</strong>
                  <small>
                    Semester {course.semester} · {course.period} {course.year}
                  </small>
                </td>
                <td>{course.students}</td>
                <td>
                  <Status label={course.archived ? "Diarsipkan" : "Aktif"} />
                </td>
                <td>
                  <div className="table-actions">
                    <button className="text-btn" onClick={() => setEditing(course)}>
                      Edit
                    </button>
                    <button className="text-btn" onClick={() => setStatusTarget(course)}>
                      {course.archived ? "Aktifkan" : "Arsipkan"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && <Empty text="Tidak ada mata kuliah yang sesuai." />}
      {editing && (
        <CourseAdminModal
          existing={editing === "new" ? undefined : editing}
          courses={courses}
          users={users}
          onClose={() => setEditing(null)}
          onSave={(course) => {
            setCourses((current) =>
              current.some((item) => item.id === course.id)
                ? current.map((item) => (item.id === course.id ? course : item))
                : [...current, course],
            );
            setEditing(null);
            notify(
              editing === "new"
                ? "Mata kuliah baru berhasil ditambahkan"
                : "Mata kuliah berhasil diperbarui",
            );
          }}
        />
      )}
      {statusTarget && (
        <ConfirmationDialog
          title={statusTarget.archived ? "Konfirmasi Pengaktifan" : "Konfirmasi Pengarsipan"}
          description={
            statusTarget.archived
              ? `Apakah Anda yakin ingin mengaktifkan kembali mata kuliah "${statusTarget.name}"?`
              : `Apakah Anda yakin ingin mengarsipkan mata kuliah "${statusTarget.name}"? Mata kuliah tidak akan tersedia pada periode aktif.`
          }
          confirmLabel={statusTarget.archived ? "Aktifkan" : "Arsipkan"}
          onCancel={() => setStatusTarget(null)}
          onConfirm={() => {
            if (!courses.some((course) => course.id === statusTarget.id)) {
              setStatusTarget(null);
              notify("Perubahan Gagal. Data tidak dapat diperbarui. Silakan coba kembali.");
              return;
            }
            setCourses((current) =>
              current.map((course) =>
                course.id === statusTarget.id
                  ? { ...course, archived: !statusTarget.archived }
                  : course,
              ),
            );
            notify(`Mata kuliah berhasil ${statusTarget.archived ? "diaktifkan" : "diarsipkan"}`);
            setStatusTarget(null);
          }}
        />
      )}
      <p className="admin-safe-note">
        <Icon name="lock" size={17} /> Mata kuliah diarsipkan, bukan dihapus, agar{" "}
        {assignments.length} tugas dan {submissions.length} pengumpulan tetap terjaga.
      </p>
    </>
  );
}

function CourseAdminModal({
  existing,
  courses,
  users,
  onClose,
  onSave,
}: {
  existing?: Course;
  courses: Course[];
  users: UserAccount[];
  onClose: () => void;
  onSave: (course: Course) => void;
}) {
  const students = users.filter((user) => user.role === "student" && user.active);
  const lecturers = users.filter((user) => user.role === "lecturer" && user.active);
  const [selectedStudents, setSelectedStudents] = useState<string[]>(existing?.studentIds || []);
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const code = String(data.get("code")).trim().toUpperCase();
    const name = String(data.get("name")).trim();
    const lecturer = lecturers.find((user) => user.id === String(data.get("lecturerId")));
    if (!code || !name || !lecturer) return setError("Kode, nama, dan dosen pengampu wajib diisi.");
    if (
      courses.some(
        (course) => course.id !== existing?.id && course.code.toLowerCase() === code.toLowerCase(),
      )
    )
      return setError("Kode mata kuliah sudah digunakan.");
    onSave({
      id: existing?.id || `c${Date.now()}`,
      code,
      name,
      credits: Number(data.get("credits")),
      program: String(data.get("program")),
      semester: Number(data.get("semester")),
      year: String(data.get("year")),
      period: String(data.get("period")) as Course["period"],
      lecturer: lecturer.name,
      lecturerId: lecturer.id,
      students: existing && !existing.studentIds ? existing.students : selectedStudents.length,
      studentIds:
        existing && !existing.studentIds && !selectedStudents.length ? undefined : selectedStudents,
      color: existing?.color || "#2563EB",
      archived: existing?.archived || false,
    });
  };
  return (
    <Modal title={existing ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"} onClose={onClose}>
      <form className="modal-form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Kode Mata Kuliah
            <input name="code" placeholder="Kode Mata Kuliah" defaultValue={existing?.code} />
          </label>
          <label>
            Jumlah SKS
            <input
              name="credits"
              type="number"
              min="1"
              max="8"
              defaultValue={existing?.credits || 3}
            />
          </label>
        </div>
        <label>
          Nama Mata Kuliah
          <input name="name" placeholder="Nama Mata Kuliah" defaultValue={existing?.name} />
        </label>
        <label>
          Program Studi
          <input
            name="program"
            placeholder="Program Studi"
            defaultValue={existing?.program || "Teknik Informatika"}
          />
        </label>
        <div className="form-grid">
          <label>
            Semester
            <input
              name="semester"
              type="number"
              min="1"
              max="8"
              defaultValue={existing?.semester || 1}
            />
          </label>
          <label>
            Periode
            <select name="period" defaultValue={existing?.period || "Ganjil"}>
              <option>Ganjil</option>
              <option>Genap</option>
            </select>
          </label>
        </div>
        <label>
          Tahun Akademik
          <input
            name="year"
            placeholder="Tahun Akademik"
            defaultValue={existing?.year || "2026/2027"}
          />
        </label>
        <label>
          Dosen Pengampu
          <select
            name="lecturerId"
            defaultValue={
              existing?.lecturerId ||
              lecturers.find((lecturer) => lecturer.name === existing?.lecturer)?.id ||
              lecturers[0]?.id ||
              ""
            }
          >
            <option value="">Pilih dosen</option>
            {lecturers.map((lecturer) => (
              <option key={lecturer.id} value={lecturer.id}>
                {lecturer.name}
              </option>
            ))}
          </select>
        </label>
        <div className="admin-enrollment">
          <span className="field-label">Mahasiswa Terdaftar</span>
          {existing && !existing.studentIds && (
            <p>
              Data awal mencatat {existing.students} mahasiswa. Pilih daftar baru hanya jika ingin
              mengganti relasi peserta.
            </p>
          )}
          <div>
            {students.map((student) => (
              <label className="check-label" key={student.id}>
                <input
                  type="checkbox"
                  checked={selectedStudents.includes(student.id)}
                  onChange={(event) =>
                    setSelectedStudents((current) =>
                      event.target.checked
                        ? [...current, student.id]
                        : current.filter((id) => id !== student.id),
                    )
                  }
                />
                <span>
                  <strong>{student.name}</strong>
                  <small>{student.identity}</small>
                </span>
              </label>
            ))}
          </div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="form-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Batal
          </button>
          <button className="primary-btn">Simpan Mata Kuliah</button>
        </div>
      </form>
    </Modal>
  );
}

function AdminAnnouncementsPage({
  announcements,
  setAnnouncements,
  notify,
}: {
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  notify: (message: string) => void;
}) {
  const [editing, setEditing] = useState<Announcement | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  return (
    <>
      <PageHeading
        eyebrow="Komunikasi Platform"
        title="Pengumuman"
        description="Terbitkan informasi melalui Notifikasi sesuai target penerima."
        action={
          <button className="primary-btn" onClick={() => setEditing("new")}>
            <Icon name="plus" size={18} /> Buat Pengumuman
          </button>
        }
      />
      <div className="list-panel announcement-admin-list">
        {[...announcements]
          .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
          .map((announcement) => (
            <article className="assignment-row" key={announcement.id}>
              <div className="assignment-icon">
                <Icon name="bell" />
              </div>
              <div className="assignment-main">
                <span className="course-code">
                  Target:{" "}
                  {announcement.target === "all"
                    ? "Semua Pengguna"
                    : announcement.target === "student"
                      ? "Mahasiswa"
                      : "Dosen"}
                </span>
                <h3>{announcement.title}</h3>
                <p>{announcement.body}</p>
                <small>Diterbitkan {fmtDate(announcement.publishedAt, true)}</small>
              </div>
              <button className="secondary-btn" onClick={() => setEditing(announcement)}>
                Edit
              </button>
              <button className="danger-link" onClick={() => setDeleteTarget(announcement)}>
                Hapus
              </button>
            </article>
          ))}
      </div>
      {!announcements.length && <Empty text="Belum ada pengumuman yang diterbitkan." />}
      {editing && (
        <AnnouncementModal
          existing={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSave={(announcement) => {
            setAnnouncements((current) =>
              current.some((item) => item.id === announcement.id)
                ? current.map((item) => (item.id === announcement.id ? announcement : item))
                : [...current, announcement],
            );
            setEditing(null);
            notify(
              editing === "new"
                ? "Pengumuman berhasil diterbitkan ke Notifikasi"
                : "Pengumuman berhasil diperbarui",
            );
          }}
        />
      )}
      {deleteTarget && (
        <ConfirmationDialog
          itemName={`pengumuman ${deleteTarget.title}`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (!announcements.some((announcement) => announcement.id === deleteTarget.id)) {
              setDeleteTarget(null);
              notify("Penghapusan Gagal. Data tidak dapat dihapus. Silakan coba kembali.");
              return;
            }
            setAnnouncements((current) =>
              current.filter((announcement) => announcement.id !== deleteTarget.id),
            );
            setDeleteTarget(null);
            notify("Penghapusan Berhasil. Pengumuman berhasil dihapus.");
          }}
        />
      )}
    </>
  );
}

function AnnouncementModal({
  existing,
  onClose,
  onSave,
}: {
  existing?: Announcement;
  onClose: () => void;
  onSave: (announcement: Announcement) => void;
}) {
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const body = String(data.get("body")).trim();
    if (!title || !body) return setError("Judul dan isi pengumuman wajib diisi.");
    onSave({
      id: existing?.id || `announcement-${Date.now()}`,
      title,
      body,
      target: String(data.get("target")) as Announcement["target"],
      publishedAt: existing?.publishedAt || new Date().toISOString(),
    });
  };
  return (
    <Modal title={existing ? "Edit Pengumuman" : "Buat Pengumuman"} onClose={onClose}>
      <form className="modal-form" onSubmit={submit}>
        <label>
          Judul Pengumuman
          <input name="title" defaultValue={existing?.title} />
        </label>
        <label>
          Target Penerima
          <select name="target" defaultValue={existing?.target || "all"}>
            <option value="all">Semua Pengguna</option>
            <option value="student">Mahasiswa</option>
            <option value="lecturer">Dosen</option>
          </select>
        </label>
        <label>
          Isi Pengumuman
          <textarea name="body" rows={5} defaultValue={existing?.body} />
        </label>
        <p className="modal-description">
          Pengumuman akan menggunakan halaman Notifikasi yang sudah tersedia.
        </p>
        {error && <div className="form-error">{error}</div>}
        <div className="form-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Batal
          </button>
          <button className="primary-btn">{existing ? "Simpan Perubahan" : "Terbitkan"}</button>
        </div>
      </form>
    </Modal>
  );
}

type ReportScope = "lecturer" | "admin";
type ReportKind =
  | "tasks"
  | "submissions"
  | "grades"
  | "courseActivity"
  | "users"
  | "courses"
  | "academicActivity"
  | "overall";
type ReportRow = Record<string, string | number>;
type ReportColumn = { key: string; label: string };
type ReportStat = { label: string; value: string | number; icon: string; tone: string };

const reportKindLabels: Record<ReportKind, string> = {
  tasks: "Laporan Tugas",
  submissions: "Laporan Pengumpulan",
  grades: "Laporan Penilaian",
  courseActivity: "Laporan Aktivitas Mata Kuliah",
  users: "Laporan Pengguna",
  courses: "Laporan Mata Kuliah",
  academicActivity: "Laporan Aktivitas Akademik",
  overall: "Laporan Keseluruhan",
};

function isDateInReportRange(value: string, start: string, end: string) {
  const date = value.slice(0, 10);
  return (!start || date >= start) && (!end || date <= end);
}

function reportFileName(title: string, extension: "pdf" | "xlsx") {
  return `${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${new Date().toISOString().slice(0, 10)}.${extension}`;
}

async function exportReportFile({
  format,
  title,
  period,
  columns,
  rows,
  stats,
}: {
  format: "pdf" | "xlsx";
  title: string;
  period: string;
  columns: ReportColumn[];
  rows: ReportRow[];
  stats: ReportStat[];
}) {
  const generatedAt = new Date().toLocaleString("id-ID");
  if (format === "pdf") {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const landscape = columns.length > 6;
    const document = new jsPDF({
      orientation: landscape ? "landscape" : "portrait",
      unit: "mm",
      format: "a4",
    });
    document.setTextColor(37, 99, 235);
    document.setFontSize(18);
    document.text("KelasHub", 14, 16);
    document.setTextColor(15, 23, 42);
    document.setFontSize(14);
    document.text(title, 14, 25);
    document.setFontSize(9);
    document.setTextColor(100, 116, 139);
    document.text(`Dibuat: ${generatedAt}`, 14, 32);
    document.text(`Periode: ${period}`, 14, 37);
    document.text(
      `Ringkasan: ${stats.map((stat) => `${stat.label}: ${stat.value}`).join(" | ")}`,
      14,
      43,
      { maxWidth: landscape ? 260 : 180 },
    );
    autoTable(document, {
      startY: 51,
      head: [columns.map((column) => column.label)],
      body: rows.map((row) => columns.map((column) => String(row[column.key] ?? "-"))),
      styles: { fontSize: landscape ? 7 : 8, cellPadding: 2 },
      headStyles: { fillColor: [37, 99, 235], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 14, right: 14 },
    });
    document.save(reportFileName(title, "pdf"));
    return;
  }

  const XLSXModule = await import("xlsx");
  const XLSX = XLSXModule.default || XLSXModule;
  const detailRows = rows.map((row) =>
    Object.fromEntries(columns.map((column) => [column.label, row[column.key] ?? "-"])),
  );
  const workbook = XLSX.utils.book_new();
  const detailSheet = XLSX.utils.json_to_sheet(detailRows);
  detailSheet["!cols"] = columns.map((column) => ({
    wch: Math.max(
      column.label.length + 2,
      ...rows.map((row) => String(row[column.key] ?? "").length + 2),
    ),
  }));
  XLSX.utils.book_append_sheet(workbook, detailSheet, "Detail");
  const summarySheet = XLSX.utils.aoa_to_sheet([
    ["KelasHub"],
    [title],
    ["Dibuat", generatedAt],
    ["Periode", period],
    [],
    ["Ringkasan", "Nilai"],
    ...stats.map((stat) => [stat.label, stat.value]),
  ]);
  summarySheet["!cols"] = [{ wch: 28 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");
  XLSX.writeFile(workbook, reportFileName(title, "xlsx"), { compression: true });
}

function ReportsPage({
  scope,
  currentUserName,
  users,
  courses,
  assignments,
  submissions,
  notify,
  embedded = false,
}: {
  scope: ReportScope;
  currentUserName: string;
  users: UserAccount[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  notify: (message: string) => void;
  embedded?: boolean;
}) {
  const kinds: ReportKind[] =
    scope === "lecturer"
      ? ["tasks", "submissions", "grades", "courseActivity"]
      : ["users", "courses", "academicActivity", "grades", "overall"];
  const [kind, setKind] = useState<ReportKind>(kinds[0]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [lecturerFilter, setLecturerFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [exporting, setExporting] = useState<"pdf" | "xlsx" | null>(null);

  const courseMatches = (course: Course) =>
    (courseFilter === "all" || course.id === courseFilter) &&
    (lecturerFilter === "all" || course.lecturerId === lecturerFilter);
  const reportCourses = courses.filter(courseMatches);
  const reportCourseIds = reportCourses.map((course) => course.id);
  const reportAssignments = assignments.filter(
    (assignment) =>
      reportCourseIds.includes(assignment.courseId) &&
      isDateInReportRange(assignment.assigned, startDate, endDate),
  );
  const courseAssignmentIds = assignments
    .filter((assignment) => reportCourseIds.includes(assignment.courseId))
    .map((assignment) => assignment.id);
  const reportSubmissions = submissions.filter(
    (submission) =>
      courseAssignmentIds.includes(submission.assignmentId) &&
      isDateInReportRange(submission.submittedAt, startDate, endDate),
  );
  const courseById = (id: string) => courses.find((course) => course.id === id);
  const assignmentById = (id: string) => assignments.find((assignment) => assignment.id === id);
  const reportUsers: ReportRow[] = [
    ...users.map((user) => ({
      name: user.name,
      identity: user.identity,
      email: user.email,
      role: user.role === "student" ? "Mahasiswa" : "Dosen",
      status: user.active ? "Aktif" : "Nonaktif",
      updatedAt: fmtDate(user.updatedAt, true),
      updatedAtRaw: user.updatedAt,
    })),
    {
      name: "Alya Pratama",
      identity: "ADMIN",
      email: "admin@kelashub.ac.id",
      role: "Admin",
      status: "Aktif",
      updatedAt: "-",
      updatedAtRaw: "",
    },
  ].filter(
    (user) =>
      (roleFilter === "all" || user.role === roleFilter) &&
      (statusFilter === "all" || user.status === statusFilter) &&
      (!startDate && !endDate
        ? true
        : Boolean(user.updatedAtRaw) &&
          isDateInReportRange(String(user.updatedAtRaw), startDate, endDate)),
  );

  let columns: ReportColumn[] = [];
  let rows: ReportRow[] = [];
  let stats: ReportStat[] = [];

  if (kind === "tasks") {
    columns = [
      { key: "task", label: "Nama Tugas" },
      { key: "course", label: "Mata Kuliah" },
      { key: "assigned", label: "Tanggal Dibuat" },
      { key: "due", label: "Deadline" },
      { key: "status", label: "Status Tugas" },
    ];
    rows = reportAssignments.map((assignment) => {
      const status = new Date(assignment.due) < new Date() ? "Tenggat Terlewati" : "Aktif";
      return {
        task: assignment.title,
        course: courseById(assignment.courseId)?.name || "-",
        assigned: fmtDate(assignment.assigned),
        due: fmtDate(assignment.due, true),
        status,
      };
    });
    if (statusFilter !== "all") rows = rows.filter((row) => row.status === statusFilter);
    stats = [
      { label: "Total Tugas", value: rows.length, icon: "clipboard", tone: "blue" },
      {
        label: "Tugas Aktif",
        value: rows.filter((row) => row.status === "Aktif").length,
        icon: "activity",
        tone: "green",
      },
      {
        label: "Tenggat Terlewati",
        value: rows.filter((row) => row.status === "Tenggat Terlewati").length,
        icon: "history",
        tone: "yellow",
      },
      {
        label: "Mata Kuliah",
        value: new Set(rows.map((row) => row.course)).size,
        icon: "book",
        tone: "blue2",
      },
    ];
  } else if (kind === "submissions") {
    columns = [
      { key: "task", label: "Nama Tugas" },
      { key: "course", label: "Mata Kuliah" },
      { key: "students", label: "Total Mahasiswa" },
      { key: "submitted", label: "Sudah Mengumpulkan" },
      { key: "missing", label: "Belum Mengumpulkan" },
      { key: "late", label: "Terlambat" },
      { key: "status", label: "Status" },
    ];
    rows = reportAssignments.map((assignment) => {
      const course = courseById(assignment.courseId);
      const assignmentSubmissions = reportSubmissions.filter(
        (submission) => submission.assignmentId === assignment.id,
      );
      const submitted = assignmentSubmissions.length;
      const late = assignmentSubmissions.filter(
        (submission) => new Date(submission.submittedAt) > new Date(assignment.due),
      ).length;
      const missing = Math.max(0, (course?.students || 0) - submitted);
      return {
        task: assignment.title,
        course: course?.name || "-",
        students: course?.students || 0,
        submitted,
        missing,
        late,
        status: late ? "Ada Terlambat" : missing ? "Belum Lengkap" : "Lengkap",
      };
    });
    if (statusFilter !== "all") rows = rows.filter((row) => row.status === statusFilter);
    stats = [
      { label: "Total Tugas", value: rows.length, icon: "clipboard", tone: "blue" },
      {
        label: "Sudah Mengumpulkan",
        value: rows.reduce((total, row) => total + Number(row.submitted), 0),
        icon: "upload",
        tone: "cyan",
      },
      {
        label: "Belum Mengumpulkan",
        value: rows.reduce((total, row) => total + Number(row.missing), 0),
        icon: "history",
        tone: "yellow",
      },
      {
        label: "Terlambat",
        value: rows.reduce((total, row) => total + Number(row.late), 0),
        icon: "calendar",
        tone: "red",
      },
    ];
  } else if (kind === "grades") {
    columns = [
      { key: "student", label: "Nama Mahasiswa" },
      { key: "nim", label: "NIM" },
      { key: "course", label: "Mata Kuliah" },
      { key: "task", label: "Nama Tugas" },
      ...(scope === "admin" ? [{ key: "lecturer", label: "Dosen Penilai" }] : []),
      { key: "grade", label: "Nilai" },
      { key: "status", label: "Status Penilaian" },
    ];
    rows = reportSubmissions.map((submission) => {
      const assignment = assignmentById(submission.assignmentId);
      const course = courseById(assignment?.courseId || "");
      return {
        student: submission.student,
        nim: submission.nim,
        course: course?.name || "-",
        task: assignment?.title || "-",
        lecturer: course?.lecturer || "-",
        grade: submission.grade ?? "-",
        status: submission.grade === undefined ? "Menunggu Penilaian" : "Sudah Dinilai",
      };
    });
    if (statusFilter !== "all") rows = rows.filter((row) => row.status === statusFilter);
    const gradedRows = rows.filter((row) => typeof row.grade === "number");
    const average = gradedRows.length
      ? gradedRows.reduce((total, row) => total + Number(row.grade), 0) / gradedRows.length
      : 0;
    stats = [
      { label: "Total Pengumpulan", value: rows.length, icon: "upload", tone: "blue" },
      {
        label: "Sudah Dinilai",
        value: gradedRows.length,
        icon: "check",
        tone: "green",
      },
      {
        label: "Menunggu Penilaian",
        value: rows.length - gradedRows.length,
        icon: "history",
        tone: "yellow",
      },
      { label: "Nilai Rata-rata", value: average.toFixed(1), icon: "award", tone: "blue2" },
    ];
  } else if (kind === "courseActivity" || kind === "academicActivity") {
    columns = [
      { key: "course", label: "Nama Mata Kuliah" },
      ...(scope === "admin" ? [{ key: "lecturer", label: "Dosen Pengampu" }] : []),
      { key: "assignments", label: "Jumlah Tugas" },
      { key: "submissions", label: "Jumlah Pengumpulan" },
      { key: "waiting", label: "Menunggu Penilaian" },
      { key: "graded", label: "Sudah Dinilai" },
    ];
    rows = reportCourses.map((course) => {
      const courseAssignments = reportAssignments.filter(
        (assignment) => assignment.courseId === course.id,
      );
      const assignmentIds = courseAssignments.map((assignment) => assignment.id);
      const courseSubmissions = reportSubmissions.filter((submission) =>
        assignmentIds.includes(submission.assignmentId),
      );
      const waitingCount = courseSubmissions.filter(
        (submission) => submission.grade === undefined,
      ).length;
      return {
        course: course.name,
        lecturer: course.lecturer,
        assignments: courseAssignments.length,
        submissions: courseSubmissions.length,
        waiting: waitingCount,
        graded: courseSubmissions.length - waitingCount,
      };
    });
    stats = [
      { label: "Mata Kuliah", value: rows.length, icon: "book", tone: "blue" },
      {
        label: "Total Tugas",
        value: rows.reduce((total, row) => total + Number(row.assignments), 0),
        icon: "clipboard",
        tone: "blue2",
      },
      {
        label: "Pengumpulan",
        value: rows.reduce((total, row) => total + Number(row.submissions), 0),
        icon: "upload",
        tone: "cyan",
      },
      {
        label: "Menunggu Penilaian",
        value: rows.reduce((total, row) => total + Number(row.waiting), 0),
        icon: "history",
        tone: "yellow",
      },
    ];
  } else if (kind === "users") {
    columns = [
      { key: "name", label: "Nama Pengguna" },
      { key: "identity", label: "Nomor Identitas" },
      { key: "email", label: "Email" },
      { key: "role", label: "Role" },
      { key: "status", label: "Status Akun" },
      { key: "updatedAt", label: "Terakhir Diperbarui" },
    ];
    rows = reportUsers;
    stats = [
      {
        label: "Mahasiswa",
        value: rows.filter((row) => row.role === "Mahasiswa").length,
        icon: "users",
        tone: "blue",
      },
      {
        label: "Dosen",
        value: rows.filter((row) => row.role === "Dosen").length,
        icon: "book",
        tone: "blue2",
      },
      {
        label: "Admin",
        value: rows.filter((row) => row.role === "Admin").length,
        icon: "lock",
        tone: "cyan",
      },
      {
        label: "Akun Aktif",
        value: rows.filter((row) => row.status === "Aktif").length,
        icon: "check",
        tone: "green",
      },
      {
        label: "Akun Nonaktif",
        value: rows.filter((row) => row.status === "Nonaktif").length,
        icon: "history",
        tone: "red",
      },
      {
        label: "Akun Menunggu",
        value: rows.filter((row) => row.status === "Menunggu").length,
        icon: "calendar",
        tone: "yellow",
      },
    ];
  } else if (kind === "courses") {
    columns = [
      { key: "code", label: "Kode Mata Kuliah" },
      { key: "course", label: "Nama Mata Kuliah" },
      { key: "program", label: "Program Studi" },
      { key: "semester", label: "Semester" },
      { key: "lecturer", label: "Dosen Pengampu" },
      { key: "students", label: "Jumlah Mahasiswa" },
    ];
    rows = reportCourses.map((course) => ({
      code: course.code,
      course: course.name,
      program: course.program || "Teknik Informatika",
      semester: course.semester,
      lecturer: course.lecturer,
      students: course.students,
    }));
    stats = [
      { label: "Mata Kuliah", value: rows.length, icon: "book", tone: "blue" },
      {
        label: "Mahasiswa Terdaftar",
        value: rows.reduce((total, row) => total + Number(row.students), 0),
        icon: "users",
        tone: "cyan",
      },
      {
        label: "Dosen Pengampu",
        value: new Set(rows.map((row) => row.lecturer)).size,
        icon: "user",
        tone: "blue2",
      },
      {
        label: "Program Studi",
        value: new Set(rows.map((row) => row.program)).size,
        icon: "database",
        tone: "green",
      },
    ];
  } else {
    columns = [
      { key: "metric", label: "Komponen" },
      { key: "value", label: "Jumlah" },
      { key: "description", label: "Keterangan" },
    ];
    rows = [
      { metric: "Pengguna", value: users.length + 1, description: "Mahasiswa, Dosen, dan Admin" },
      {
        metric: "Mata Kuliah",
        value: reportCourses.length,
        description: "Mata kuliah sesuai filter",
      },
      {
        metric: "Tugas",
        value: reportAssignments.length,
        description: "Tugas sesuai periode dan mata kuliah",
      },
      {
        metric: "Pengumpulan",
        value: reportSubmissions.length,
        description: "Pengumpulan mahasiswa sesuai filter",
      },
      {
        metric: "Sudah Dinilai",
        value: reportSubmissions.filter((submission) => submission.grade !== undefined).length,
        description: "Pengumpulan dengan nilai",
      },
    ];
    stats = [
      { label: "Pengguna", value: users.length + 1, icon: "users", tone: "blue" },
      { label: "Mata Kuliah", value: reportCourses.length, icon: "book", tone: "blue2" },
      { label: "Tugas", value: reportAssignments.length, icon: "clipboard", tone: "cyan" },
      { label: "Pengumpulan", value: reportSubmissions.length, icon: "upload", tone: "green" },
    ];
  }

  const lecturerOptions = users.filter((user) => user.role === "lecturer");
  const statusOptions =
    kind === "tasks"
      ? ["Aktif", "Tenggat Terlewati"]
      : kind === "submissions"
        ? ["Lengkap", "Belum Lengkap", "Ada Terlambat"]
        : kind === "grades"
          ? ["Sudah Dinilai", "Menunggu Penilaian"]
          : kind === "users"
            ? ["Aktif", "Nonaktif", "Menunggu"]
            : [];
  const title = reportKindLabels[kind];
  const period =
    startDate || endDate ? `${startDate || "Awal"} s.d. ${endDate || "Sekarang"}` : "Semua periode";
  const selectReportKind = (nextKind: ReportKind) => {
    setKind(nextKind);
    setStatusFilter("all");
  };
  const runExport = async (format: "pdf" | "xlsx") => {
    if (!rows.length) {
      notify("Tidak ada data yang sesuai dengan filter untuk diekspor.");
      return;
    }
    setExporting(format);
    try {
      await exportReportFile({ format, title, period, columns, rows, stats });
      notify(`${format === "pdf" ? "PDF" : "Excel"} laporan berhasil diunduh.`);
    } catch {
      notify(`Ekspor ${format === "pdf" ? "PDF" : "Excel"} gagal. Silakan coba kembali.`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className={`report-workspace ${embedded ? "embedded" : ""}`}>
      {!embedded && (
        <PageHeading
          eyebrow="Rekapitulasi Akademik"
          title="Laporan Dosen"
          description={`Susun laporan mata kuliah yang diampu oleh ${currentUserName}.`}
        />
      )}
      {embedded && (
        <div className="report-section-heading">
          <div>
            <span className="eyebrow blue">Rekapitulasi Sistem</span>
            <h2>Laporan Admin</h2>
            <p>Susun laporan lintas pengguna dan aktivitas akademik KelasHub.</p>
          </div>
        </div>
      )}
      <section className="panel report-filter-panel">
        <div className="report-kind-switch" aria-label="Kategori laporan">
          {kinds.map((reportKind) => (
            <button
              type="button"
              className={kind === reportKind ? "active" : ""}
              onClick={() => selectReportKind(reportKind)}
              key={reportKind}
            >
              {reportKindLabels[reportKind].replace("Laporan ", "")}
            </button>
          ))}
        </div>
        <div className="report-filters">
          <label>
            Jenis laporan
            <select
              value={kind}
              onChange={(event) => selectReportKind(event.target.value as ReportKind)}
            >
              {kinds.map((reportKind) => (
                <option value={reportKind} key={reportKind}>
                  {reportKindLabels[reportKind]}
                </option>
              ))}
            </select>
          </label>
          {kind !== "users" && (
            <label>
              Mata kuliah
              <select
                value={courseFilter}
                onChange={(event) => setCourseFilter(event.target.value)}
              >
                <option value="all">Semua Mata Kuliah</option>
                {courses.map((course) => (
                  <option value={course.id} key={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {kind !== "courses" && (
            <>
              <label>
                Tanggal mulai
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </label>
              <label>
                Tanggal akhir
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>
            </>
          )}
          {!!statusOptions.length && (
            <label>
              Status
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">Semua Status</option>
                {statusOptions.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
          )}
          {scope === "admin" && kind !== "users" && (
            <label>
              Dosen pengampu
              <select
                value={lecturerFilter}
                onChange={(event) => setLecturerFilter(event.target.value)}
              >
                <option value="all">Semua Dosen</option>
                {lecturerOptions.map((lecturer) => (
                  <option value={lecturer.id} key={lecturer.id}>
                    {lecturer.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {scope === "admin" && kind === "users" && (
            <label>
              Role pengguna
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                <option value="all">Semua Role</option>
                <option>Mahasiswa</option>
                <option>Dosen</option>
                <option>Admin</option>
              </select>
            </label>
          )}
        </div>
      </section>
      <div className="report-heading-row">
        <div>
          <span className="eyebrow blue">Hasil Laporan</span>
          <h2>{title}</h2>
          <p>
            {rows.length} baris data · {period}
          </p>
        </div>
        <div className="report-export-actions">
          <button
            className="secondary-btn"
            disabled={Boolean(exporting)}
            onClick={() => runExport("pdf")}
          >
            <Icon name="file" size={17} /> {exporting === "pdf" ? "Mengekspor..." : "Ekspor PDF"}
          </button>
          <button
            className="primary-btn"
            disabled={Boolean(exporting)}
            onClick={() => runExport("xlsx")}
          >
            <Icon name="database" size={17} />{" "}
            {exporting === "xlsx" ? "Mengekspor..." : "Ekspor Excel"}
          </button>
        </div>
      </div>
      <div className="stats-grid report-stats">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            tone={stat.tone}
          />
        ))}
      </div>
      {rows.length ? (
        <div className="table-wrap report-table">
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${kind}-${index}`}>
                  {columns.map((column) => (
                    <td key={column.key}>{row[column.key] ?? "-"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty text="Tidak ada data laporan yang sesuai dengan filter." />
      )}
    </div>
  );
}

type HelpCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  guides: string[];
};
type IssueReport = {
  id: string;
  title: string;
  category: string;
  description: string;
  attachment?: string;
  createdAt: string;
  status: "Menunggu" | "Sedang Diproses" | "Selesai";
};

const helpContentByRole: Record<Role, HelpCategory[]> = {
  student: [
    {
      id: "account",
      name: "Akun dan Login",
      description: "Masuk, registrasi, password, dan profil Mahasiswa.",
      icon: "user",
      guides: [
        "Cara login ke KelasHub",
        "Cara melakukan registrasi akun Mahasiswa",
        "Cara mengatasi kesalahan login",
        "Cara mengatur ulang password",
        "Cara mengubah informasi profil",
      ],
    },
    {
      id: "courses",
      name: "Mata Kuliah",
      description: "Temukan kelas, dosen pengampu, dan tugas mata kuliah.",
      icon: "book",
      guides: [
        "Cara melihat daftar mata kuliah",
        "Cara membuka detail mata kuliah",
        "Cara melihat dosen pengampu",
        "Cara melihat tugas dari mata kuliah",
        "Cara kembali ke daftar mata kuliah",
      ],
    },
    {
      id: "assignments",
      name: "Tugas dan Pengumpulan",
      description: "Deadline, unggah file, dan status pengumpulan tugas.",
      icon: "clipboard",
      guides: [
        "Cara melihat detail tugas",
        "Cara mengetahui deadline tugas",
        "Cara mengunggah file tugas",
        "Cara menggunakan fitur Drag and Drop",
        "Cara menghapus file yang sudah dipilih",
        "Cara mengumpulkan tugas",
        "Cara mengetahui apakah tugas berhasil dikumpulkan",
        "Cara mengetahui status pengumpulan",
        "Cara melihat riwayat pengumpulan",
        "Cara mengetahui tugas yang terlambat dikumpulkan",
      ],
    },
    {
      id: "grades",
      name: "Penilaian",
      description: "Nilai, feedback Dosen, dan status penilaian.",
      icon: "award",
      guides: [
        "Cara melihat nilai tugas",
        "Cara melihat feedback dari dosen",
        "Cara mengetahui status Menunggu Penilaian",
        "Cara melihat tugas yang sudah dinilai",
      ],
    },
    {
      id: "notifications",
      name: "Notifikasi",
      description: "Pemberitahuan tugas, deadline, dan aktivitas terbaru.",
      icon: "bell",
      guides: [
        "Cara melihat notifikasi",
        "Cara membaca notifikasi",
        "Cara mengetahui adanya tugas baru",
        "Cara mengetahui perubahan deadline",
      ],
    },
  ],
  lecturer: [
    {
      id: "account",
      name: "Akun dan Profil",
      description: "Akses akun, profil, dan keamanan Dosen.",
      icon: "user",
      guides: [
        "Cara login sebagai Dosen",
        "Cara mengubah informasi profil",
        "Cara mengubah password",
        "Apa yang harus dilakukan jika akun tidak dapat diakses",
      ],
    },
    {
      id: "courses",
      name: "Mata Kuliah",
      description: "Kelas yang diampu dan daftar Mahasiswa.",
      icon: "book",
      guides: [
        "Cara melihat mata kuliah yang diampu",
        "Mengapa dosen hanya dapat melihat mata kuliah tertentu",
        "Cara melihat daftar mahasiswa",
        "Cara melihat detail mata kuliah",
        "Mengapa mata kuliah tidak muncul pada formulir Buat Tugas",
      ],
    },
    {
      id: "assignments",
      name: "Manajemen Tugas",
      description: "Buat, atur deadline, edit, dan hapus tugas.",
      icon: "clipboard",
      guides: [
        "Cara membuat tugas",
        "Cara memilih mata kuliah",
        "Cara menentukan deadline",
        "Cara menggunakan deadline instan 1 Hari, 3 Hari, dan 7 Hari",
        "Cara mengatur deadline secara manual",
        "Cara mengunggah lampiran tugas",
        "Cara mengedit tugas",
        "Cara menghapus tugas",
        "Cara melihat detail tugas",
      ],
    },
    {
      id: "submissions",
      name: "Pengumpulan Tugas",
      description: "Pantau hasil dan keterlambatan pengumpulan Mahasiswa.",
      icon: "upload",
      guides: [
        "Cara melihat tugas yang sudah dikumpulkan mahasiswa",
        "Cara membuka daftar pengumpulan mahasiswa",
        "Cara melihat file yang dikumpulkan",
        "Cara mengetahui mahasiswa yang terlambat mengumpulkan",
        "Cara melihat detail pengumpulan mahasiswa",
      ],
    },
    {
      id: "grades",
      name: "Penilaian",
      description: "Nilai cepat, nilai manual, dan feedback Mahasiswa.",
      icon: "award",
      guides: [
        "Cara memberikan nilai mahasiswa",
        "Cara menggunakan fitur Penilaian Cepat",
        "Cara memberikan nilai 70, 80, 90, dan 100",
        "Cara memasukkan nilai secara manual",
        "Mengapa nilai maksimal adalah 100",
        "Cara menyimpan penilaian",
        "Cara memberikan feedback kepada mahasiswa",
      ],
    },
    {
      id: "reports",
      name: "Laporan",
      description: "Filter dan ekspor laporan mata kuliah yang diampu.",
      icon: "file",
      guides: [
        "Cara membuka menu Laporan",
        "Cara memilih jenis laporan",
        "Cara memfilter mata kuliah dan periode",
        "Cara mengekspor laporan ke PDF",
        "Cara mengekspor laporan ke Excel",
        "Mengapa dosen hanya dapat membuat laporan untuk mata kuliah yang diampu",
      ],
    },
    {
      id: "notifications",
      name: "Notifikasi",
      description: "Pemberitahuan pengumpulan dan aktivitas akademik.",
      icon: "bell",
      guides: [
        "Cara melihat notifikasi pengumpulan tugas",
        "Cara mengetahui tugas yang menunggu penilaian",
        "Cara melihat pemberitahuan aktivitas akademik",
      ],
    },
  ],
  admin: [
    {
      id: "users",
      name: "Manajemen Akun dan Pengguna",
      description: "Kelola akun, status, dan akses pengguna.",
      icon: "users",
      guides: [
        "Cara menambahkan akun Mahasiswa",
        "Cara membuat akun Dosen",
        "Mengapa Dosen tidak dapat melakukan registrasi mandiri",
        "Cara mengedit data pengguna",
        "Cara mengaktifkan akun",
        "Cara menonaktifkan akun",
        "Cara mereset password pengguna",
        "Cara mencari dan memfilter pengguna berdasarkan role",
        "Cara melihat status akun",
      ],
    },
    {
      id: "courses",
      name: "Manajemen Mata Kuliah",
      description: "Kelola kelas, mahasiswa, dan Dosen pengampu.",
      icon: "book",
      guides: [
        "Cara menambahkan mata kuliah",
        "Cara mengedit informasi mata kuliah",
        "Cara menentukan dosen pengampu",
        "Cara mengelola mahasiswa pada mata kuliah",
        "Cara mengubah penugasan dosen pengampu",
        "Mengapa dosen hanya dapat melihat mata kuliah yang diampunya",
      ],
    },
    {
      id: "announcements",
      name: "Pengumuman",
      description: "Buat dan kelola pemberitahuan platform.",
      icon: "bell",
      guides: [
        "Cara membuat pengumuman",
        "Cara mengedit pengumuman",
        "Cara menentukan penerima pengumuman",
        "Cara menghapus pengumuman",
      ],
    },
    {
      id: "monitoring",
      name: "Monitoring",
      description: "Pantau aktivitas akademik dan pengguna.",
      icon: "activity",
      guides: [
        "Cara melihat ringkasan aktivitas akademik",
        "Cara memantau tugas dan pengumpulan",
        "Cara memantau penilaian",
        "Cara melihat aktivitas pengguna",
      ],
    },
    {
      id: "reports",
      name: "Laporan",
      description: "Susun, filter, dan ekspor laporan sistem.",
      icon: "file",
      guides: [
        "Cara membuka laporan pada Monitoring & Laporan",
        "Cara memilih kategori laporan",
        "Cara menggunakan filter laporan",
        "Cara mengekspor laporan PDF",
        "Cara mengekspor laporan Excel",
        "Cara membaca laporan aktivitas akademik",
      ],
    },
    {
      id: "security",
      name: "Pengaturan dan Keamanan",
      description: "Profil Admin, password, dan hak akses role.",
      icon: "lock",
      guides: [
        "Cara mengelola informasi akun Admin",
        "Cara mengubah password",
        "Cara mengelola status pengguna",
        "Cara memahami pembatasan hak akses setiap role",
      ],
    },
  ],
};

const helpFaqByRole: Record<Role, { question: string; answer: string }[]> = {
  student: [
    {
      question: "Mengapa file tugas saya tidak dapat diunggah?",
      answer:
        "Pastikan format file sesuai ketentuan tugas, ukurannya tidak melebihi batas, dan koneksi perangkat stabil.",
    },
    {
      question: "Bagaimana memastikan tugas sudah terkumpul?",
      answer:
        "Buka Riwayat Pengumpulan dan periksa status serta waktu pengumpulan pada tugas terkait.",
    },
    {
      question: "Mengapa nilai belum muncul?",
      answer:
        "Status Menunggu Penilaian berarti Dosen belum menerbitkan nilai untuk pengumpulan tersebut.",
    },
  ],
  lecturer: [
    {
      question: "Mengapa mata kuliah tidak muncul saat membuat tugas?",
      answer:
        "Hanya mata kuliah aktif yang ditugaskan Admin kepada akun Dosen Anda yang dapat dipilih.",
    },
    {
      question: "Apakah nilai yang sudah disimpan dapat diperbarui?",
      answer:
        "Ya. Buka kembali detail pengumpulan atau Penilaian, ubah nilai, lalu simpan kembali.",
    },
    {
      question: "Mengapa laporan tidak memuat mata kuliah Dosen lain?",
      answer:
        "Hak akses laporan mengikuti relasi ID Dosen pengampu agar data kelas lain tidak terbuka.",
    },
  ],
  admin: [
    {
      question: "Mengapa Dosen tidak dapat mendaftar mandiri?",
      answer:
        "Registrasi publik dibatasi untuk Mahasiswa. Akun Dosen dibuat dan dikelola oleh Admin.",
    },
    {
      question: "Apakah menonaktifkan akun menghapus data akademik?",
      answer:
        "Tidak. Penonaktifan hanya mencegah login dan tetap mempertahankan akun serta riwayat akademik.",
    },
    {
      question: "Apakah mata kuliah yang diarsipkan menghapus tugas?",
      answer:
        "Tidak. Pengarsipan mempertahankan tugas dan pengumpulan agar riwayat tetap tersedia.",
    },
  ],
};

function roleLabel(role: Role) {
  return role === "student" ? "Mahasiswa" : role === "lecturer" ? "Dosen" : "Admin";
}

function guideSteps(title: string, role: Role) {
  const normalized = title.toLowerCase();
  if (normalized.includes("login"))
    return [
      "Buka halaman Login KelasHub dan pilih role yang sesuai.",
      "Masukkan email atau nomor identitas serta password akun.",
      "Tekan Masuk ke KelasHub. Jika gagal, periksa kembali role dan status akun.",
    ];
  if (normalized.includes("registrasi"))
    return [
      "Pilih Daftar Akun pada halaman Login.",
      "Lengkapi nama, NIM, email, password, dan konfirmasi password.",
      "Tekan Daftar Akun setelah seluruh validasi terpenuhi.",
    ];
  if (normalized.includes("password"))
    return role === "admin"
      ? [
          "Buka Manajemen Pengguna dan cari akun tujuan.",
          "Pilih Atur Ulang Kata Sandi, lalu periksa nama pengguna pada dialog.",
          "Konfirmasikan tindakan dan tunggu pemberitahuan berhasil.",
        ]
      : [
          "Buka Profil & Pengaturan, kemudian pilih Keamanan Akun.",
          "Masukkan password saat ini dan password baru sesuai ketentuan.",
          "Konfirmasikan password baru lalu simpan perubahan.",
        ];
  if (normalized.includes("ekspor") || normalized.includes("laporan"))
    return [
      `Buka ${role === "admin" ? "Monitoring & Laporan lalu pilih tab Laporan" : "menu Laporan"}.`,
      "Pilih kategori dan atur filter mata kuliah, periode, atau status yang diperlukan.",
      "Periksa tabel, lalu pilih Ekspor PDF atau Ekspor Excel untuk mengunduh data terfilter.",
    ];
  if (normalized.includes("unggah") || normalized.includes("drag and drop"))
    return [
      "Buka formulir yang memiliki area unggah file.",
      "Klik Pilih File atau seret file ke area Drag and Drop.",
      "Periksa nama dan ukuran file sebelum menyimpan atau mengumpulkan.",
    ];
  if (normalized.includes("nilai") || normalized.includes("penilaian"))
    return role === "lecturer"
      ? [
          "Buka menu Penilaian atau detail pengumpulan Mahasiswa.",
          "Pilih nilai cepat atau masukkan nilai manual 0–100 dan tambahkan feedback.",
          "Periksa kembali lalu simpan penilaian.",
        ]
      : [
          "Buka Riwayat Pengumpulan dan pilih tugas yang ingin diperiksa.",
          "Lihat status penilaian, nilai, dan feedback yang telah diterbitkan Dosen.",
          "Jika masih Menunggu Penilaian, tunggu Dosen menerbitkan hasil.",
        ];
  if (normalized.includes("tugas") || normalized.includes("deadline"))
    return [
      `Buka ${role === "lecturer" ? "Manajemen Tugas" : "menu Tugas atau detail Mata Kuliah"}.`,
      `Pilih tugas untuk melihat ${role === "lecturer" ? "detail, deadline, dan tindakan pengelolaan" : "instruksi, lampiran, dan deadline"}.`,
      "Gunakan tombol kembali untuk mempertahankan alur navigasi sebelumnya.",
    ];
  if (normalized.includes("mata kuliah") || normalized.includes("dosen pengampu"))
    return [
      "Buka menu Mata Kuliah.",
      "Cari kelas berdasarkan nama atau kode, lalu pilih Lihat Detail.",
      "Gunakan tab yang tersedia untuk melihat ringkasan, peserta, tugas, atau pengumpulan.",
    ];
  if (normalized.includes("notifikasi") || normalized.includes("pemberitahuan"))
    return [
      "Pilih ikon lonceng atau menu Notifikasi.",
      "Buka pemberitahuan untuk membaca detail dan menuju data terkait.",
      "Gunakan Tandai Semua Dibaca jika seluruh pemberitahuan sudah diperiksa.",
    ];
  return [
    `Buka menu yang berkaitan dengan “${title}”.`,
    "Pilih data yang ingin dikelola dan periksa informasi sebelum melanjutkan.",
    "Simpan atau konfirmasikan tindakan, kemudian periksa pemberitahuan hasil.",
  ];
}

function HelpPage({ role, notify }: { role: Role; notify: (message: string) => void }) {
  const categories = helpContentByRole[role];
  const faqs = helpFaqByRole[role];
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedGuide, setSelectedGuide] = useState<{
    title: string;
    category: HelpCategory;
  } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [issueFile, setIssueFile] = useState<File | null>(null);
  const [issueValues, setIssueValues] = useState({ category: "", title: "", description: "" });
  const [issueErrors, setIssueErrors] = useState<
    Partial<Record<"category" | "title" | "description", string>>
  >({});
  const storageKey = `kelashub-issue-reports-${role}`;
  const [issues, setIssues] = useState<IssueReport[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(issues));
  }, [issues, storageKey]);

  const selectIssueFile = (file: File) => {
    const error = validateUploadFile(file, [".jpg", ".jpeg", ".png"], 5 * 1024 * 1024);
    if (error || (file.type && !["image/png", "image/jpeg"].includes(file.type))) {
      notify(error || "Lampiran harus berupa gambar JPG atau PNG.");
      return;
    }
    setIssueFile(file);
  };
  const issueDrop = useFileDrop(selectIssueFile, reportOpen);
  const normalizedQuery = query.trim().toLowerCase();
  const allGuides = categories.flatMap((category) =>
    category.guides.map((title) => ({ title, category })),
  );
  const filteredGuides = allGuides.filter(
    ({ title, category }) =>
      (!selectedCategory || category.id === selectedCategory) &&
      (!normalizedQuery ||
        `${title} ${category.name} ${category.description} ${guideSteps(title, role).join(" ")}`
          .toLowerCase()
          .includes(normalizedQuery)),
  );
  const activeCategory = categories.find((category) => category.id === selectedCategory);
  const popularGuides = allGuides.filter((_, index) =>
    role === "student" ? [0, 11, 14, 24].includes(index) : [0, 5, 10, 20].includes(index),
  );
  const closeIssueForm = () => {
    setReportOpen(false);
    setIssueFile(null);
    setIssueValues({ category: "", title: "", description: "" });
    setIssueErrors({});
  };
  const submitIssue = (event: FormEvent) => {
    event.preventDefault();
    const errors: typeof issueErrors = {};
    if (!issueValues.category) errors.category = "Kategori masalah wajib dipilih.";
    if (!issueValues.title.trim()) errors.title = "Judul masalah wajib diisi.";
    if (!issueValues.description.trim()) errors.description = "Deskripsi masalah wajib diisi.";
    setIssueErrors(errors);
    if (Object.keys(errors).length) return;
    const reference = `KH-${role.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-8)}`;
    setIssues((current) => [
      {
        id: reference,
        title: issueValues.title.trim(),
        category: issueValues.category,
        description: issueValues.description.trim(),
        attachment: issueFile?.name,
        createdAt: new Date().toISOString(),
        status: "Menunggu",
      },
      ...current,
    ]);
    closeIssueForm();
    notify(`Laporan tersimpan pada prototype dengan nomor referensi ${reference}.`);
  };

  if (selectedGuide) {
    const steps = guideSteps(selectedGuide.title, role);
    return (
      <>
        <button className="back-link" onClick={() => setSelectedGuide(null)}>
          ← Kembali ke daftar panduan
        </button>
        <section className="panel help-guide-detail">
          <span className="eyebrow blue">{selectedGuide.category.name}</span>
          <h1>{selectedGuide.title}</h1>
          <p>
            Ikuti langkah berikut sesuai hak akses {roleLabel(role)} Anda. Nama menu dapat
            menyesuaikan ukuran layar perangkat.
          </p>
          <ol>
            {steps.map((step) => (
              <li key={step}>
                <span>{steps.indexOf(step) + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          <div className="help-guide-note">
            <Icon name="help" size={19} />
            <p>
              Jika langkah ini belum menyelesaikan kendala, gunakan Laporkan Masalah dan sertakan
              screenshot yang relevan.
            </p>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow={`Bantuan ${roleLabel(role)}`}
        title="Pusat Bantuan KelasHub"
        description="Temukan panduan dan solusi untuk membantu Anda menggunakan KelasHub."
        action={
          <button className="primary-btn" onClick={() => setReportOpen(true)}>
            <Icon name="help" size={18} /> Laporkan Masalah
          </button>
        }
      />
      <div className="help-search">
        <Icon name="search" size={20} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari bantuan atau ketik pertanyaan Anda..."
        />
        {query && (
          <button onClick={() => setQuery("")} aria-label="Hapus pencarian">
            <Icon name="close" size={17} />
          </button>
        )}
      </div>
      {!normalizedQuery && !selectedCategory && (
        <>
          <section className="help-section">
            <div className="help-section-heading">
              <div>
                <h2>Kategori Bantuan</h2>
                <p>Pilih topik yang paling sesuai dengan kebutuhan Anda.</p>
              </div>
            </div>
            <div className="help-category-grid">
              {categories.map((category) => (
                <button
                  className="help-category-card"
                  onClick={() => setSelectedCategory(category.id)}
                  key={category.id}
                >
                  <span>
                    <Icon name={category.icon} size={21} />
                  </span>
                  <div>
                    <strong>{category.name}</strong>
                    <p>{category.description}</p>
                    <small>{category.guides.length} panduan</small>
                  </div>
                  <Icon name="arrow" size={17} />
                </button>
              ))}
            </div>
          </section>
          <section className="help-section">
            <div className="help-section-heading">
              <div>
                <h2>Panduan yang Sering Dicari</h2>
                <p>Akses cepat ke panduan utama untuk role Anda.</p>
              </div>
            </div>
            <div className="help-guide-list">
              {popularGuides.map((guide) => (
                <button onClick={() => setSelectedGuide(guide)} key={guide.title}>
                  <span>
                    <Icon name={guide.category.icon} size={18} />
                  </span>
                  <div>
                    <strong>{guide.title}</strong>
                    <small>{guide.category.name}</small>
                  </div>
                  <Icon name="arrow" size={17} />
                </button>
              ))}
            </div>
          </section>
        </>
      )}
      {(normalizedQuery || selectedCategory) && (
        <section className="help-section">
          <div className="help-section-heading">
            <div>
              <h2>{normalizedQuery ? "Hasil Pencarian" : activeCategory?.name}</h2>
              <p>
                {normalizedQuery
                  ? `${filteredGuides.length} panduan ditemukan untuk “${query.trim()}”.`
                  : activeCategory?.description}
              </p>
            </div>
            {selectedCategory && (
              <button className="secondary-btn" onClick={() => setSelectedCategory(null)}>
                Semua Kategori
              </button>
            )}
          </div>
          {filteredGuides.length ? (
            <div className="help-guide-list">
              {filteredGuides.map((guide) => (
                <button onClick={() => setSelectedGuide(guide)} key={guide.title}>
                  <span>
                    <Icon name={guide.category.icon} size={18} />
                  </span>
                  <div>
                    <strong>{guide.title}</strong>
                    <small>{guide.category.name}</small>
                  </div>
                  <Icon name="arrow" size={17} />
                </button>
              ))}
            </div>
          ) : (
            <div className="empty help-empty">
              <span>
                <Icon name="search" size={26} />
              </span>
              <h3>Bantuan tidak ditemukan.</h3>
              <p>Coba gunakan kata kunci yang berbeda.</p>
            </div>
          )}
        </section>
      )}
      {!normalizedQuery && (
        <section className="help-section">
          <div className="help-section-heading">
            <div>
              <h2>Pertanyaan Umum</h2>
              <p>Buka pertanyaan untuk membaca jawabannya.</p>
            </div>
          </div>
          <div className="help-faq-list">
            {faqs.map((faq, index) => (
              <div className={openFaq === index ? "open" : ""} key={faq.question}>
                <button
                  onClick={() => setOpenFaq((current) => (current === index ? null : index))}
                  aria-expanded={openFaq === index}
                >
                  <strong>{faq.question}</strong>
                  <span className="help-faq-arrow">
                    <Icon name="arrow" size={18} />
                  </span>
                </button>
                {openFaq === index && <p>{faq.answer}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
      {!!issues.length && (
        <section className="help-section">
          <div className="help-section-heading">
            <div>
              <h2>Laporan Masalah Saya</h2>
              <p>Laporan tersimpan pada perangkat ini sebagai data prototype.</p>
            </div>
          </div>
          <div className="table-wrap help-issues-table">
            <table>
              <thead>
                <tr>
                  <th>Nomor Laporan</th>
                  <th>Judul</th>
                  <th>Kategori</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue.id}>
                    <td>
                      <strong>{issue.id}</strong>
                    </td>
                    <td>{issue.title}</td>
                    <td>{issue.category}</td>
                    <td>{fmtDate(issue.createdAt, true)}</td>
                    <td>
                      <Status label={issue.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {reportOpen && (
        <Modal title="Laporkan Masalah" onClose={closeIssueForm}>
          <form className="modal-form help-issue-form" onSubmit={submitIssue} noValidate>
            <label>
              Kategori Masalah
              <select
                value={issueValues.category}
                onChange={(event) => {
                  setIssueValues((current) => ({ ...current, category: event.target.value }));
                  setIssueErrors((current) => ({ ...current, category: undefined }));
                }}
                className={issueErrors.category ? "input-error" : ""}
              >
                <option value="">Pilih kategori masalah</option>
                {[
                  "Login dan Akun",
                  "Mata Kuliah",
                  "Tugas dan Pengumpulan",
                  "Penilaian",
                  "Notifikasi",
                  "Laporan",
                  "Masalah Teknis",
                  "Lainnya",
                ].map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              {issueErrors.category && <span className="field-error">{issueErrors.category}</span>}
            </label>
            <div className="issue-category-options" aria-label="Pilihan cepat kategori masalah">
              {[
                "Login dan Akun",
                "Mata Kuliah",
                "Tugas dan Pengumpulan",
                "Penilaian",
                "Notifikasi",
                "Laporan",
                "Masalah Teknis",
                "Lainnya",
              ].map((category) => (
                <button
                  type="button"
                  className={issueValues.category === category ? "active" : ""}
                  onClick={() => {
                    setIssueValues((current) => ({ ...current, category }));
                    setIssueErrors((current) => ({ ...current, category: undefined }));
                  }}
                  key={category}
                >
                  {category}
                </button>
              ))}
            </div>
            <label>
              Judul Masalah
              <input
                value={issueValues.title}
                onChange={(event) => {
                  setIssueValues((current) => ({ ...current, title: event.target.value }));
                  setIssueErrors((current) => ({ ...current, title: undefined }));
                }}
                className={issueErrors.title ? "input-error" : ""}
                placeholder="Ringkas masalah yang Anda alami"
              />
              {issueErrors.title && <span className="field-error">{issueErrors.title}</span>}
            </label>
            <label>
              Deskripsi Masalah
              <textarea
                value={issueValues.description}
                onChange={(event) => {
                  setIssueValues((current) => ({ ...current, description: event.target.value }));
                  setIssueErrors((current) => ({ ...current, description: undefined }));
                }}
                className={issueErrors.description ? "input-error" : ""}
                placeholder="Jelaskan langkah, kondisi, dan pesan kesalahan yang terlihat"
              />
              {issueErrors.description && (
                <span className="field-error">{issueErrors.description}</span>
              )}
            </label>
            <div
              className={`compact-upload-zone help-screenshot-upload ${issueDrop.isDragging ? "dragging" : ""} ${issueFile ? "has-file" : ""}`}
              {...issueDrop.dropProps}
            >
              <Icon name={issueFile ? "file" : "upload"} size={23} />
              <span className="upload-file-copy">
                <strong>
                  {issueDrop.isDragging
                    ? "Lepaskan screenshot di sini"
                    : issueFile?.name || "Lampiran Screenshot"}
                </strong>
                <small>Opsional · JPG atau PNG · Maksimal 5 MB</small>
              </span>
              <label className="secondary-btn upload-picker">
                Pilih Gambar
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) selectIssueFile(file);
                    event.target.value = "";
                  }}
                />
              </label>
              {issueFile && (
                <button type="button" className="upload-remove" onClick={() => setIssueFile(null)}>
                  Hapus
                </button>
              )}
            </div>
            <p className="modal-description">
              Laporan disimpan pada prototype di perangkat ini dan belum dikirim ke petugas.
            </p>
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={closeIssueForm}>
                Batal
              </button>
              <button className="primary-btn">Kirim Laporan</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function AdminMonitoring({
  users,
  courses,
  assignments,
  submissions,
  notify,
}: {
  users: UserAccount[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  notify: (message: string) => void;
}) {
  const [tab, setTab] = useState<"monitoring" | "reports">("monitoring");
  const activeCourses = courses.filter((course) => !course.archived);
  const waiting = submissions.filter((submission) => submission.grade === undefined).length;
  return (
    <>
      <PageHeading
        eyebrow="Pemantauan Akademik"
        title="Monitoring & Laporan"
        description="Pantau aktivitas akademik dan susun laporan lintas data KelasHub."
      />
      <div className="tabs report-tabs">
        <button
          className={tab === "monitoring" ? "active" : ""}
          onClick={() => setTab("monitoring")}
        >
          Monitoring
        </button>
        <button className={tab === "reports" ? "active" : ""} onClick={() => setTab("reports")}>
          Laporan
        </button>
      </div>
      {tab === "monitoring" ? (
        <>
          <div className="stats-grid admin-monitor-stats">
            <StatCard
              label="Mata Kuliah Aktif"
              value={activeCourses.length}
              icon="book"
              tone="blue"
            />
            <StatCard
              label="Total Tugas"
              value={assignments.length}
              icon="clipboard"
              tone="blue2"
            />
            <StatCard label="Pengumpulan" value={submissions.length} icon="upload" tone="cyan" />
            <StatCard label="Menunggu Penilaian" value={waiting} icon="history" tone="yellow" />
            <StatCard
              label="Sudah Dinilai"
              value={submissions.length - waiting}
              icon="check"
              tone="green"
            />
          </div>
          <div className="table-wrap admin-table">
            <table>
              <thead>
                <tr>
                  <th>Mata Kuliah</th>
                  <th>Dosen</th>
                  <th>Tugas</th>
                  <th>Pengumpulan</th>
                  <th>Menunggu</th>
                  <th>Dinilai</th>
                </tr>
              </thead>
              <tbody>
                {activeCourses.map((course) => {
                  const courseAssignments = assignments.filter(
                    (assignment) => assignment.courseId === course.id,
                  );
                  const assignmentIds = courseAssignments.map((assignment) => assignment.id);
                  const courseSubmissions = submissions.filter((submission) =>
                    assignmentIds.includes(submission.assignmentId),
                  );
                  const courseWaiting = courseSubmissions.filter(
                    (submission) => submission.grade === undefined,
                  ).length;
                  return (
                    <tr key={course.id}>
                      <td>
                        <strong>{course.name}</strong>
                        <small>{course.code}</small>
                      </td>
                      <td>{course.lecturer}</td>
                      <td>{courseAssignments.length}</td>
                      <td>{courseSubmissions.length}</td>
                      <td>
                        <Status label={`${courseWaiting} Menunggu`} />
                      </td>
                      <td>
                        <Status
                          label={`${courseSubmissions.length - courseWaiting} Sudah Dinilai`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="admin-safe-note">
            <Icon name="lock" size={17} /> Admin hanya dapat memantau. Penilaian dan feedback tetap
            dikelola oleh Dosen.
          </p>
        </>
      ) : (
        <ReportsPage
          scope="admin"
          currentUserName="Admin KelasHub"
          users={users}
          courses={courses}
          assignments={assignments}
          submissions={submissions}
          notify={notify}
          embedded
        />
      )}
    </>
  );
}

function NotificationPreview({
  notifications,
  unreadCount,
  onClose,
  onOpen,
  onViewAll,
}: {
  notifications: NotificationData[];
  unreadCount: number;
  onClose: () => void;
  onOpen: (notification: NotificationData) => void;
  onViewAll: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const onCloseRef = useRef(onClose);
  const notificationKey = notifications.map((notification) => notification.id).join("|");

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    setIsClosing(false);
    if (isHovered) return;

    let closeTimer: number | undefined;
    const displayTimer = window.setTimeout(() => {
      setIsClosing(true);
      closeTimer = window.setTimeout(() => onCloseRef.current(), 240);
    }, 5000);

    return () => {
      window.clearTimeout(displayTimer);
      if (closeTimer) window.clearTimeout(closeTimer);
    };
  }, [isHovered, notificationKey]);

  return (
    <section
      className={`notification-preview ${isClosing ? "closing" : ""}`}
      aria-label="Notifikasi baru"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="notification-preview-head">
        <div>
          <h2>Notifikasi Baru</h2>
          <span>{unreadCount} belum dibaca</span>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Tutup preview notifikasi">
          <Icon name="close" size={19} />
        </button>
      </div>
      <div className="notification-preview-list">
        {notifications.slice(0, 3).map((notification) => (
          <button key={notification.id} onClick={() => onOpen(notification)}>
            <span className="notification-type-icon">
              <Icon name={notification.icon} size={18} />
            </span>
            <span>
              <strong>{notification.title}</strong>
              <p>{notification.body}</p>
              <small>{notification.date}</small>
            </span>
          </button>
        ))}
      </div>
      <button className="notification-view-all" onClick={onViewAll}>
        Lihat Semua Notifikasi <Icon name="arrow" size={16} />
      </button>
    </section>
  );
}

function NotificationsPage({
  notifications,
  readIds,
  onOpen,
  onMarkAll,
}: {
  notifications: NotificationData[];
  readIds: string[];
  onOpen: (notification: NotificationData) => void;
  onMarkAll: () => void;
}) {
  const [tab, setTab] = useState<"all" | "unread" | "read">("all");
  const unreadCount = notifications.filter(
    (notification) => !readIds.includes(notification.id),
  ).length;
  const visibleNotifications = [...notifications]
    .filter((notification) =>
      tab === "unread"
        ? !readIds.includes(notification.id)
        : tab === "read"
          ? readIds.includes(notification.id)
          : true,
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <PageHeading
        eyebrow="Aktivitas Terbaru"
        title="Notifikasi"
        description="Lihat semua pemberitahuan dan aktivitas terbaru Anda."
        action={
          <div className="notification-page-actions">
            <span>{unreadCount} belum dibaca</span>
            {!!unreadCount && (
              <button className="secondary-btn" onClick={onMarkAll}>
                <Icon name="check" size={17} /> Tandai Semua Dibaca
              </button>
            )}
          </div>
        }
      />
      <div className="notification-tabs" role="tablist" aria-label="Filter notifikasi">
        <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
          Semua <span>{notifications.length}</span>
        </button>
        <button className={tab === "unread" ? "active" : ""} onClick={() => setTab("unread")}>
          Belum Dibaca <span>{unreadCount}</span>
        </button>
        <button className={tab === "read" ? "active" : ""} onClick={() => setTab("read")}>
          Sudah Dibaca <span>{notifications.length - unreadCount}</span>
        </button>
      </div>
      {visibleNotifications.length ? (
        <section className="notification-page-list">
          {visibleNotifications.map((notification) => {
            const unread = !readIds.includes(notification.id);
            return (
              <button
                className={unread ? "unread" : ""}
                key={notification.id}
                onClick={() => onOpen(notification)}
              >
                <span className="notification-type-icon">
                  <Icon name={notification.icon} size={20} />
                </span>
                <span className="notification-content">
                  <span className="notification-title-row">
                    <strong>{notification.title}</strong>
                    {unread && <i aria-label="Belum dibaca" />}
                  </span>
                  <p>{notification.body}</p>
                  <small>{notification.date}</small>
                </span>
                <Icon name="arrow" size={18} />
              </button>
            );
          })}
        </section>
      ) : (
        <div className="notification-empty">
          <span>
            <Icon name="bell" size={27} />
          </span>
          <h3>Tidak ada notifikasi.</h3>
          <p>Belum ada pemberitahuan pada kategori ini.</p>
        </div>
      )}
    </>
  );
}

function LogoutDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div
      className="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-dialog-title"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onCancel();
      }}
    >
      <section className="logout-dialog">
        <span className="logout-dialog-icon">
          <Icon name="logout" size={24} />
        </span>
        <h2 id="logout-dialog-title">Keluar dari Akun?</h2>
        <p>Apakah Anda yakin ingin keluar dari akun?</p>
        <div className="logout-dialog-actions">
          <button className="secondary-btn" onClick={onCancel}>
            Batal
          </button>
          <button className="logout-confirm-btn" onClick={onConfirm}>
            <Icon name="logout" size={17} /> Keluar
          </button>
        </div>
      </section>
    </div>
  );
}

function ConfirmationDialog({
  title = "Konfirmasi Penghapusan",
  itemName,
  description,
  cancelLabel = "Batal",
  confirmLabel = "Hapus",
  confirmTone = "danger",
  icon,
  confirmDisabled = false,
  singleAction = false,
  onCancel,
  onConfirm,
}: {
  title?: string;
  itemName?: string;
  description?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  confirmTone?: "danger" | "primary";
  icon?: string;
  confirmDisabled?: boolean;
  singleAction?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-dialog-title"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onCancel();
      }}
    >
      <section className="logout-dialog">
        <span className={`logout-dialog-icon ${confirmTone === "primary" ? "primary" : "delete"}`}>
          <Icon name={icon || (confirmTone === "primary" ? "lock" : "close")} size={24} />
        </span>
        <h2 id="confirmation-dialog-title">{title}</h2>
        <p>
          {description ||
            `Apakah Anda yakin ingin menghapus "${itemName}"? Tindakan ini tidak dapat dibatalkan.`}
        </p>
        <div className={`logout-dialog-actions ${singleAction ? "single" : ""}`}>
          {!singleAction && (
            <button className="secondary-btn" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button
            className={`logout-confirm-btn ${confirmTone === "primary" ? "primary" : ""}`}
            onClick={onConfirm}
            disabled={confirmDisabled}
          >
            <Icon name={icon || (confirmTone === "primary" ? "lock" : "close")} size={17} />{" "}
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Status({ label }: { label: string }) {
  const normalizedLabel = label.trim().toLowerCase();
  const cls =
    normalizedLabel === "aktif"
      ? "active"
      : normalizedLabel === "nonaktif"
        ? "inactive"
        : normalizedLabel === "selesai"
          ? "success"
          : normalizedLabel === "sedang diproses"
            ? "processing"
            : normalizedLabel.includes("menunggu")
              ? "pending"
              : label.includes("Dinilai")
                ? "success"
                : label.includes("Terlambat")
                  ? "error"
                  : "info";
  return <span className={`status ${cls}`}>{label}</span>;
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="info">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="empty">
      <span>
        <Icon name="search" size={26} />
      </span>
      <h3>Tidak ada data</h3>
      <p>{text}</p>
    </div>
  );
}
function SimpleItems({
  items,
  onItemClick,
}: {
  items: { id?: string; title: string; meta: string }[];
  onItemClick?: (item: { id?: string; title: string; meta: string }) => void;
}) {
  return items.length ? (
    <div className={`simple-list ${onItemClick ? "interactive" : ""}`}>
      {items.map((item, index) => {
        const content = (
          <>
            <span>
              <Icon name="folder" />
            </span>
            <div>
              <strong>{item.title}</strong>
              <small>{item.meta}</small>
            </div>
          </>
        );
        return onItemClick ? (
          <button key={item.id || index} onClick={() => onItemClick(item)}>
            {content}
          </button>
        ) : (
          <div key={item.id || index}>{content}</div>
        );
      })}
    </div>
  ) : (
    <Empty text="Belum ada data pada bagian ini." />
  );
}

export default App;
