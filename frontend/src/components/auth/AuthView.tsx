import { useEffect, useRef, useState } from "react"
import { cn } from "cn"
import {
  AlertCircleIcon,
  ArrowRightIcon,
  Building2Icon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  MapPinIcon,
  MoonIcon,
  ShieldCheckIcon,
  SunIcon,
  UsersIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { DataModeBadge } from "@/components/shared/StatusBadges"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { sipinjamApi } from "@/lib/api"
import { PROJECT_META, TEAM_MEMBERS } from "@/lib/team-data"
import type { DataMode, User, UserRole } from "@/types/sipinjam"

interface AuthViewProps {
  dataMode: DataMode
  onAuthenticated: (user: User, isNewAccount?: boolean) => void
  onOpenTeamProfile: () => void
}

const DEMO_ACCOUNTS = [
  {
    key: "admin",
    label: "Admin",
    fullName: "Admin Sarpras",
    email: "admin@telkomuniversity.ac.id",
    password: "admin123",
    hint: "Akses penuh: kelola ruangan, setujui/tolak peminjaman, dan kelola akun pengguna.",
  },
  {
    key: "mahasiswa",
    label: "Mahasiswa",
    fullName: "Budi Santoso",
    email: "budi@telkomuniversity.ac.id",
    password: "password123",
    hint: "Cek ketersediaan slot jam, ajukan peminjaman ruang, dan pantau status pengajuan.",
  },
  {
    key: "dosen",
    label: "Dosen",
    fullName: "Dr. Sari Wijaya",
    email: "sari@telkomuniversity.ac.id",
    password: "password123",
    hint: "Ajukan ruang seminar/praktikum dan cek jadwal bebas bentrok secara instan.",
  },
] as const

const LIVE_ROOM_SHOWCASE = [
  {
    id: "R01",
    name: "Lab Komputasi Awan",
    location: "Gedung TULT Lt. 6",
    capacity: "40 kursi",
    slot: "10:00 - 12:00",
    status: "tersedia" as const,
    note: "Siap untuk praktikum & sesi cloud",
  },
  {
    id: "R02",
    name: "Ruang Seminar A",
    location: "Gedung Tokong Nanas Lt. 2",
    capacity: "80 kursi",
    slot: "13:00 - 15:00",
    status: "tersedia" as const,
    note: "Ideal untuk seminar proposal & kuliah tamu",
  },
  {
    id: "R03",
    name: "Ruang Diskusi 3",
    location: "Gedung Cacuk Sudarijanto Lt. 1",
    capacity: "12 kursi",
    slot: "13:00 - 15:00",
    status: "pending" as const,
    note: "1 pengajuan menunggu konfirmasi Admin",
  },
  {
    id: "R04",
    name: "Aula Gedung Tel-U",
    location: "Gedung Manterawu Lt. 1",
    capacity: "200 kursi",
    slot: "08:00 - 17:00",
    status: "tersedia" as const,
    note: "Kapasitas besar untuk acara fakultas",
  },
]

export function AuthView({
  dataMode,
  onAuthenticated,
  onOpenTeamProfile,
}: AuthViewProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [activeTab, setActiveTab] = useState("login")
  const [selectedPreset, setSelectedPreset] = useState("admin")

  const [loginEmail, setLoginEmail] = useState("admin@telkomuniversity.ac.id")
  const [loginPassword, setLoginPassword] = useState("admin123")

  const [regNama, setRegNama] = useState("")
  const [regNim, setRegNim] = useState("")
  const [regEmail, setRegEmail] = useState("")
  const [regRole, setRegRole] = useState<UserRole>("mahasiswa")
  const [regPassword, setRegPassword] = useState("")

  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const errorAlertRef = useRef<HTMLDivElement>(null)

  // Animated live room showcase state (pauses on hover/focus)
  const [showcaseIndex, setShowcaseIndex] = useState(0)
  const [showcasePaused, setShowcasePaused] = useState(false)

  useEffect(() => {
    if (showcasePaused) return
    const timer = window.setInterval(() => {
      setShowcaseIndex((prev) => (prev + 1) % LIVE_ROOM_SHOWCASE.length)
    }, 3600)
    return () => window.clearInterval(timer)
  }, [showcasePaused])

  const activeRoom = LIVE_ROOM_SHOWCASE[showcaseIndex]
  const activeDemoAccount =
    DEMO_ACCOUNTS.find((a) => a.key === selectedPreset) ?? DEMO_ACCOUNTS[0]

  function handlePresetChange(value: string) {
    if (!value) return
    const account = DEMO_ACCOUNTS.find((a) => a.key === value)
    if (!account) return
    setSelectedPreset(value)
    setLoginEmail(account.email)
    setLoginPassword(account.password)
    setErrorMessage(null)
  }

  function focusError(msg: string) {
    setErrorMessage(msg)
    window.requestAnimationFrame(() => {
      errorAlertRef.current?.focus()
    })
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)
    setSubmitting(true)
    try {
      const user = await sipinjamApi.login(loginEmail, loginPassword)
      onAuthenticated(user, false)
    } catch (err) {
      focusError(err instanceof Error ? err.message : "Gagal masuk ke akun.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)
    if (regPassword.length < 6) {
      focusError("Kata sandi minimal 6 karakter.")
      return
    }
    setSubmitting(true)
    try {
      const user = await sipinjamApi.register({
        nama: regNama,
        nim_nip: regNim,
        email: regEmail,
        role: regRole,
        password: regPassword,
      })
      onAuthenticated(user, true)
    } catch (err) {
      focusError(err instanceof Error ? err.message : "Pendaftaran akun gagal.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col">
      <header className="border-b bg-card/85 backdrop-blur-xs sticky top-0 z-10">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <CalendarDaysIcon className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-sm font-semibold tracking-tight truncate">
                {PROJECT_META.appName}
              </span>
              <span className="text-xs text-muted-foreground truncate">
                {PROJECT_META.appSubtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <DataModeBadge mode={dataMode} />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenTeamProfile}
            >
              <UsersIcon data-icon="inline-start" aria-hidden="true" />
              Profil Anggota
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Ubah tema tampilan"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? (
                <SunIcon aria-hidden="true" />
              ) : (
                <MoonIcon aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:py-10">
        {/* Left Visual Stage: Architectural Campus Illustration + Animated Live Schedule */}
        <section className="flex flex-col gap-5 lg:col-span-7">
          <div className="flex flex-col gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-balance">
              Kelola jadwal dan peminjaman ruang kampus dalam satu panel terpadu
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Cek slot ruangan lintas gedung Universitas Telkom secara instan,
              cegah bentrok jadwal otomatis, dan pantau persetujuan Admin
              Sarpras dari satu layar.
            </p>
          </div>

          {/* Illustrated Architectural Stage with Live Animated Room Overlay */}
          <div
            className="group relative overflow-hidden rounded-2xl border bg-card shadow-md"
            onMouseEnter={() => setShowcasePaused(true)}
            onMouseLeave={() => setShowcasePaused(false)}
          >
            <div className="relative aspect-16/10 w-full overflow-hidden">
              <img
                src="/campus-hero.jpg"
                alt="Ilustrasi arsitektur ruang kuliah dan laboratorium komputasi awan Universitas Telkom"
                className="h-full w-full object-cover animate-campus-float"
              />
              {/* Atmospheric legibility scrim at top & bottom */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-foreground/25 dark:from-background/95 dark:via-background/30 dark:to-background/25"
              />

              {/* Top-left Live Status Floating Pill */}
              <div className="animate-float-badge absolute top-3.5 left-3.5 flex items-center gap-2 rounded-full border border-border/60 bg-card/90 px-3 py-1.5 text-xs font-medium text-card-foreground shadow-sm backdrop-blur-md">
                <span className="relative flex size-2.5">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-status-success-foreground" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-status-success-foreground" />
                </span>
                <span className="tabular-nums">
                  4 Gedung Aktif • 3 Ruang Siap Dipinjam
                </span>
              </div>

              {/* Bottom Animated Room Schedule Card */}
              <div className="absolute inset-x-3.5 bottom-3.5 flex flex-col gap-2.5 rounded-xl border border-border/60 bg-card/92 p-3.5 text-card-foreground shadow-lg backdrop-blur-md">
                <div
                  key={activeRoom.id}
                  className="animate-slide-fade flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-mono text-xs font-semibold">
                      {activeRoom.id}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold truncate">
                          {activeRoom.name}
                        </span>
                        <Badge
                          variant={
                            activeRoom.status === "tersedia"
                              ? "success"
                              : "warning"
                          }
                        >
                          {activeRoom.status === "tersedia"
                            ? "Tersedia"
                            : "Menunggu"}
                        </Badge>
                      </div>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPinIcon className="size-3" aria-hidden="true" />
                          {activeRoom.location}
                        </span>
                        <span>•</span>
                        <span className="tabular-nums">
                          {activeRoom.capacity}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <ClockIcon className="size-3" aria-hidden="true" />
                          {activeRoom.slot}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Interactive slide indicator dots */}
                  <div
                    className="flex shrink-0 items-center gap-1.5"
                    role="tablist"
                    aria-label="Pratinjau ruangan kampus"
                  >
                    {LIVE_ROOM_SHOWCASE.map((room, idx) => (
                      <button
                        key={room.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === showcaseIndex}
                        aria-label={`Tampilkan ${room.name}`}
                        onClick={() => setShowcaseIndex(idx)}
                        className={cn(
                          "h-2 rounded-full transition-all cursor-pointer",
                          idx === showcaseIndex
                            ? "w-6 bg-primary"
                            : "w-2 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Compact Value Row + Team Profile Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border bg-card px-3.5 py-3">
              <Building2Icon
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-semibold">332 Total Kursi</span>
                <span className="text-xs text-muted-foreground">
                  4 gedung utama Tel-U
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border bg-card px-3.5 py-3">
              <CheckCircle2Icon
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-semibold">Anti-Bentrok 409</span>
                <span className="text-xs text-muted-foreground">
                  Cek irisan slot real-time
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border bg-card px-3.5 py-3">
              <ShieldCheckIcon
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-semibold">Kontrol Peran</span>
                <span className="text-xs text-muted-foreground">
                  Admin, Dosen, Mahasiswa
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/50 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex shrink-0 [&>*:not(:first-child)]:-ml-2">
                {TEAM_MEMBERS.map((m) => (
                  <Avatar
                    key={m.id}
                    className="size-7 border-2 border-background"
                  >
                    {m.avatarSrc && (
                      <AvatarImage
                        src={m.avatarSrc}
                        alt={m.nama}
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-semibold">
                      {m.initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold truncate">
                  {PROJECT_META.groupName} ({PROJECT_META.className})
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  Tugas 12 PaaS Vercel • 4 Anggota Aktif
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onOpenTeamProfile}
            >
              Lihat Profil Tim
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
        </section>

        {/* Right Auth Panel */}
        <section className="lg:col-span-5">
          <Card className="animate-slide-fade mx-auto w-full max-w-md shadow-md">
            <CardHeader>
              <CardTitle>Akses Panel SIPINJAM</CardTitle>
              <CardDescription>
                Pilih peran uji coba di bawah untuk langsung menjelajahi
                dashboard atau buat akun baru.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              {errorMessage && (
                <Alert ref={errorAlertRef} tabIndex={-1} variant="destructive">
                  <AlertCircleIcon aria-hidden="true" />
                  <AlertTitle>Autentikasi Gagal</AlertTitle>
                  <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
              )}

              <Tabs
                value={activeTab}
                onValueChange={(v) => {
                  setActiveTab(v)
                  setErrorMessage(null)
                }}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Masuk</TabsTrigger>
                  <TabsTrigger value="register">Daftar Akun</TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="pt-4">
                  <form
                    onSubmit={handleLoginSubmit}
                    className="flex flex-col gap-5"
                  >
                    <FieldGroup>
                      <Field>
                        <FieldLabel>Pilih Peran Uji Coba</FieldLabel>
                        <ToggleGroup
                          type="single"
                          value={selectedPreset}
                          onValueChange={handlePresetChange}
                          variant="outline"
                          className="grid w-full grid-cols-3"
                        >
                          {DEMO_ACCOUNTS.map((acc) => (
                            <ToggleGroupItem
                              key={acc.key}
                              value={acc.key}
                              className="text-xs"
                            >
                              {acc.label}
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                        <FieldDescription
                          key={activeDemoAccount.key}
                          className="animate-slide-fade"
                        >
                          <span className="font-medium text-foreground">
                            {activeDemoAccount.fullName}:
                          </span>{" "}
                          {activeDemoAccount.hint}
                        </FieldDescription>
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="login-email">
                          Email Kampus
                        </FieldLabel>
                        <Input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="nama@telkomuniversity.ac.id"
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="login-password">
                          Kata Sandi
                        </FieldLabel>
                        <Input
                          id="login-password"
                          type="password"
                          autoComplete="current-password"
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                        />
                      </Field>
                    </FieldGroup>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitting}
                    >
                      {submitting && (
                        <Spinner data-icon="inline-start" aria-hidden="true" />
                      )}
                      Masuk ke Dashboard
                      <ArrowRightIcon
                        data-icon="inline-end"
                        aria-hidden="true"
                      />
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register" className="pt-4">
                  <form
                    onSubmit={handleRegisterSubmit}
                    className="flex flex-col gap-5"
                  >
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="reg-nama">Nama Lengkap</FieldLabel>
                        <Input
                          id="reg-nama"
                          type="text"
                          required
                          value={regNama}
                          onChange={(e) => setRegNama(e.target.value)}
                          placeholder="Contoh: Raka Pratama"
                        />
                      </Field>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field>
                          <FieldLabel htmlFor="reg-nim">NIM / NIP</FieldLabel>
                          <Input
                            id="reg-nim"
                            type="text"
                            required
                            value={regNim}
                            onChange={(e) => setRegNim(e.target.value)}
                            placeholder="103012400284"
                          />
                        </Field>

                        <Field>
                          <FieldLabel htmlFor="reg-role">Peran</FieldLabel>
                          <Select
                            value={regRole}
                            onValueChange={(v) => setRegRole(v as UserRole)}
                          >
                            <SelectTrigger id="reg-role">
                              <SelectValue placeholder="Pilih peran" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="mahasiswa">
                                  Mahasiswa
                                </SelectItem>
                                <SelectItem value="dosen">Dosen</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </Field>
                      </div>

                      <Field>
                        <FieldLabel htmlFor="reg-email">
                          Email Kampus
                        </FieldLabel>
                        <Input
                          id="reg-email"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="nama@telkomuniversity.ac.id"
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="reg-password">
                          Kata Sandi
                        </FieldLabel>
                        <Input
                          id="reg-password"
                          type="password"
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Minimal 6 karakter"
                        />
                      </Field>
                    </FieldGroup>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitting}
                    >
                      {submitting && (
                        <Spinner data-icon="inline-start" aria-hidden="true" />
                      )}
                      Buat Akun & Masuk
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
              <span>{PROJECT_META.university}</span>
              <span className="font-mono">{PROJECT_META.className}</span>
            </CardFooter>
          </Card>
        </section>
      </main>
    </div>
  )
}
