export type UserRole = "mahasiswa" | "dosen" | "admin"
export type RoomStatus = "tersedia" | "dipakai" | "perawatan"
export type BookingStatus = "pending" | "disetujui" | "ditolak"
export type DataMode = "api" | "demo"

export type DashboardView =
  | "overview"
  | "rooms"
  | "bookings"
  | "users"
  | "team"

export interface User {
  id: string
  nama: string
  nim_nip: string
  email: string
  role: UserRole
}

export interface Room {
  id: string
  nama_ruangan: string
  kapasitas: number
  lokasi: string
  status: RoomStatus
}

export interface Booking {
  id: string
  user_id: string
  room_id: string
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  keperluan: string
  status: BookingStatus
  nama_peminjam: string
  nama_ruangan: string
}

export interface TimeSlot {
  jam_mulai: string
  jam_selesai: string
  tersedia: boolean
  booking_id: string | null
  status_booking: BookingStatus | null
}

export interface RoomAvailability {
  room_id: string
  tanggal: string
  slots: TimeSlot[]
}

export interface TeamMember {
  id: string
  nama: string
  nim: string
  initials: string
  peran: string
  fokus: string
  kontribusi: string[]
}
