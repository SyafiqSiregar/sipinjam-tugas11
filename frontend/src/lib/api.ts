import { demoStore } from "@/lib/demo-store"
import type {
  Booking,
  BookingStatus,
  DataMode,
  Room,
  RoomAvailability,
  RoomStatus,
  User,
  UserRole,
} from "@/types/sipinjam"

const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ||
  "http://127.0.0.1:8000"

let currentMode: DataMode = "demo"
let modeResolved = false

function isLocalBrowserHost(): boolean {
  if (typeof window === "undefined") return false
  const host = window.location.hostname
  return host === "localhost" || host === "127.0.0.1"
}

export function getDataMode(): DataMode {
  return currentMode
}

export async function detectBackendMode(): Promise<DataMode> {
  // Skip probing localhost from HTTPS public deployments (e.g. Vercel) unless VITE_API_BASE is explicitly configured
  const hasCustomApi = Boolean(import.meta.env.VITE_API_BASE)
  if (!hasCustomApi && !isLocalBrowserHost()) {
    currentMode = "demo"
    modeResolved = true
    return currentMode
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 1400)
  try {
    const res = await fetch(`${API_BASE}/health`, {
      signal: controller.signal,
    })
    currentMode = res.ok ? "api" : "demo"
  } catch {
    currentMode = "demo"
  } finally {
    window.clearTimeout(timer)
    modeResolved = true
  }
  return currentMode
}

async function ensureMode(): Promise<DataMode> {
  if (!modeResolved) {
    return detectBackendMode()
  }
  return currentMode
}

async function httpJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  })
  const payload = (await res.json().catch(() => ({}))) as {
    data?: T
    error?: string
  }
  if (!res.ok) {
    throw new Error(payload.error || `Permintaan gagal (HTTP ${res.status}).`)
  }
  return payload.data as T
}

export const sipinjamApi = {
  async login(email: string, password: string): Promise<User> {
    if ((await ensureMode()) === "demo") {
      return demoStore.login(email, password)
    }
    return httpJson<User>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  },

  async register(payload: {
    nama: string
    nim_nip: string
    email: string
    role: UserRole
    password: string
  }): Promise<User> {
    if ((await ensureMode()) === "demo") {
      return demoStore.register(payload)
    }
    return httpJson<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  async listRooms(q = "", status = ""): Promise<Room[]> {
    if ((await ensureMode()) === "demo") {
      return demoStore.listRooms(q, status)
    }
    const params = new URLSearchParams()
    if (q.trim()) params.set("q", q.trim())
    if (status.trim()) params.set("status", status.trim())
    const suffix = params.toString() ? `?${params.toString()}` : ""
    return httpJson<Room[]>(`/rooms${suffix}`)
  },

  async createRoom(payload: {
    nama_ruangan: string
    lokasi: string
    kapasitas: number
    status: RoomStatus
  }): Promise<Room> {
    if ((await ensureMode()) === "demo") {
      return demoStore.createRoom(payload)
    }
    return httpJson<Room>("/rooms", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  async updateRoom(
    id: string,
    payload: Partial<Pick<Room, "nama_ruangan" | "lokasi" | "kapasitas" | "status">>
  ): Promise<Room> {
    if ((await ensureMode()) === "demo") {
      return demoStore.updateRoom(id, payload)
    }
    return httpJson<Room>(`/rooms/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    })
  },

  async deleteRoom(id: string): Promise<Room> {
    if ((await ensureMode()) === "demo") {
      return demoStore.deleteRoom(id)
    }
    return httpJson<Room>(`/rooms/${id}`, { method: "DELETE" })
  },

  async getRoomAvailability(
    roomId: string,
    tanggal: string
  ): Promise<RoomAvailability> {
    if ((await ensureMode()) === "demo") {
      return demoStore.getRoomAvailability(roomId, tanggal)
    }
    return httpJson<RoomAvailability>(
      `/rooms/${roomId}/availability?tanggal=${encodeURIComponent(tanggal)}`
    )
  },

  async listBookings(userId?: string): Promise<Booking[]> {
    if ((await ensureMode()) === "demo") {
      return demoStore.listBookings(userId)
    }
    const suffix = userId ? `?user_id=${encodeURIComponent(userId)}` : ""
    return httpJson<Booking[]>(`/bookings${suffix}`)
  },

  async createBooking(payload: {
    user_id: string
    room_id: string
    tanggal: string
    jam_mulai: string
    jam_selesai: string
    keperluan: string
  }): Promise<Booking> {
    if ((await ensureMode()) === "demo") {
      return demoStore.createBooking(payload)
    }
    return httpJson<Booking>("/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  async updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
    if ((await ensureMode()) === "demo") {
      return demoStore.updateBookingStatus(id, status)
    }
    return httpJson<Booking>(`/bookings/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    })
  },

  async deleteBooking(id: string): Promise<Booking> {
    if ((await ensureMode()) === "demo") {
      return demoStore.deleteBooking(id)
    }
    return httpJson<Booking>(`/bookings/${id}`, { method: "DELETE" })
  },

  async listUsers(): Promise<User[]> {
    if ((await ensureMode()) === "demo") {
      return demoStore.listUsers()
    }
    return httpJson<User[]>("/users")
  },

  async createUser(payload: {
    nama: string
    nim_nip: string
    email: string
    role: UserRole
    password?: string
  }): Promise<User> {
    if ((await ensureMode()) === "demo") {
      return demoStore.register({
        ...payload,
        password: payload.password || "password123",
      })
    }
    return httpJson<User>("/users", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        password: payload.password || "password123",
      }),
    })
  },

  async updateUser(
    id: string,
    payload: Partial<Pick<User, "nama" | "nim_nip" | "email" | "role">>
  ): Promise<User> {
    if ((await ensureMode()) === "demo") {
      return demoStore.updateUser(id, payload)
    }
    return httpJson<User>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    })
  },

  async deleteUser(id: string): Promise<User> {
    if ((await ensureMode()) === "demo") {
      return demoStore.deleteUser(id)
    }
    return httpJson<User>(`/users/${id}`, { method: "DELETE" })
  },

  resetDemoData() {
    demoStore.reset()
  },
}
