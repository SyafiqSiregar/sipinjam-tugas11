import type { ReactNode } from "react"
import { cn } from "cn"
import {
  Building2Icon,
  CalendarCheck2Icon,
  CalendarDaysIcon,
  ChevronsUpDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  RotateCcwIcon,
  SunIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { DataModeBadge, RoleBadge } from "@/components/shared/StatusBadges"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { PROJECT_META } from "@/lib/team-data"
import type { DashboardView, DataMode, User } from "@/types/sipinjam"

interface AppShellProps {
  user: User
  activeView: DashboardView
  dataMode: DataMode
  pendingCount: number
  onNavigate: (view: DashboardView) => void
  onQuickBook: () => void
  onSwitchDemoRole: (email: string, password: string) => void
  onResetDemo: () => void
  onLogout: () => void
  children: ReactNode
}

const VIEW_LABELS: Record<DashboardView, string> = {
  overview: "Ringkasan",
  rooms: "Daftar Ruangan",
  bookings: "Peminjaman & Jadwal",
  users: "Manajemen Pengguna",
  team: "Profil Anggota",
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function AppShell({
  user,
  activeView,
  dataMode,
  pendingCount,
  onNavigate,
  onQuickBook,
  onSwitchDemoRole,
  onResetDemo,
  onLogout,
  children,
}: AppShellProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const isAdmin = user.role === "admin"

  const navItems: Array<{
    view: DashboardView
    label: string
    icon: React.ComponentType
    badge?: number
    adminOnly?: boolean
  }> = [
    { view: "overview", label: "Ringkasan", icon: LayoutDashboardIcon },
    { view: "rooms", label: "Daftar Ruangan", icon: Building2Icon },
    {
      view: "bookings",
      label: "Peminjaman",
      icon: CalendarCheck2Icon,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      view: "users",
      label: "Pengguna",
      icon: UserCogIcon,
      adminOnly: true,
    },
  ]

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                onClick={() => onNavigate("overview")}
                tooltip={PROJECT_META.appName}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <CalendarDaysIcon className="size-4" aria-hidden="true" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {PROJECT_META.appName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Ruang Kampus Tel-U
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Operasional</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems
                  .filter((item) => !item.adminOnly || isAdmin)
                  .map((item) => {
                    const Icon = item.icon
                    return (
                      <SidebarMenuItem key={item.view}>
                        <SidebarMenuButton
                          isActive={activeView === item.view}
                          tooltip={item.label}
                          onClick={() => onNavigate(item.view)}
                        >
                          <Icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                        {item.badge !== undefined && (
                          <SidebarMenuBadge className="tabular-nums">
                            {item.badge}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    )
                  })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Tugas 12 PaaS</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeView === "team"}
                    tooltip="Profil Anggota Kelompok"
                    onClick={() => onNavigate("team")}
                  >
                    <UsersIcon />
                    <span>Profil Anggota</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="size-8 rounded-lg">
                      <AvatarFallback className="rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
                        {getInitials(user.nama)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{user.nama}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                    <ChevronsUpDownIcon className="ml-auto" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="top"
                  align="end"
                  className="w-60"
                >
                  <DropdownMenuLabel className="flex items-center justify-between gap-2 font-normal">
                    <span className="truncate text-xs text-muted-foreground">
                      {user.nim_nip}
                    </span>
                    <RoleBadge role={user.role} />
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      Ganti Akun Demo Cepat
                    </DropdownMenuLabel>
                    <DropdownMenuItem
                      onClick={() =>
                        onSwitchDemoRole(
                          "admin@telkomuniversity.ac.id",
                          "admin123"
                        )
                      }
                    >
                      Admin Sarpras
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        onSwitchDemoRole(
                          "budi@telkomuniversity.ac.id",
                          "password123"
                        )
                      }
                    >
                      Mahasiswa (Budi Santoso)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        onSwitchDemoRole(
                          "sari@telkomuniversity.ac.id",
                          "password123"
                        )
                      }
                    >
                      Dosen (Dr. Sari Wijaya)
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  {dataMode === "demo" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem onClick={onResetDemo}>
                          <RotateCcwIcon />
                          Reset Data Demo
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={onLogout}
                    >
                      <LogOutIcon />
                      Keluar
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/90 px-4 backdrop-blur-xs">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink
                    href="#overview"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate("overview")
                    }}
                  >
                    {PROJECT_META.appName}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{VIEW_LABELS[activeView]}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <DataModeBadge mode={dataMode} />
            </div>
            {activeView !== "bookings" && (
              <Button size="sm" onClick={onQuickBook}>
                <PlusIcon data-icon="inline-start" aria-hidden="true" />
                <span className="hidden sm:inline">Ajukan Peminjaman</span>
                <span className="sm:hidden">Pinjam</span>
              </Button>
            )}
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
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 pb-24 sm:p-6 md:pb-6">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar (one-thumb switching on phones) */}
        <nav
          aria-label="Navigasi cepat seluler"
          className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-around border-t bg-card/95 px-2 backdrop-blur-md md:hidden"
        >
          {(
            [
              {
                view: "overview" as const,
                label: "Ringkasan",
                icon: LayoutDashboardIcon,
              },
              {
                view: "rooms" as const,
                label: "Ruangan",
                icon: Building2Icon,
              },
              {
                view: "bookings" as const,
                label: "Pinjaman",
                icon: CalendarCheck2Icon,
                badge: pendingCount > 0 ? pendingCount : undefined,
              },
              {
                view: "team" as const,
                label: "Tim",
                icon: UsersIcon,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = activeView === item.view
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 min-w-14 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{item.label}</span>
                {"badge" in item && item.badge !== undefined && (
                  <span className="absolute top-1 right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </SidebarInset>
    </SidebarProvider>
  )
}
