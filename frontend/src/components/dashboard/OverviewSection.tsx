import { useState } from "react"
import { ProgressBar as AstryxProgressBar } from "@astryxdesign/core/ProgressBar"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl"
import { Theme as AstryxTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral"
import { cn } from "cn"
import {
  ArrowRightIcon,
  BellIcon,
  Building2Icon,
  CalendarCheck2Icon,
  CalendarPlusIcon,
  CheckIcon,
  ClockIcon,
  DoorOpenIcon,
  MapPinIcon,
  PlayIcon,
  SearchIcon,
  UserCogIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  BookingStatusBadge,
  RoomStatusBadge,
} from "@/components/shared/StatusBadges"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { getRoomMedia } from "@/lib/room-media"
import type {
  Booking,
  BookingStatus,
  DashboardView,
  Room,
  User,
} from "@/types/sipinjam"

interface OverviewSectionProps {
  user: User
  rooms: Room[]
  bookings: Booking[]
  loading: boolean
  onNavigate: (view: DashboardView) => void
  onQuickSearchRooms: (query: string) => void
  onSelectRoomForBooking: (roomId: string) => void
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void
}

const chartConfig = {
  kapasitas: {
    label: "Kapasitas (orang)",
    color: "var(--chart-1)",
  },
  pengajuan: {
    label: "Pengajuan Aktif",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

function ReadinessRing({ percentage }: { percentage: number }) {
  const clamped = Math.max(0, Math.min(100, percentage))
  const size = 96
  const stroke = 10
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div
      className="relative flex size-24 shrink-0 items-center justify-center"
      role="img"
      aria-label={`Kesiapan ruang ${clamped} persen`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-border/70"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-tint-green-foreground transition-all duration-500"
        />
      </svg>
      <span className="absolute text-xl font-bold tracking-tight tabular-nums">
        {clamped}%
      </span>
    </div>
  )
}

export function OverviewSection({
  user,
  rooms,
  bookings,
  loading,
  onNavigate,
  onQuickSearchRooms,
  onSelectRoomForBooking,
  onUpdateBookingStatus,
}: OverviewSectionProps) {
  const { resolvedTheme } = useTheme()
  const astryxMode = resolvedTheme === "dark" ? "dark" : "light"
  const [quickQuery, setQuickQuery] = useState("")
  const [chartMetric, setChartMetric] = useState<"kapasitas" | "pengajuan">(
    "kapasitas"
  )

  const isAdmin = user.role === "admin"
  const totalRooms = rooms.length
  const availableRooms = rooms.filter((r) => r.status === "tersedia").length
  const availableSeats = rooms
    .filter((r) => r.status === "tersedia")
    .reduce((sum, r) => sum + r.kapasitas, 0)
  const totalCapacity = rooms.reduce((sum, r) => sum + r.kapasitas, 0)
  const pendingBookings = bookings.filter((b) => b.status === "pending")
  const approvedBookings = bookings.filter((b) => b.status === "disetujui")

  const availabilityPct =
    totalRooms > 0 ? Math.round((availableRooms / totalRooms) * 100) : 0
  const pendingPct =
    bookings.length > 0
      ? Math.round((pendingBookings.length / bookings.length) * 100)
      : 0
  const approvalPct =
    bookings.length > 0
      ? Math.round((approvedBookings.length / bookings.length) * 100)
      : 0

  const featuredRooms = rooms.slice(0, 3)

  const chartData = rooms.map((room) => {
    const activeCount = bookings.filter(
      (b) => b.room_id === room.id && b.status !== "ditolak"
    ).length
    return {
      id: room.id,
      shortId: room.id,
      name: `${room.id} · ${room.nama_ruangan.split(" ").slice(0, 2).join(" ")}`,
      fullName: `${room.id} — ${room.nama_ruangan}`,
      kapasitas: room.kapasitas,
      pengajuan: activeCount,
    }
  })

  function handleQuickSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    onQuickSearchRooms(quickQuery)
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-48 w-full rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-6 lg:col-span-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting & Quick Search Top Row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Selamat Datang, {user.nama}
          </h1>
          <p className="text-sm text-muted-foreground">
            Pantau kesiapan ruang kampus, jadwal sesi hari ini, dan persetujuan
            peminjaman dalam satu tampilan.
          </p>
        </div>

        <form
          onSubmit={handleQuickSearchSubmit}
          className="flex w-full items-center gap-2 md:w-auto"
        >
          <InputGroup className="w-full md:w-64">
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Cari ruangan atau gedung..."
              aria-label="Cari ruangan cepat"
            />
          </InputGroup>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="relative shrink-0"
            aria-label={`${pendingBookings.length} pengajuan menunggu`}
            onClick={() => onNavigate("bookings")}
          >
            <BellIcon aria-hidden="true" />
            {pendingBookings.length > 0 && (
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-white tabular-nums">
                {pendingBookings.length}
              </span>
            )}
          </Button>
        </form>
      </div>

      {/* Main 2-Column Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT MAIN STAGE (8 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {/* 1. Featured Campus Photo Hero Card */}
          <div className="group relative overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="relative min-h-52 w-full sm:min-h-56">
              <img
                src="/rooms/r02.jpg"
                alt="Ruang Seminar dan Kuliah Universitas Telkom"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/58 to-black/20"
              />

              <div className="relative flex h-full min-h-52 flex-col justify-between gap-5 p-5 text-white sm:min-h-56 sm:p-7">
                <div className="flex flex-col gap-2 max-w-md">
                  <h2 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl text-balance">
                    Peminjaman ruang kampus lebih tertib & bebas bentrok jadwal.
                  </h2>
                  <p className="text-xs leading-relaxed text-white/90 sm:text-sm tabular-nums">
                    {availableRooms} dari {totalRooms} ruang siap dipakai hari
                    ini ({availableSeats} kursi tersedia lintas 4 gedung Tel-U).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="rounded-full px-4 font-semibold"
                    onClick={() => onNavigate("bookings")}
                  >
                    <PlayIcon data-icon="inline-start" aria-hidden="true" />
                    Ajukan Peminjaman
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-full border-white/35 bg-black/25 px-4 text-white hover:bg-black/45 hover:text-white"
                    onClick={() => onNavigate("rooms")}
                  >
                    Jelajahi Ruangan
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Ringkasan Hari Ini — 4 Soft-Tinted Operational Metric Tiles */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight">
                Ringkasan Operasional
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("rooms")}
              >
                Kelola Ruangan
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>

            <AstryxTheme theme={neutralTheme} mode={astryxMode}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {/* Tile 1: Total Ruangan */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-tint-blue p-4">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-card/85 text-tint-blue-foreground shadow-xs">
                    <Building2Icon className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {totalRooms}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      Ruang ({totalCapacity} org)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <AstryxProgressBar
                        label="Total ruang terdaftar"
                        value={100}
                        max={100}
                        variant="accent"
                        isLabelHidden
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-tint-blue-foreground tabular-nums">
                      100%
                    </span>
                  </div>
                </div>

                {/* Tile 2: Ruang Tersedia */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-tint-green p-4">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-card/85 text-tint-green-foreground shadow-xs">
                    <DoorOpenIcon className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {availableRooms}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Ruang tersedia
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <AstryxProgressBar
                        label="Persentase ruang tersedia"
                        value={availabilityPct}
                        max={100}
                        variant="success"
                        isLabelHidden
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-tint-green-foreground tabular-nums">
                      {availabilityPct}%
                    </span>
                  </div>
                </div>

                {/* Tile 3: Menunggu Persetujuan */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-tint-amber p-4">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-card/85 text-tint-amber-foreground shadow-xs">
                    <ClockIcon className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {pendingBookings.length}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Menunggu ACC
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <AstryxProgressBar
                        label="Proporsi pengajuan menunggu"
                        value={pendingPct}
                        max={100}
                        variant="warning"
                        isLabelHidden
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-tint-amber-foreground tabular-nums">
                      {pendingPct}%
                    </span>
                  </div>
                </div>

                {/* Tile 4: Peminjaman Disetujui */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-tint-purple p-4">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-card/85 text-tint-purple-foreground shadow-xs">
                    <CalendarCheck2Icon className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {approvedBookings.length}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Disetujui
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <AstryxProgressBar
                        label="Rasio peminjaman disetujui"
                        value={approvalPct}
                        max={100}
                        variant="accent"
                        isLabelHidden
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-tint-purple-foreground tabular-nums">
                      {approvalPct}%
                    </span>
                  </div>
                </div>
              </div>
            </AstryxTheme>
          </section>

          {/* 3. Ruangan Pilihan — Photo Cards Gallery (like reference bottom row!) */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight">
                Ruangan Pilihan & Siap Dipinjam
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("rooms")}
              >
                Lihat Semua ({rooms.length})
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>

            {featuredRooms.length === 0 ? (
              <Card>
                <CardContent className="p-6">
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Building2Icon />
                      </EmptyMedia>
                      <EmptyTitle>Belum ada ruangan terdaftar</EmptyTitle>
                      <EmptyDescription>
                        Tambahkan ruangan pada halaman Daftar Ruangan.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {featuredRooms.map((room) => {
                  const media = getRoomMedia(room.id, room.nama_ruangan)
                  return (
                    <div
                      key={room.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-md"
                    >
                      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
                        <img
                          src={media.src}
                          alt={media.alt}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-2.5 left-2.5">
                          <Badge
                            variant="secondary"
                            className="bg-card/90 font-mono backdrop-blur-xs"
                          >
                            {room.id}
                          </Badge>
                        </div>
                        <div className="absolute top-2.5 right-2.5">
                          <RoomStatusBadge status={room.status} />
                        </div>
                      </div>

                      <div className="flex flex-1 items-center justify-between gap-2 p-3.5">
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-sm font-semibold leading-snug">
                            {room.nama_ruangan}
                          </span>
                          <span className="truncate text-xs text-muted-foreground tabular-nums">
                            {room.lokasi} • {room.kapasitas} kursi
                          </span>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="size-8 shrink-0 rounded-full"
                          disabled={room.status === "perawatan"}
                          aria-label={`Pinjam ${room.nama_ruangan}`}
                          onClick={() => onSelectRoomForBooking(room.id)}
                        >
                          <ArrowRightIcon aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* 4. Compact Capacity & Booking Analytics Chart */}
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5">
                <CardTitle className="text-base">
                  {chartMetric === "kapasitas"
                    ? "Kapasitas Kursi per Ruangan"
                    : "Aktivitas Pengajuan per Ruangan"}
                </CardTitle>
                <CardDescription>
                  {chartMetric === "kapasitas"
                    ? "Distribusi kapasitas ruangan aktif di SIPINJAM."
                    : "Jumlah pengajuan aktif pada tiap ruangan."}
                </CardDescription>
              </div>
              <AstryxTheme theme={neutralTheme} mode={astryxMode}>
                <div className="shrink-0">
                  <SegmentedControl
                    value={chartMetric}
                    onChange={(v) =>
                      setChartMetric(v as "kapasitas" | "pengajuan")
                    }
                    label="Pilih metrik grafik"
                    size="sm"
                  >
                    <SegmentedControlItem value="kapasitas" label="Kapasitas" />
                    <SegmentedControlItem value="pengajuan" label="Pengajuan" />
                  </SegmentedControl>
                </div>
              </AstryxTheme>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-52 w-full">
                <BarChart
                  accessibilityLayer
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="shortId"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={12}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    fontSize={12}
                    allowDecimals={false}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(_, payload) =>
                          payload?.[0]?.payload?.fullName ?? ""
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey={chartMetric}
                    fill={
                      chartMetric === "kapasitas"
                        ? "var(--color-kapasitas)"
                        : "var(--color-pengajuan)"
                    }
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COMPANION RAIL (4 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          {/* 1. Kesiapan Ruang Hari Ini — Radial Donut Ring Card */}
          <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-tint-green p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold tracking-tight">
                Kesiapan Ruang Hari Ini
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onNavigate("rooms")}
              >
                Detail
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <ReadinessRing percentage={availabilityPct} />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-base font-bold leading-snug">
                  {availabilityPct >= 50
                    ? "Kapasitas Aman!"
                    : "Kapasitas Padat"}
                </span>
                <p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
                  {availableRooms} dari {totalRooms} ruang siap digunakan (
                  {availableSeats} kursi bebas).
                </p>
              </div>
            </div>
          </div>

          {/* 2. Aksi Cepat — 2x2 Pastel Quick Action Tiles */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold tracking-tight">
                Aksi Cepat
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onNavigate("bookings")}
              >
                Semua Menu
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate("bookings")}
                className="flex items-center gap-2.5 rounded-2xl border border-border/60 bg-tint-green p-3.5 text-left transition-all hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card/90 text-tint-green-foreground">
                  <CalendarPlusIcon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold leading-snug">
                  Ajukan Ruang
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("rooms")}
                className="flex items-center gap-2.5 rounded-2xl border border-border/60 bg-tint-blue p-3.5 text-left transition-all hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card/90 text-tint-blue-foreground">
                  <Building2Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold leading-snug">
                  Daftar Ruang
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(isAdmin ? "users" : "bookings")}
                className="flex items-center gap-2.5 rounded-2xl border border-border/60 bg-tint-amber p-3.5 text-left transition-all hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card/90 text-tint-amber-foreground">
                  {isAdmin ? (
                    <UserCogIcon className="size-4" aria-hidden="true" />
                  ) : (
                    <ClockIcon className="size-4" aria-hidden="true" />
                  )}
                </span>
                <span className="text-xs font-semibold leading-snug">
                  {isAdmin ? "Pengguna" : "Cek Slot"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("team")}
                className="flex items-center gap-2.5 rounded-2xl border border-border/60 bg-tint-purple p-3.5 text-left transition-all hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card/90 text-tint-purple-foreground">
                  <UsersIcon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold leading-snug">
                  Profil Tim
                </span>
              </button>
            </div>
          </section>

          {/* 3. Jadwal & Antrean Persetujuan — Vertical Timeline */}
          <Card className="flex flex-1 flex-col">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <div className="flex flex-col gap-0.5">
                <CardTitle className="text-sm font-semibold">
                  {isAdmin ? "Jadwal & Persetujuan" : "Jadwal Mendatang"}
                </CardTitle>
                <CardDescription className="text-xs">
                  {bookings.length} sesi tercatat
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onNavigate("bookings")}
              >
                Lihat Semua
              </Button>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-4">
              {bookings.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <CalendarCheck2Icon />
                    </EmptyMedia>
                    <EmptyTitle>Belum ada jadwal</EmptyTitle>
                    <EmptyDescription>
                      Ajukan peminjaman ruang untuk memulai jadwal.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="relative flex flex-col gap-4 pl-4 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-border">
                  {bookings.slice(0, 5).map((booking) => (
                    <div
                      key={booking.id}
                      className="relative flex flex-col gap-1.5"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1.5 -left-4 size-2.5 rounded-full ring-4 ring-card",
                          booking.status === "disetujui"
                            ? "bg-status-success-foreground"
                            : booking.status === "pending"
                              ? "bg-status-warning-foreground"
                              : "bg-destructive"
                        )}
                      />

                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                          {booking.jam_mulai} - {booking.jam_selesai}
                        </span>
                        <BookingStatusBadge status={booking.status} />
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-semibold leading-snug">
                          {booking.nama_ruangan}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {booking.nama_peminjam} • {booking.keperluan}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                          <MapPinIcon className="size-3" aria-hidden="true" />
                          {booking.tanggal} • {booking.id}
                        </span>
                      </div>

                      {isAdmin && booking.status === "pending" && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <Button
                            size="sm"
                            className="h-7 px-2.5 text-xs"
                            onClick={() =>
                              onUpdateBookingStatus(booking.id, "disetujui")
                            }
                          >
                            <CheckIcon
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Setujui
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2.5 text-xs"
                            onClick={() =>
                              onUpdateBookingStatus(booking.id, "ditolak")
                            }
                          >
                            <XIcon
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Tolak
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
