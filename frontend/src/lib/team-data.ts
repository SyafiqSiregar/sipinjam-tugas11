import type { TeamMember } from "@/types/sipinjam"

export const PROJECT_META = {
  appName: "SIPINJAM",
  appSubtitle: "Sistem Peminjaman Ruang Kampus",
  courseCode: "CAK3EAB3",
  courseName: "Komputasi Awan dan Terdistribusi",
  assignment: "Tugas 12 — Platform as a Service (PaaS Vercel)",
  groupName: "Kelompok Bebas",
  className: "IF-48-07",
  lecturer: "ISB",
  program: "S1 Informatika, Fakultas Informatika",
  university: "Universitas Telkom, Bandung",
  year: "2026",
  repoUrl: "https://github.com/SyafiqSiregar/sipinjam-tugas11",
} as const

export interface EnrichedTeamMember extends TeamMember {
  avatarSrc?: string
  kategori: "frontend" | "cloud" | "analisis"
  badgeVariant: "blue" | "teal" | "purple" | "orange"
  tokenColor: "blue" | "teal" | "purple" | "orange"
  divisi: string
  skills: string[]
  ringkasan: string
}

export const TEAM_MEMBERS: EnrichedTeamMember[] = [
  {
    id: "M01",
    nama: "Syafiq Yusuf Ikhsan W.S",
    nim: "103012400284",
    initials: "SY",
    avatarSrc: "/team/syafiq.jpg",
    peran: "Front-End Architect & PaaS Deployment",
    divisi: "Front-End & PaaS",
    kategori: "frontend",
    badgeVariant: "blue",
    tokenColor: "blue",
    fokus: "UI/UX Redesign, Dashboard shadcn/ui, Deploy Vercel",
    ringkasan:
      "Memimpin perancangan sistem desain, implementasi dashboard interaktif React + shadcn/ui + Astryx, dan integrasi deployment otomatis Vercel PaaS.",
    skills: ["React + Vite", "shadcn/ui", "Astryx UI", "Vercel PaaS"],
    kontribusi: [
      "Merombak antarmuka SIPINJAM menggunakan React, Vite, Tailwind v4, shadcn/ui, dan Astryx",
      "Membangun halaman Overview Dashboard, grafik kapasitas, dan halaman Profil Anggota",
      "Mengelola integrasi GitHub dan deployment produksi pada layanan PaaS Vercel",
    ],
  },
  {
    id: "M02",
    nama: "Hafattan Delvis",
    nim: "103012400057",
    initials: "HD",
    avatarSrc: "/team/hafattan.jpg",
    peran: "Cloud Infrastructure & Security Engineer",
    divisi: "Cloud & Security",
    kategori: "cloud",
    badgeVariant: "teal",
    tokenColor: "teal",
    fokus: "AWS EC2 IaaS, Vercel Firewall & Build/Runtime Logs",
    ringkasan:
      "Bertanggung jawab atas konfigurasi server Linux AWS EC2, pemantauan skrip Bash, serta analisis lapisan keamanan Vercel Firewall dan log eksekusi.",
    skills: ["AWS EC2", "Vercel Firewall", "Build Logs", "Bash Linux"],
    kontribusi: [
      "Mengonfigurasi instance Linux AWS EC2 serta skrip monitoring kesehatan sistem",
      "Menganalisis fitur Vercel Firewall, Build Logs, Runtime Logs, dan Domains",
      "Menyusun analisis risiko keamanan PaaS tanpa perlindungan Firewall",
    ],
  },
  {
    id: "M03",
    nama: "Raisya Latifah Nadjla",
    nim: "103012400069",
    initials: "RL",
    avatarSrc: "/team/raisya.jpg",
    peran: "System Analyst & Observability Lead",
    divisi: "Sistem & Observability",
    kategori: "analisis",
    badgeVariant: "purple",
    tokenColor: "purple",
    fokus: "Alur Peminjaman, Validasi Slot, Observability & Analytics",
    ringkasan:
      "Merancang alur anti-bentrok slot ruangan, memetakan kebutuhan observabilitas trafik Vercel, serta menguji keandalan akses publik aplikasi.",
    skills: ["Slot Validation", "Observability", "Web Analytics", "QA Live"],
    kontribusi: [
      "Merancang spesifikasi alur pengecekan slot jam dan pencegahan jadwal bentrok",
      "Menganalisis pemanfaatan tab Observability, Analytics, dan Environment di Vercel",
      "Memverifikasi kesesuaian fungsionalitas front-end pada domain publik Vercel",
    ],
  },
  {
    id: "M04",
    nama: "Putra Nirbana Sabilillah",
    nim: "103012400136",
    initials: "PN",
    avatarSrc: "/team/putra.jpg",
    peran: "Cloud Architecture & Strategy Analyst",
    divisi: "Arsitektur Cloud",
    kategori: "cloud",
    badgeVariant: "orange",
    tokenColor: "orange",
    fokus: "Arsitektur Three-Tier Multi-AZ, Evaluasi PaaS vs IaaS",
    ringkasan:
      "Menyusun rancangan arsitektur cloud skala kampus (Three-Tier Multi-AZ) dan evaluasi mendalam pemilihan layanan PaaS dibanding IaaS.",
    skills: ["Three-Tier AWS", "PaaS vs IaaS", "Multi-AZ", "Dokumentasi"],
    kontribusi: [
      "Menyusun evaluasi komparatif layanan PaaS dan IaaS bagi pengembang cloud",
      "Merumuskan justifikasi pemilihan IaaS berdasarkan kontrol OS, legacy, dan kepatuhan",
      "Menyusun dokumentasi teknis dan paket arsip kode deployment Tugas 12",
    ],
  },
]
