import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { AuthView } from "@/components/auth/AuthView"
import { BookingsSection } from "@/components/bookings/BookingsSection"
import { OverviewSection } from "@/components/dashboard/OverviewSection"
import { AppShell } from "@/components/layout/AppShell"
import { RoomsSection } from "@/components/rooms/RoomsSection"
import { TeamProfileSection } from "@/components/team/TeamProfileSection"
import { UsersSection } from "@/components/users/UsersSection"
import { detectBackendMode, getDataMode, sipinjamApi } from "@/lib/api"
import type {
  Booking,
  BookingStatus,
  DashboardView,
  DataMode,
  Room,
  User,
} from "@/types/sipinjam"

const SESSION_KEY = "sipinjam_active_user_v1"

function loadStoredUser(): User | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(loadStoredUser)
  const [dataMode, setDataMode] = useState<DataMode>("demo")
  const [publicTeamPage, setPublicTeamPage] = useState<boolean>(
    () => window.location.hash === "#team"
  )
  const [activeView, setActiveView] = useState<DashboardView>(() =>
    window.location.hash === "#team" ? "team" : "overview"
  )
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState("R01")
  const [roomSearchPreset, setRoomSearchPreset] = useState("")

  const [rooms, setRooms] = useState<Room[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    detectBackendMode().then((mode) => setDataMode(mode))
  }, [])

  const loadAllData = useCallback(async (activeUser: User) => {
    setLoading(true)
    try {
      const bookingFilter = activeUser.role === "admin" ? undefined : activeUser.id
      const [roomsData, bookingsData, usersData] = await Promise.all([
        sipinjamApi.listRooms(),
        sipinjamApi.listBookings(bookingFilter),
        activeUser.role === "admin"
          ? sipinjamApi.listUsers()
          : Promise.resolve<User[]>([]),
      ])
      setRooms(roomsData)
      setBookings(bookingsData)
      setUsers(usersData)
      setDataMode(getDataMode())
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memuat data SIPINJAM."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) {
      loadAllData(user)
    }
  }, [user, loadAllData])

  function handleAuthenticated(nextUser: User, isNewAccount = false) {
    setUser(nextUser)
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextUser))
    } catch {
      // Ignore storage errors
    }
    setPublicTeamPage(false)
    setActiveView("overview")
    toast.success(
      isNewAccount
        ? `Akun ${nextUser.nama} berhasil dibuat.`
        : `Selamat datang, ${nextUser.nama}.`
    )
  }

  function handleLogout() {
    setUser(null)
    try {
      window.sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignore storage errors
    }
    setActiveView("overview")
    setPublicTeamPage(false)
    toast("Anda telah keluar dari SIPINJAM.")
  }

  async function handleSwitchDemoRole(email: string, password: string) {
    try {
      const switched = await sipinjamApi.login(email, password)
      setUser(switched)
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(switched))
      if (switched.role !== "admin" && activeView === "users") {
        setActiveView("overview")
      }
      toast.success(`Beralih ke akun ${switched.nama} (${switched.role}).`)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengganti akun demo."
      )
    }
  }

  async function handleResetDemo() {
    sipinjamApi.resetDemoData()
    if (user) {
      await loadAllData(user)
    }
    toast.success("Data demo dikembalikan ke kondisi awal.")
  }

  async function handleUpdateBookingStatus(
    bookingId: string,
    status: BookingStatus
  ) {
    if (!user) return
    try {
      await sipinjamApi.updateBookingStatus(bookingId, status)
      toast.success(
        `Peminjaman ${bookingId} ${status === "disetujui" ? "disetujui" : "ditolak"}.`
      )
      await loadAllData(user)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui status."
      )
    }
  }

  function handleSelectRoomForBooking(roomId: string) {
    setSelectedRoomForBooking(roomId)
    setActiveView("bookings")
  }

  if (!user) {
    if (publicTeamPage) {
      return (
        <TeamProfileSection
          standalone
          dataMode={dataMode}
          onBackToAuth={() => {
            setPublicTeamPage(false)
            window.history.replaceState(null, "", window.location.pathname)
          }}
        />
      )
    }
    return (
      <AuthView
        dataMode={dataMode}
        onAuthenticated={handleAuthenticated}
        onOpenTeamProfile={() => {
          setPublicTeamPage(true)
          window.history.replaceState(null, "", "#team")
        }}
      />
    )
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length

  return (
    <AppShell
      user={user}
      activeView={activeView}
      dataMode={dataMode}
      pendingCount={pendingCount}
      onNavigate={(view) => {
        if (view === "users" && user.role !== "admin") return
        setActiveView(view)
      }}
      onQuickBook={() => setActiveView("bookings")}
      onSwitchDemoRole={handleSwitchDemoRole}
      onResetDemo={handleResetDemo}
      onLogout={handleLogout}
    >
      {activeView === "overview" && (
        <OverviewSection
          user={user}
          rooms={rooms}
          bookings={bookings}
          loading={loading}
          onNavigate={setActiveView}
          onQuickSearchRooms={(q) => {
            setRoomSearchPreset(q)
            setActiveView("rooms")
          }}
          onSelectRoomForBooking={handleSelectRoomForBooking}
          onUpdateBookingStatus={handleUpdateBookingStatus}
        />
      )}

      {activeView === "rooms" && (
        <RoomsSection
          user={user}
          rooms={rooms}
          loading={loading}
          initialSearch={roomSearchPreset}
          onRefresh={() => loadAllData(user)}
          onBookRoom={handleSelectRoomForBooking}
        />
      )}

      {activeView === "bookings" && (
        <BookingsSection
          user={user}
          rooms={rooms}
          bookings={bookings}
          loading={loading}
          initialRoomId={selectedRoomForBooking}
          onRefresh={() => loadAllData(user)}
          onUpdateBookingStatus={handleUpdateBookingStatus}
        />
      )}

      {activeView === "users" && user.role === "admin" && (
        <UsersSection
          currentUser={user}
          users={users}
          loading={loading}
          onRefresh={() => loadAllData(user)}
        />
      )}

      {activeView === "team" && <TeamProfileSection dataMode={dataMode} />}
    </AppShell>
  )
}

export default App
