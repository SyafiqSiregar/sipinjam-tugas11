import { useState } from "react"
import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UserCogIcon,
} from "lucide-react"
import { toast } from "sonner"

import { RoleBadge } from "@/components/shared/StatusBadges"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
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
import { sipinjamApi } from "@/lib/api"
import type { User, UserRole } from "@/types/sipinjam"

interface UsersSectionProps {
  currentUser: User
  users: User[]
  loading: boolean
  onRefresh: () => Promise<void>
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

export function UsersSection({
  currentUser,
  users,
  loading,
  onRefresh,
}: UsersSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [nama, setNama] = useState("")
  const [nimNip, setNimNip] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<UserRole>("mahasiswa")
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [deleting, setDeleting] = useState(false)

  function openCreate() {
    setEditingUser(null)
    setNama("")
    setNimNip("")
    setEmail("")
    setRole("mahasiswa")
    setDialogOpen(true)
  }

  function openEdit(u: User) {
    setEditingUser(u)
    setNama(u.nama)
    setNimNip(u.nim_nip)
    setEmail(u.email)
    setRole(u.role)
    setDialogOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        nama: nama.trim(),
        nim_nip: nimNip.trim(),
        email: email.trim(),
        role,
      }
      if (editingUser) {
        await sipinjamApi.updateUser(editingUser.id, payload)
        toast.success(`Pengguna ${editingUser.id} berhasil diperbarui.`)
      } else {
        await sipinjamApi.createUser(payload)
        toast.success("Pengguna baru berhasil ditambahkan.")
      }
      setDialogOpen(false)
      await onRefresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan data pengguna."
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await sipinjamApi.deleteUser(deleteTarget.id)
      toast.success(`Pengguna ${deleteTarget.nama} dihapus.`)
      setDeleteTarget(null)
      await onRefresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus pengguna."
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Manajemen Pengguna
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola akun mahasiswa, dosen, dan Admin Sarpras yang terdaftar di
            SIPINJAM.
          </p>
        </div>
        <Button onClick={openCreate}>
          <PlusIcon data-icon="inline-start" aria-hidden="true" />
          Tambah Pengguna
        </Button>
      </div>

      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle>Daftar Akun Terdaftar</CardTitle>
          <CardDescription className="tabular-nums">
            Total {users.length} akun aktif dalam sistem.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {loading ? (
            <div className="flex flex-col gap-3 p-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-6">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <UserCogIcon />
                  </EmptyMedia>
                  <EmptyTitle>Belum ada data pengguna</EmptyTitle>
                  <EmptyDescription>
                    Tambahkan akun baru untuk memberikan akses peminjaman ruang.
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
                      <TableHead>Pengguna</TableHead>
                      <TableHead>NIM / NIP</TableHead>
                      <TableHead>Peran</TableHead>
                      <TableHead className="pr-6 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => {
                      const isSelf = u.id === currentUser.id
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="pl-6 font-mono text-xs font-semibold">
                            {u.id}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="size-8">
                                <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">
                                  {initials(u.nama)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-medium leading-snug">
                                  {u.nama}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {u.email}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs tabular-nums">
                            {u.nim_nip}
                          </TableCell>
                          <TableCell>
                            <RoleBadge role={u.role} />
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label={`Aksi untuk ${u.nama}`}
                                >
                                  <MoreHorizontalIcon aria-hidden="true" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuGroup>
                                  <DropdownMenuItem onClick={() => openEdit(u)}>
                                    <PencilIcon />
                                    Edit Pengguna
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    disabled={isSelf}
                                    onClick={() => setDeleteTarget(u)}
                                  >
                                    <Trash2Icon />
                                    Hapus Pengguna
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col divide-y md:hidden">
                {users.map((u) => {
                  const isSelf = u.id === currentUser.id
                  return (
                    <div
                      key={u.id}
                      className="flex flex-col gap-3 px-4 py-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="size-9 shrink-0">
                            <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">
                              {initials(u.nama)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="truncate text-sm font-semibold">
                              {u.nama}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">
                              {u.email}
                            </span>
                          </div>
                        </div>
                        <RoleBadge role={u.role} />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {u.id} • {u.nim_nip}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(u)}
                          >
                            <PencilIcon
                              data-icon="inline-start"
                              aria-hidden="true"
                            />
                            Edit
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            disabled={isSelf}
                            aria-label={`Hapus ${u.nama}`}
                            onClick={() => setDeleteTarget(u)}
                          >
                            <Trash2Icon aria-hidden="true" />
                          </Button>
                        </div>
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
              {editingUser
                ? `Edit Pengguna ${editingUser.id}`
                : "Tambah Pengguna"}
            </DialogTitle>
            <DialogDescription>
              Isi identitas dan peran akun kampus untuk akses SIPINJAM.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="user-name">Nama Lengkap</FieldLabel>
                <Input
                  id="user-name"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Naufal Pratama"
                />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="user-nim">NIM / NIP</FieldLabel>
                  <Input
                    id="user-nim"
                    required
                    value={nimNip}
                    onChange={(e) => setNimNip(e.target.value)}
                    placeholder="103012400284"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="user-role">Peran</FieldLabel>
                  <Select
                    value={role}
                    onValueChange={(v) => setRole(v as UserRole)}
                  >
                    <SelectTrigger id="user-role">
                      <SelectValue placeholder="Pilih peran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="mahasiswa">Mahasiswa</SelectItem>
                        <SelectItem value="dosen">Dosen</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="user-email">Email Kampus</FieldLabel>
                <Input
                  id="user-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@telkomuniversity.ac.id"
                />
              </Field>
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
                Simpan Pengguna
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
            <AlertDialogTitle>Hapus Akun Pengguna?</AlertDialogTitle>
            <AlertDialogDescription>
              Akun{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.nama} ({deleteTarget?.email})
              </span>{" "}
              akan dihapus permanen.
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
