# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui (front-end PaaS deploy on Vercel), paired with Python stdlib HTTP REST API (`sipinjam/backend/server.py`) for local development and automatic in-memory browser fallback when hosted live on Vercel.

## Users

- **Mahasiswa & Dosen (Telkom University):** Check room availability by building/date/time slot, submit booking requests, and track or cancel their own submissions.
- **Admin Sarpras:** Manage campus rooms (CRUD), review pending booking requests (approve/reject with automatic conflict prevention and room status sync), and manage user accounts.
- **Dosen / Penguji Mata Kuliah Komputasi Awan (Tugas 12 PaaS):** Inspect live Vercel deployment, verify web design quality, test interactive booking flows, and view the mandatory **Profil Anggota Kelompok** page.

## Product Purpose

SIPINJAM (Sistem Peminjaman Ruang Kampus) streamlines campus room discovery, conflict-free schedule booking, and administrative approval in a single operational interface that deploys cleanly to PaaS (Vercel) while remaining compatible with the course's Python HTTP REST API.

## Positioning

A focused institutional room-operations workspace built for fast slot verification and clear administrative approval, combining zero-conflict time-slot validation (HTTP 409) with seamless hybrid operation (live Python REST API locally, full interactive demo store on Vercel PaaS).

## Operating Context

- Academic course project: **CAK3EAB3 Komputasi Awan dan Terdistribusi**, Kelas **IF-48-07**, Kelompok **Bebas**, Dosen **ISB**, Program Studi S1 Informatika, Fakultas Informatika, Universitas Telkom.
- Deployed as a static SPA on **Vercel** (`Root Directory: frontend`) for Tugas 12, with source code also packaged as a `.zip` archive.
- Used primarily on laptop/desktop browsers during lectures, labs, and administrative work, plus mobile browsers (375px) for quick schedule checks.

## Capabilities and Constraints

- **Confirmed features:** Login & Register (`/auth/login`, `/auth/register`), Overview Dashboard (KPI + room capacity/utilization chart + quick approval queue), Room Directory & CRUD (`/rooms`), Booking Submission with interactive time-slot availability check (`08:00-10:00`, `10:00-12:00`, `13:00-15:00`, `15:00-17:00`, HTTP 409 conflict prevention) & approval workflow (`/bookings`), User Management (`/users`, Admin only), and **Profil Anggota Kelompok** (accessible both before and after login).
- **Constraint:** No external database (in-memory dict on Python server; localStorage mirror in Vercel live demo mode).
- **Language:** Indonesian (`id`) operational UI copy throughout.

## Brand Commitments

- Name: **SIPINJAM** (Sistem Peminjaman Ruang Kampus).
- Restrained institutional aesthetic anchored in Academic Navy (`#1E3A5F`) with light/dark semantic token parity and clean `Plus Jakarta Sans` + `JetBrains Mono` typography.

## Evidence on Hand

- Seeded campus rooms: `R01` Lab Komputasi Awan (Gedung TULT Lt. 6, 40), `R02` Ruang Seminar A (Gedung Tokong Nanas Lt. 2, 80), `R03` Ruang Diskusi 3 (Gedung Cacuk Sudarijanto Lt. 1, 12), `R04` Aula Gedung Tel-U (Gedung Manterawu Lt. 1, 200).
- Seeded demo accounts: `budi@telkomuniversity.ac.id` (Mahasiswa), `sari@telkomuniversity.ac.id` (Dosen), `admin@telkomuniversity.ac.id` (Admin).
- Verified team members: Syafiq Yusuf Ikhsan W.S (`103012400284`), Hafattan Delvis (`103012400057`), Raisya Latifah Nadjla (`103012400069`), Putra Nirbana Sabilillah (`103012400136`).

## Product Principles

1. **Operate clarity over decoration:** Dense schedules and approvals stay scannable, predictable, and keyboard-accessible.
2. **Prevent errors before submission:** Show occupied vs available time slots clearly and confirm destructive actions.
3. **Honest connection state:** Clearly distinguish live local Python API mode from Vercel demo fallback mode.
4. **Immediate evaluator access:** Make both demo credentials and the mandatory Team Profile page reachable within one click.

## Accessibility & Inclusion

- Minimum 4.5:1 text contrast in both light and dark themes.
- Status never communicated by color alone (explicit text badges and slot state labels).
- Keyboard navigable dialogs, tables, tabs, and forms with visible focus indicators and `prefers-reduced-motion` support.
