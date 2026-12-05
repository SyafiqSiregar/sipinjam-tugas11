import { useEffect, useMemo, useState } from "react"
import {
  Building2Icon,
  CalendarPlusIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { RoomStatusBadge } from "@/components/shared/StatusBadges"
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
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { sipinjamApi } from "@/lib/api"
import { getRoomMedia } from "@/lib/room-media"
import type { Room, RoomStatus, User } from "@/types/sipinjam"

interface RoomsSectionProps {
  user: User
  rooms: Room[]
  loading: boolean
  initialSearch?: string
  onRefresh: () => Promise<void>
  onBookRoom: (roomId: string) => void
}

export function RoomsSection({
  user,
  rooms,
  loading,
  initialSearch = "",
  onRefresh,
  onBookRoom,
}: RoomsSectionProps) {
  const isAdmin = user.role === "admin"
  const [search, setSearch] = useState(initialSearch)
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch)
    }
  }, [initialSearch])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [roomName, setRoomName] = useState("")
  const [roomLocation, setRoomLocation] = useState("")
  const [roomCapacity, setRoomCapacity] = useState("40")
  const [roomStatus, setRoomStatus] = useState<RoomStatus>("tersedia")
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rooms.filter((r) => {
      const matchQuery =
        !q ||
        r.nama_ruangan.toLowerCase().includes(q) ||
        r.lokasi.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      const matchStatus =
        statusFilter === "all" || r.status === statusFilter
      return matchQuery && matchStatus
    })
  }, [rooms, search, statusFilter])

  function openCreateDialog() {
    setEditingRoom(null)
    setRoomName("")
    setRoomLocation("")
    setRoomCapacity("30")
    setRoomStatus("tersedia")
    setDialogOpen(true)
  }

  function openEditDialog(room: Room) {
    setEditingRoom(room)
    setRoomName(room.nama_ruangan)
    setRoomLocation(room.lokasi)
    setRoomCapacity(String(room.kapasitas))
    setRoomStatus(room.status)
    setDialogOpen(true)
  }

  async function handleSaveRoom(e: React.FormEvent) {
    e.preventDefault()
    const kapasitasNum = Number.parseInt(roomCapacity, 10)
    if (!roomName.trim() || !roomLocation.trim() || Number.isNaN(kapasitasNum) || kapasitasNum <= 0) {
      toast.error("Lengkapi nama ruangan, lokasi, dan kapasitas yang valid.")
      return
    }
    setSaving(true)
    try {
      const payload = {
        nama_ruangan: roomName.trim(),
        lokasi: roomLocation.trim(),
        kapasitas: kapasitasNum,
        status: roomStatus,
      }
      if (editingRoom) {
        await sipinjamApi.updateRoom(editingRoom.id, payload)
        toast.success(`Ruangan ${editingRoom.id} berhasil diperbarui.`)
      } else {
        await sipinjamApi.createRoom(payload)
        toast.success("Ruangan baru berhasil ditambahkan.")
      }
      setDialogOpen(false)
      await onRefresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan data ruangan."
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await sipinjamApi.deleteRoom(deleteTarget.id)
      toast.success(`Ruangan ${deleteTarget.nama_ruangan} dihapus.`)
      setDeleteTarget(null)
      await onRefresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus ruangan."
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Daftar Ruangan Kampus
          </h1>
          <p className="text-sm text-muted-foreground">
            Cari ruangan berdasarkan nama, gedung, atau status ketersediaan lalu
            ajukan peminjaman.
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreateDialog} className="w-full sm:w-auto">
            <PlusIcon data-icon="inline-start" aria-hidden="true" />
            Tambah Ruangan
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 border-b pb-4">
          <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <InputGroup className="w-full min-w-0 md:max-w-sm">
              <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ruangan, gedung, atau ID..."
                aria-label="Cari ruangan"
              />
            </InputGroup>

            <ToggleGroup
              type="single"
              value={statusFilter}
              onValueChange={(v) => {
                if (v) setStatusFilter(v)
              }}
              variant="outline"
              className="grid w-full grid-cols-2 sm:flex sm:w-auto sm:shrink-0 sm:flex-nowrap"
            >
              <ToggleGroupItem value="all" className="whitespace-nowrap">
                Semua
              </ToggleGroupItem>
              <ToggleGroupItem value="tersedia" className="whitespace-nowrap">
                Tersedia
              </ToggleGroupItem>
              <ToggleGroupItem value="dipakai" className="whitespace-nowrap">
                Dipakai
              </ToggleGroupItem>
              <ToggleGroupItem value="perawatan" className="whitespace-nowrap">
                Perawatan
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <CardTitle className="sr-only">Tabel Ruangan</CardTitle>
            <CardDescription className="tabular-nums">
              Menampilkan {filteredRooms.length} dari {rooms.length} ruangan
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="px-0">
          {loading ? (
            <div className="flex flex-col gap-3 p-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="p-6">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Building2Icon />
                  </EmptyMedia>
                  <EmptyTitle>Tidak ada ruangan ditemukan</EmptyTitle>
                  <EmptyDescription>
                    Ubah kata kunci pencarian atau reset filter status untuk
                    melihat seluruh ruangan kampus.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch("")
                      setStatusFilter("all")
                    }}
                  >
                    Reset Filter
                  </Button>
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">ID</TableHead>
                      <TableHead>Nama Ruangan</TableHead>
                      <TableHead>Lokasi</TableHead>
                      <TableHead>Kapasitas</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pr-6 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRooms.map((room) => {
                      const media = getRoomMedia(room.id, room.nama_ruangan)
                      return (
                        <TableRow key={room.id}>
                          <TableCell className="pl-6 font-mono text-xs font-semibold">
                            {room.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <img
                                src={media.src}
                                alt={media.alt}
                                className="h-10 w-16 shrink-0 rounded-md border object-cover"
                              />
                              <span className="font-medium">
                                {room.nama_ruangan}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {room.lokasi}
                          </TableCell>
                          <TableCell className="tabular-nums whitespace-nowrap">
                            {room.kapasitas} orang
                          </TableCell>
                          <TableCell>
                            <RoomStatusBadge status={room.status} />
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={room.status === "perawatan"}
                                onClick={() => onBookRoom(room.id)}
                              >
                                <CalendarPlusIcon
                                  data-icon="inline-start"
                                  aria-hidden="true"
                                />
                                Pinjam
                              </Button>

                              {isAdmin && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      aria-label={`Aksi untuk ${room.nama_ruangan}`}
                                    >
                                      <MoreHorizontalIcon aria-hidden="true" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuGroup>
                                      <DropdownMenuItem
                                        onClick={() => openEditDialog(room)}
                                      >
                                        <PencilIcon />
                                        Edit Ruangan
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() => setDeleteTarget(room)}
                                      >
                                        <Trash2Icon />
                                        Hapus Ruangan
                                      </DropdownMenuItem>
                                    </DropdownMenuGroup>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col divide-y md:hidden">
                {filteredRooms.map((room) => {
                  const media = getRoomMedia(room.id, room.nama_ruangan)
                  return (
                    <div
                      key={room.id}
                      className="flex flex-col gap-3 px-4 py-4"
                    >
                      <div className="relative aspect-16/9 w-full overflow-hidden rounded-xl border bg-muted">
                        <img
                          src={media.src}
                          alt={media.alt}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-2 left-2 rounded-md bg-card/90 px-2 py-0.5 font-mono text-xs font-semibold backdrop-blur-xs">
                          {room.id}
                        </div>
                        <div className="absolute top-2 right-2">
                          <RoomStatusBadge status={room.status} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="truncate text-sm font-semibold">
                          {room.nama_ruangan}
                        </span>
                        <span className="truncate text-xs text-muted-foreground tabular-nums">
                          {room.lokasi} • {room.kapasitas} orang
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          disabled={room.status === "perawatan"}
                          onClick={() => onBookRoom(room.id)}
                        >
                          <CalendarPlusIcon
                            data-icon="inline-start"
                            aria-hidden="true"
                          />
                          Pinjam Ruangan
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              size="icon"
                              variant="outline"
                              aria-label={`Edit ${room.nama_ruangan}`}
                              onClick={() => openEditDialog(room)}
                            >
                              <PencilIcon aria-hidden="true" />
                            </Button>
                            <Button
                              size="icon"
                              variant="outline"
                              aria-label={`Hapus ${room.nama_ruangan}`}
                              onClick={() => setDeleteTarget(room)}
                            >
                              <Trash2Icon aria-hidden="true" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingRoom ? `Edit Ruangan ${editingRoom.id}` : "Tambah Ruangan"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi ruang kampus yang dapat dipinjam melalui
              SIPINJAM.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveRoom} className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="room-name">Nama Ruangan</FieldLabel>
                <Input
                  id="room-name"
                  required
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Contoh: Lab Jaringan Komputer"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="room-location">Lokasi Gedung</FieldLabel>
                <Input
                  id="room-location"
                  required
                  value={roomLocation}
                  onChange={(e) => setRoomLocation(e.target.value)}
                  placeholder="Contoh: Gedung TULT Lt. 7"
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="room-capacity">
                    Kapasitas (orang)
                  </FieldLabel>
                  <Input
                    id="room-capacity"
                    type="number"
                    min={1}
                    required
                    value={roomCapacity}
                    onChange={(e) => setRoomCapacity(e.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="room-status">Status</FieldLabel>
                  <Select
                    value={roomStatus}
                    onValueChange={(v) => setRoomStatus(v as RoomStatus)}
                  >
                    <SelectTrigger id="room-status">
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="tersedia">Tersedia</SelectItem>
                        <SelectItem value="dipakai">Dipakai</SelectItem>
                        <SelectItem value="perawatan">Perawatan</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && (
                  <Spinner data-icon="inline-start" aria-hidden="true" />
                )}
                Simpan Ruangan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Ruangan?</AlertDialogTitle>
            <AlertDialogDescription>
              Ruangan{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.nama_ruangan} ({deleteTarget?.id})
              </span>{" "}
              akan dihapus permanen dari daftar ruangan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting && (
                <Spinner data-icon="inline-start" aria-hidden="true" />
              )}
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
