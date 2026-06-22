import * as React from "react"
import { NavLink, Outlet } from "react-router-dom"
import {
  LayoutDashboard,
  Building2,
  Clapperboard,
  CalendarClock,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  ScanLine,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

const NAV_ITEMS = [
  { to: "/admin", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/admin/cines", label: "Cines y Salas", icon: Building2, end: false },
  { to: "/admin/peliculas", label: "Películas", icon: Clapperboard, end: false },
  {
    to: "/admin/funciones",
    label: "Horarios y Funciones",
    icon: CalendarClock,
    end: false,
  },
  {
    to: "/admin/validar-boleto",
    label: "Validar Boletos",
    icon: ScanLine,
    end: false,
  },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { logout } = useAuth()

  return (
    <div className="flex h-full flex-col gap-1">
      <div className="mb-4 flex items-center gap-2 px-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
          <ShieldCheck className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-foreground">Panel Admin</p>
          <p className="text-xs text-muted-foreground">FilmStars</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-1 pt-4">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={() => { logout(); window.location.href = "/" }}
        >
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </Button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      {/* Mobile top bar */}
      <div className="mb-4 flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary">
            <ShieldCheck className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold text-foreground">Panel Admin</span>
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>
      </div>

      {mobileOpen && (
        <div className="mb-4 rounded-3xl border border-border bg-card p-3 md:hidden">
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <aside className="sticky top-6 hidden h-[calc(100svh-3rem)] w-60 shrink-0 rounded-3xl border border-border bg-card p-3 md:block">
          <SidebarContent />
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
