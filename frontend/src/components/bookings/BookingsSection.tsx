import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { cn } from "cn"
import {
  AlertCircleIcon,
  CalendarCheck2Icon,
  CheckCircle2Icon,
  CheckIcon,
  ClockIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import { BookingStatusBadge } from "@/components/shared/StatusBadges"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { sipinjamApi } from "@/lib/api"
import { DEFAULT_BOOKING_DATE } from "@/lib/demo-store"
import type {
  Booking,
  BookingStatus,
  Room,
  TimeSlot,
  User,
} from "@/types/sipinjam"

interface BookingsSectionProps {
  user: User
  rooms: Room[]
  bookings: Booking[]
  loading: boolean
  initialRoomId: string
  onRefresh: () => Promise<void>
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void
}

export function BookingsSection({
  user,
  rooms,
  bookings,
  loading,
  initialRoomId,
  onRefresh,
  onUpdateBookingStatus,
}: BookingsSectionProps) {
  const isAdmin = user.role === "admin"
  const [selectedRoomId, setSelectedRoomId] = useState(
    initialRoomId || rooms[0]?.id || "R01"
  )
  const [tanggal, setTanggal] = useState(DEFAULT_BOOKING_DATE)
  const [jamMulai, setJamMulai] = useState("10:00")
  const [jamSelesai, setJamSelesai] = useState("12:00")
  const [keperluan, setKeperluan] = useState("")

  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  const [statusTab, setStatusTab] = useState("all")
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (initialRoomId) {
      setSelectedRoomId(initialRoomId)
    } else if (!selectedRoomId && rooms[0]?.id) {
      setSelectedRoomId(rooms[0].id)
    }
  }, [initialRoomId, rooms, selectedRoomId])

  const loadAvailability = useCallback(async () => {
    if (!selectedRoomId || !tanggal) return
    setSlotsLoading(true)
    try {
      const avail = await sipinjamApi.getRoomAvailability(
        selectedRoomId,
        tanggal
      )
      setSlots(avail.slots)
    } catch {
      setSlots([])
    } finally {
      setSlotsLoading(false)
    }
  }, [selectedRoomId, tanggal])

  useEffect(() => {
    loadAvailability()
  }, [loadAvailability, bookings])

  const filteredBookings = useMemo(() => {
    if (statusTab === "all") return bookings
    return bookings.filter((b) => b.status === statusTab)
  }, [bookings, statusTab])

  function focusError(msg: string) {
    setFormError(msg)
    window.requestAnimationFrame(() => {
      errorRef.current?.focus()
    })
  }

  async function handleSubmitBooking(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    if (!selectedRoomId) {
      focusError("Pilih ruangan yang akan dipinjam.")
      return
    }
    if (jamMulai >= jamSelesai) {
      focusError("Jam selesai harus lebih akhir daripada jam mulai.")
      return
    }
    if (!keperluan.trim()) {
      focusError("Isi keperluan peminjaman terlebih dahulu.")
      return
    }

    setSubmitting(true)
    try {
      await sipinjamApi.createBooking({
        user_id: user.id,
        room_id: selectedRoomId,
        tanggal,
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
        keperluan: keperluan.trim(),
      })
      toast.success("Pengajuan peminjaman berhasil dikirim.")
      setKeperluan("")
      await onRefresh()
      await loadAvailability()
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Pengajuan peminjaman gagal."
      focusError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await sipinjamApi.deleteBooking(cancelTarget.id)
      toast.success(`Peminjaman ${cancelTarget.id} dibatalkan.`)
      setCancelTarget(null)
      await onRefresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal membatalkan peminjaman."
      )
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Peminjaman & Cek Slot Ruangan
        </h1>
        <p className="text-sm text-muted-foreground">
          Periksa ketersediaan sesi ruangan sebelum mengajukan agar tidak
          terjadi bentrok jadwal.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Form Pengajuan Peminjaman</CardTitle>
            <CardDescription>
              Pilih ruangan dan tanggal, lalu klik slot jam kosong untuk mengisi
              rentang waktu secara otomatis.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {formError && (
              <Alert ref={errorRef} tabIndex={-1} variant="destructive">
                <AlertCircleIcon aria-hidden="true" />
                <AlertTitle>Tidak Dapat Mengajukan</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <form
              onSubmit={handleSubmitBooking}
              className="flex flex-col gap-5"
            >
              <FieldGroup>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Field className="md:col-span-5">
                    <FieldLabel htmlFor="booking-room">Ruangan</FieldLabel>
                    <Select
                      value={selectedRoomId}
                      onValueChange={(v) => {
                        setSelectedRoomId(v)
                        setFormError(null)
                      }}
                    >
                      <SelectTrigger id="booking-room">
                        <SelectValue placeholder="Pilih ruangan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {rooms.map((room) => (
                            <SelectItem
                              key={room.id}
                              value={room.id}
                              disabled={room.status === "perawatan"}
                            >
                              {room.id} — {room.nama_ruangan}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field className="md:col-span-3">
                    <FieldLabel htmlFor="booking-date">Tanggal</FieldLabel>
                    <Input
                      id="booking-date"
                      type="date"
                      required
                      value={tanggal}
                      onChange={(e) => {
                        setTanggal(e.target.value)
                        setFormError(null)
                      }}
                    />
                  </Field>

                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="booking-start">Jam Mulai</FieldLabel>
                    <Input
                      id="booking-start"
                      type="time"
                      required
                      value={jamMulai}
                      onChange={(e) => setJamMulai(e.target.value)}
                    />
                  </Field>

                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="booking-end">Jam Selesai</FieldLabel>
                    <Input
                      id="booking-end"
                      type="time"
                      required
                      value={jamSelesai}
                      onChange={(e) => setJamSelesai(e.target.value)}
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel>Ketersediaan Slot Jam</FieldLabel>
                  {slotsLoading ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {[1, 2, 3, 4].map((n) => (
                        <Skeleton key={n} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {slots.map((slot) => {
                        const isSelected =
                          slot.tersedia &&
                          jamMulai === slot.jam_mulai &&
                          jamSelesai === slot.jam_selesai
                        return (
                          <button
                            key={`${slot.jam_mulai}-${slot.jam_selesai}`}
                            type="button"
                            disabled={!slot.tersedia}
                            onClick={() => {
                              setJamMulai(slot.jam_mulai)
                              setJamSelesai(slot.jam_selesai)
                              setFormError(null)
                            }}
                            className={cn(
                              "flex flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              slot.tersedia
                                ? isSelected
                                  ? "border-primary bg-primary/10 text-foreground"
                                  : "border-border bg-card hover:bg-muted/60 cursor-pointer"
                                : "border-destructive/30 bg-destructive/5 text-muted-foreground cursor-not-allowed opacity-80"
                            )}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                                {slot.jam_mulai} - {slot.jam_selesai}
                              </span>
                              {slot.tersedia ? (
                                <Badge variant={isSelected ? "default" : "success"}>
                                  {isSelected ? "Dipilih" : "Kosong"}
                                </Badge>
                              ) : (
                                <Badge variant="destructive">
                                  Terisi ({slot.booking_id})
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              {slot.tersedia ? (
                                <>
                                  <CheckCircle2Icon
                                    className="size-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                  Klik untuk pilih sesi ini
                                </>
                              ) : (
                                <>
                                  <ClockIcon
                                    className="size-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                  Status: {slot.status_booking}
                                </>
                              )}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                  <FieldDescription>
                    Server menolak otomatis (HTTP 409) jika jam beririsan dengan
                    jadwal lain.
                  </FieldDescription>
                </Field>

                <div className="flex flex-col gap-4 md:flex-row md:items-end">
                  <Field className="flex-1">
                    <FieldLabel htmlFor="booking-purpose">
                      Keperluan Peminjaman
                    </FieldLabel>
                    <Input
                      id="booking-purpose"
                      type="text"
                      required
                      value={keperluan}
                      onChange={(e) => setKeperluan(e.target.value)}
                      placeholder="Contoh: Rapat Panitia Praktikum Komputasi Awan"
                    />
                  </Field>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button type="submit" disabled={submitting}>
                      {submitting && (
                        <Spinner data-icon="inline-start" aria-hidden="true" />
                      )}
                      Ajukan Peminjaman
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setKeperluan("")
                        setFormError(null)
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-3 border-b pb-4">
            <div className="flex flex-col gap-1">
              <CardTitle>Riwayat & Persetujuan Peminjaman</CardTitle>
              <CardDescription>
                {isAdmin
                  ? "Admin dapat menyetujui, menolak, atau membatalkan pengajuan yang masuk."
                  : "Pantau status persetujuan atau batalkan pengajuan Anda."}
              </CardDescription>
            </div>
            <Tabs value={statusTab} onValueChange={setStatusTab}>
              <TabsList className="grid w-full grid-cols-2 gap-1 p-1 group-data-horizontal/tabs:h-auto sm:inline-flex sm:w-fit sm:group-data-horizontal/tabs:h-8">
                <TabsTrigger value="all" className="whitespace-nowrap">
                  Semua ({bookings.length})
                </TabsTrigger>
                <TabsTrigger value="pending" className="whitespace-nowrap">
                  Menunggu (
                  {bookings.filter((b) => b.status === "pending").length})
                </TabsTrigger>
                <TabsTrigger value="disetujui" className="whitespace-nowrap">
                  Disetujui (
                  {bookings.filter((b) => b.status === "disetujui").length})
                </TabsTrigger>
                <TabsTrigger value="ditolak" className="whitespace-nowrap">
                  Ditolak (
                  {bookings.filter((b) => b.status === "ditolak").length})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="px-0">
            {loading ? (
              <div className="flex flex-col gap-3 p-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="p-6">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <CalendarCheck2Icon />
                    </EmptyMedia>
                    <EmptyTitle>Tidak ada pengajuan di kategori ini</EmptyTitle>
                    <EmptyDescription>
                      Gunakan form di samping untuk membuat pengajuan peminjaman
                      ruang baru.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </div>
            ) : (
              <>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">ID</TableHead>
                        <TableHead>Ruangan & Peminjam</TableHead>
                        <TableHead>Jadwal</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="pr-6 text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="pl-6 font-mono text-xs font-semibold">
                            {booking.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-0.5">
                              <span className="font-medium leading-snug">
                                {booking.nama_ruangan}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {booking.nama_peminjam} • {booking.keperluan}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs tabular-nums whitespace-nowrap">
                            <div>{booking.tanggal}</div>
                            <div className="text-muted-foreground">
                              {booking.jam_mulai} - {booking.jam_selesai}
                            </div>
                          </TableCell>
                          <TableCell>
                            <BookingStatusBadge status={booking.status} />
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {isAdmin && booking.status === "pending" && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      onUpdateBookingStatus(
                                        booking.id,
                                        "disetujui"
                                      )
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
                                    onClick={() =>
                                      onUpdateBookingStatus(
                                        booking.id,
                                        "ditolak"
                                      )
                                    }
                                  >
                                    <XIcon
                                      data-icon="inline-start"
                                      aria-hidden="true"
                                    />
                                    Tolak
                                  </Button>
                                </>
                              )}
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Batalkan peminjaman ${booking.id}`}
                                onClick={() => setCancelTarget(booking)}
                              >
                                <Trash2Icon aria-hidden="true" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col divide-y md:hidden">
                  {filteredBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex flex-col gap-3 px-4 py-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-muted-foreground">
                              {booking.id}
                            </span>
                            <span className="truncate text-sm font-semibold">
                              {booking.nama_ruangan}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {booking.nama_peminjam} • {booking.keperluan}
                          </span>
                        </div>
                        <BookingStatusBadge status={booking.status} />
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground font-mono tabular-nums">
                        <span>
                          {booking.tanggal} • {booking.jam_mulai} -{" "}
                          {booking.jam_selesai}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isAdmin && booking.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              className="flex-1"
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
                              className="flex-1"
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
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <Trash2Icon
                            data-icon="inline-start"
                            aria-hidden="true"
                          />
                          Hapus
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Batalkan Peminjaman?</AlertDialogTitle>
            <AlertDialogDescription>
              Pengajuan{" "}
              <span className="font-medium text-foreground">
                {cancelTarget?.id} ({cancelTarget?.nama_ruangan})
              </span>{" "}
              akan dihapus dan slot waktunya dibuka kembali.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Tutup</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={cancelling}
              onClick={handleConfirmCancel}
            >
              {cancelling && (
                <Spinner data-icon="inline-start" aria-hidden="true" />
              )}
              Batalkan Peminjaman
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
