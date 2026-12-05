import {
  CheckCircle2Icon,
  ClockIcon,
  CloudIcon,
  ServerIcon,
  ShieldCheckIcon,
  WrenchIcon,
  XCircleIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type {
  BookingStatus,
  DataMode,
  RoomStatus,
  UserRole,
} from "@/types/sipinjam"

export function RoomStatusBadge({ status }: { status: RoomStatus }) {
  if (status === "tersedia") {
    return (
      <Badge variant="success">
        <CheckCircle2Icon data-icon="inline-start" aria-hidden="true" />
        Tersedia
      </Badge>
    )
  }
  if (status === "dipakai") {
    return (
      <Badge variant="info">
        <ClockIcon data-icon="inline-start" aria-hidden="true" />
        Dipakai
      </Badge>
    )
  }
  return (
    <Badge variant="warning">
      <WrenchIcon data-icon="inline-start" aria-hidden="true" />
      Perawatan
    </Badge>
  )
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  if (status === "disetujui") {
    return (
      <Badge variant="success">
        <CheckCircle2Icon data-icon="inline-start" aria-hidden="true" />
        Disetujui
      </Badge>
    )
  }
  if (status === "pending") {
    return (
      <Badge variant="warning">
        <ClockIcon data-icon="inline-start" aria-hidden="true" />
        Menunggu
      </Badge>
    )
  }
  return (
    <Badge variant="destructive">
      <XCircleIcon data-icon="inline-start" aria-hidden="true" />
      Ditolak
    </Badge>
  )
}

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === "admin") {
    return (
      <Badge variant="default">
        <ShieldCheckIcon data-icon="inline-start" aria-hidden="true" />
        Admin
      </Badge>
    )
  }
  if (role === "dosen") {
    return <Badge variant="info">Dosen</Badge>
  }
  return <Badge variant="secondary">Mahasiswa</Badge>
}

export function DataModeBadge({ mode }: { mode: DataMode }) {
  if (mode === "api") {
    return (
      <Badge variant="success">
        <ServerIcon data-icon="inline-start" aria-hidden="true" />
        API Lokal
      </Badge>
    )
  }
  return (
    <Badge variant="info">
      <CloudIcon data-icon="inline-start" aria-hidden="true" />
      Mode Demo Live
    </Badge>
  )
}
