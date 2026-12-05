import type {
  Booking,
  BookingStatus,
  Room,
  RoomAvailability,
  RoomStatus,
  User,
  UserRole,
} from "@/types/sipinjam"

interface DemoUser extends User {
  password: string
}

interface RawBooking {
  id: string
  user_id: string
  room_id: string
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  keperluan: string
  status: BookingStatus
}

interface DemoState {
  users: Record<string, DemoUser>
  rooms: Record<string, Room>
  bookings: Record<string, RawBooking>
}

const STORAGE_KEY = "sipinjam_demo_state_v1"

export const TIME_SLOTS: ReadonlyArray<readonly [string, string]> = [
  ["08:00", "10:00"],
  ["10:00", "12:00"],
  ["13:00", "15:00"],
  ["15:00", "17:00"],
]

export const DEFAULT_BOOKING_DATE = "2026-11-18"

function createInitialState(): DemoState {
  return {
    users: {
      U01: {
        id: "U01",
        nama: "Budi Santoso",
        nim_nip: "103012400001",
        email: "budi@telkomuniversity.ac.id",
        role: "mahasiswa",
        password: "password123",
      },
      U02: {
        id: "U02",
        nama: "Dr. Sari Wijaya",
        nim_nip: "19850412002",
        email: "sari@telkomuniversity.ac.id",
        role: "dosen",
        password: "password123",
      },
      A01: {
        id: "A01",
        nama: "Admin Sarpras",
        nim_nip: "ADM-001",
        email: "admin@telkomuniversity.ac.id",
        role: "admin",
        password: "admin123",
      },
    },
    rooms: {
      R01: {
        id: "R01",
        nama_ruangan: "Lab Komputasi Awan",
        kapasitas: 40,
        lokasi: "Gedung TULT Lt. 6",
        status: "dipakai",
      },
      R02: {
        id: "R02",
        nama_ruangan: "Ruang Seminar A",
        kapasitas: 80,
        lokasi: "Gedung Tokong Nanas Lt. 2",
        status: "tersedia",
      },
      R03: {
        id: "R03",
        nama_ruangan: "Ruang Diskusi 3",
        kapasitas: 12,
        lokasi: "Gedung Cacuk Sudarijanto Lt. 1",
        status: "tersedia",
      },
      R04: {
        id: "R04",
        nama_ruangan: "Aula Gedung Tel-U",
        kapasitas: 200,
        lokasi: "Gedung Manterawu Lt. 1",
        status: "tersedia",
      },
    },
    bookings: {
      B01: {
        id: "B01",
        user_id: "U01",
        room_id: "R01",
        tanggal: DEFAULT_BOOKING_DATE,
        jam_mulai: "08:00",
        jam_selesai: "10:00",
        keperluan: "Praktikum Komputasi Awan",
        status: "disetujui",
      },
      B02: {
        id: "B02",
        user_id: "U02",
        room_id: "R02",
        tanggal: DEFAULT_BOOKING_DATE,
        jam_mulai: "15:00",
        jam_selesai: "17:00",
        keperluan: "Seminar Proposal Tugas Akhir",
        status: "pending",
      },
      B03: {
        id: "B03",
        user_id: "U01",
        room_id: "R03",
        tanggal: DEFAULT_BOOKING_DATE,
        jam_mulai: "13:00",
        jam_selesai: "15:00",
        keperluan: "Diskusi Kelompok Arsitektur Cloud",
        status: "pending",
      },
    },
  }
}

function loadState(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as DemoState
    if (parsed && parsed.users && parsed.rooms && parsed.bookings) {
      return parsed
    }
  } catch {
    // Fall back to fresh seeded state when storage is unavailable
  }
  return createInitialState()
}

function saveState(state: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function publicUser(user: DemoUser): User {
  return {
    id: user.id,
    nama: user.nama,
    nim_nip: user.nim_nip,
    email: user.email,
    role: user.role,
  }
}

function nextId(prefix: string, store: Record<string, unknown>): string {
  const nums = Object.keys(store)
    .filter((k) => k.startsWith(prefix))
    .map((k) => Number.parseInt(k.slice(prefix.length), 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}${String(next).padStart(2, "0")}`
}

function timesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && startB < endA
}

function findConflict(
  state: DemoState,
  roomId: string,
  tanggal: string,
  jamMulai: string,
  jamSelesai: string,
  excludeBookingId?: string
): RawBooking | null {
  for (const booking of Object.values(state.bookings)) {
    if (booking.id === excludeBookingId || booking.status === "ditolak") {
      continue
    }
    if (booking.room_id === roomId && booking.tanggal === tanggal) {
      if (
        timesOverlap(jamMulai, jamSelesai, booking.jam_mulai, booking.jam_selesai)
      ) {
        return booking
      }
    }
  }
  return null
}

function enrichBooking(state: DemoState, booking: RawBooking): Booking {
  const user = state.users[booking.user_id]
  const room = state.rooms[booking.room_id]
  return {
    ...booking,
    nama_peminjam: user?.nama ?? "Tidak diketahui",
    nama_ruangan: room?.nama_ruangan ?? "Tidak diketahui",
  }
}

function syncRoomStatus(state: DemoState, roomId: string) {
  const room = state.rooms[roomId]
  if (!room || room.status === "perawatan") return
  const hasApproved = Object.values(state.bookings).some(
    (b) => b.room_id === roomId && b.status === "disetujui"
  )
  room.status = hasApproved ? "dipakai" : "tersedia"
}

export const demoStore = {
  reset() {
    const fresh = createInitialState()
    saveState(fresh)
    return fresh
  },

  login(email: string, password: string): User {
    const state = loadState()
    const normalized = email.trim().toLowerCase()
    const match = Object.values(state.users).find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    )
    if (!match) {
      throw new Error("Email atau kata sandi salah.")
    }
    return publicUser(match)
  },

  register(payload: {
    nama: string
    nim_nip: string
    email: string
    role: UserRole
    password: string
  }): User {
    const state = loadState()
    const nama = payload.nama.trim()
    const email = payload.email.trim().toLowerCase()
    if (!nama || !email || !email.includes("@")) {
      throw new Error("Nama dan email kampus yang valid wajib diisi.")
    }
    if (
      Object.values(state.users).some((u) => u.email.toLowerCase() === email)
    ) {
      throw new Error("Email sudah terdaftar.")
    }
    const prefix = payload.role === "admin" ? "A" : "U"
    const id = nextId(prefix, state.users)
    const created: DemoUser = {
      id,
      nama,
      nim_nip: payload.nim_nip.trim() || id,
      email,
      role: payload.role,
      password: payload.password || "password123",
    }
    state.users[id] = created
    saveState(state)
    return publicUser(created)
  },

  listUsers(): User[] {
    const state = loadState()
    return Object.values(state.users).map(publicUser)
  },

  updateUser(
    id: string,
    payload: Partial<Pick<User, "nama" | "nim_nip" | "email" | "role">>
  ): User {
    const state = loadState()
    const user = state.users[id]
    if (!user) throw new Error("Pengguna tidak ditemukan.")
    if (payload.nama?.trim()) user.nama = payload.nama.trim()
    if (payload.nim_nip !== undefined) user.nim_nip = payload.nim_nip.trim()
    if (payload.email && payload.email.includes("@")) {
      user.email = payload.email.trim().toLowerCase()
    }
    if (payload.role) user.role = payload.role
    saveState(state)
    return publicUser(user)
  },

  deleteUser(id: string): User {
    const state = loadState()
    const user = state.users[id]
    if (!user) throw new Error("Pengguna tidak ditemukan.")
    delete state.users[id]
    saveState(state)
    return publicUser(user)
  },

  listRooms(q = "", status = ""): Room[] {
    const state = loadState()
    const query = q.trim().toLowerCase()
    const statusFilter = status.trim().toLowerCase()
    return Object.values(state.rooms).filter((room) => {
      const matchesQ =
        !query ||
        room.nama_ruangan.toLowerCase().includes(query) ||
        room.lokasi.toLowerCase().includes(query) ||
        room.id.toLowerCase().includes(query)
      const matchesStatus =
        !statusFilter || room.status.toLowerCase() === statusFilter
      return matchesQ && matchesStatus
    })
  },

  createRoom(payload: {
    nama_ruangan: string
    lokasi: string
    kapasitas: number
    status: RoomStatus
  }): Room {
    const state = loadState()
    if (!payload.nama_ruangan.trim() || !payload.lokasi.trim() || payload.kapasitas <= 0) {
      throw new Error("Nama ruangan, lokasi, dan kapasitas lebih dari 0 wajib diisi.")
    }
    const id = nextId("R", state.rooms)
    const room: Room = {
      id,
      nama_ruangan: payload.nama_ruangan.trim(),
      lokasi: payload.lokasi.trim(),
      kapasitas: Math.round(payload.kapasitas),
      status: payload.status,
    }
    state.rooms[id] = room
    saveState(state)
    return room
  },

  updateRoom(
    id: string,
    payload: Partial<Pick<Room, "nama_ruangan" | "lokasi" | "kapasitas" | "status">>
  ): Room {
    const state = loadState()
    const room = state.rooms[id]
    if (!room) throw new Error("Ruangan tidak ditemukan.")
    if (payload.nama_ruangan?.trim()) room.nama_ruangan = payload.nama_ruangan.trim()
    if (payload.lokasi?.trim()) room.lokasi = payload.lokasi.trim()
    if (payload.kapasitas !== undefined) {
      if (payload.kapasitas <= 0) throw new Error("Kapasitas harus lebih dari 0.")
      room.kapasitas = Math.round(payload.kapasitas)
    }
    if (payload.status) room.status = payload.status
    saveState(state)
    return room
  },

  deleteRoom(id: string): Room {
    const state = loadState()
    const room = state.rooms[id]
    if (!room) throw new Error("Ruangan tidak ditemukan.")
    delete state.rooms[id]
    saveState(state)
    return room
  },

  getRoomAvailability(roomId: string, tanggal: string): RoomAvailability {
    const state = loadState()
    if (!state.rooms[roomId]) {
      throw new Error("Ruangan tidak ditemukan.")
    }
    return {
      room_id: roomId,
      tanggal,
      slots: TIME_SLOTS.map(([jam_mulai, jam_selesai]) => {
        const conflict = findConflict(state, roomId, tanggal, jam_mulai, jam_selesai)
        return {
          jam_mulai,
          jam_selesai,
          tersedia: !conflict,
          booking_id: conflict?.id ?? null,
          status_booking: conflict?.status ?? null,
        }
      }),
    }
  },

  listBookings(userId?: string): Booking[] {
    const state = loadState()
    return Object.values(state.bookings)
      .filter((b) => (!userId ? true : b.user_id === userId))
      .map((b) => enrichBooking(state, b))
  },

  createBooking(payload: {
    user_id: string
    room_id: string
    tanggal: string
    jam_mulai: string
    jam_selesai: string
    keperluan: string
  }): Booking {
    const state = loadState()
    if (!state.users[payload.user_id]) throw new Error("Pengguna tidak ditemukan.")
    if (!state.rooms[payload.room_id]) throw new Error("Ruangan tidak ditemukan.")
    if (
      !payload.tanggal ||
      !payload.jam_mulai ||
      !payload.jam_selesai ||
      payload.jam_mulai >= payload.jam_selesai
    ) {
      throw new Error("Tanggal dan rentang jam peminjaman tidak valid.")
    }
    if (!payload.keperluan.trim()) {
      throw new Error("Keperluan peminjaman wajib diisi.")
    }
    const conflict = findConflict(
      state,
      payload.room_id,
      payload.tanggal,
      payload.jam_mulai,
      payload.jam_selesai
    )
    if (conflict) {
      throw new Error(
        `Jadwal bentrok dengan peminjaman ${conflict.id} (${conflict.jam_mulai}-${conflict.jam_selesai}).`
      )
    }
    const id = nextId("B", state.bookings)
    const booking: RawBooking = {
      id,
      user_id: payload.user_id,
      room_id: payload.room_id,
      tanggal: payload.tanggal,
      jam_mulai: payload.jam_mulai,
      jam_selesai: payload.jam_selesai,
      keperluan: payload.keperluan.trim(),
      status: "pending",
    }
    state.bookings[id] = booking
    saveState(state)
    return enrichBooking(state, booking)
  },

  updateBookingStatus(id: string, status: BookingStatus): Booking {
    const state = loadState()
    const booking = state.bookings[id]
    if (!booking) throw new Error("Peminjaman tidak ditemukan.")
    if (status !== "ditolak") {
      const conflict = findConflict(
        state,
        booking.room_id,
        booking.tanggal,
        booking.jam_mulai,
        booking.jam_selesai,
        booking.id
      )
      if (conflict) {
        throw new Error(`Jadwal bentrok dengan peminjaman ${conflict.id}.`)
      }
    }
    booking.status = status
    syncRoomStatus(state, booking.room_id)
    saveState(state)
    return enrichBooking(state, booking)
  },

  deleteBooking(id: string): Booking {
    const state = loadState()
    const booking = state.bookings[id]
    if (!booking) throw new Error("Peminjaman tidak ditemukan.")
    const enriched = enrichBooking(state, booking)
    delete state.bookings[id]
    syncRoomStatus(state, booking.room_id)
    saveState(state)
    return enriched
  },
}
