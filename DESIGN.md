# Design System — SIPINJAM

## Mode & Visual Strategy

- **Surface Mode:** `Operate` (operational room-booking dashboard).
- **Color Strategy:** `Restrained` institutional canvas anchored in Tel-U Academic Navy (`--primary`), separated from navigation via a cooler neutral `--sidebar` layer, with full Light/Dark semantic token parity in [src/index.css](file:///c:/Users/Syafiq/Desktop/awan/sipinjam/frontend/src/index.css).
- **Component Foundation:** `shadcn/ui` (`style: radix-nova`, `base: radix`, `iconLibrary: lucide`, Tailwind CSS v4).

## Color Tokens (`src/index.css`)

| Role | CSS Variable | Light (`:root`) | Dark (`.dark`) |
|---|---|---|---|
| Canvas | `--background` | `oklch(0.984 0.004 248)` | `oklch(0.155 0.018 252)` |
| Surface Card | `--card` | `oklch(1 0 0)` | `oklch(0.20 0.022 252)` |
| Sidebar Layer | `--sidebar` | `oklch(0.962 0.009 248)` | `oklch(0.18 0.02 252)` |
| Brand Primary | `--primary` | `oklch(0.355 0.082 252)` | `oklch(0.67 0.135 248)` |
| Muted Text | `--muted-foreground` | `oklch(0.455 0.024 252)` | `oklch(0.72 0.02 248)` |
| Success Badge | `--status-success` / `-foreground` | `oklch(0.945 0.045 152)` / `oklch(0.32 0.105 152)` | `oklch(0.27 0.055 155)` / `oklch(0.86 0.11 152)` |
| Warning Badge | `--status-warning` / `-foreground` | `oklch(0.95 0.055 82)` / `oklch(0.37 0.105 64)` | `oklch(0.29 0.06 74)` / `oklch(0.88 0.11 82)` |
| Info Badge | `--status-info` / `-foreground` | `oklch(0.942 0.036 250)` / `oklch(0.33 0.11 252)` | `oklch(0.28 0.065 252)` / `oklch(0.86 0.095 248)` |
| Destructive | `--destructive` | `oklch(0.555 0.215 25)` | `oklch(0.67 0.20 24)` |

## Typography

- **UI Sans (`--font-sans`):** `Plus Jakarta Sans`, falling back to `Geist Variable` and system sans.
- **Data / Monospace (`--font-mono`):** `JetBrains Mono` reserved strictly for codes (`R01`, `B01`, NIM) and schedule times (`08:00 - 10:00`) with `tabular-nums`.

## Component Vocabulary

- **Shell:** `SidebarProvider`, `Sidebar`, `SidebarInset`, `Breadcrumb`, `DropdownMenu`.
- **Data Display:** `Card`, `ChartContainer` (Recharts `BarChart`), `Table`, `Badge` (`success`, `warning`, `info`, `destructive`, `secondary`, `outline`), `Avatar` + `AvatarFallback`.
- **Forms & Controls:** `FieldGroup`, `Field`, `FieldLabel`, `InputGroup` + `InputGroupInput`, `Select` + `SelectGroup`, `ToggleGroup`, `Tabs`.
- **Overlays & States:** `Dialog`, `AlertDialog`, `Alert`, `Empty`, `Skeleton`, `Spinner`, `Sonner` toast.
