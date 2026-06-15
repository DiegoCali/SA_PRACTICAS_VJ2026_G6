import * as React from "react"
import { Link } from "react-router-dom"
import {
  Building2,
  CalendarClock,
  Clapperboard,
  MapPin,
  ArrowRight,
  Sparkles,
  Ticket,
  Armchair,
  Loader2,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getPeliculas } from "@/services/api"

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000"
const TOKEN_KEY = "filmstars-token"

interface StatsData {
  cines: number
  salas: number
  funciones: number
  peliculas: number
  ciudades: number
}

export default function AdminOverviewPage() {
  const [stats, setStats] = React.useState<StatsData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    async function fetchStats() {
      try {
        const token = localStorage.getItem(TOKEN_KEY)
        const headers: Record<string, string> = token
          ? { Authorization: `Bearer ${token}` }
          : {}

        const [cinesRes, salasRes, funcionesRes, peliculasRes] = await Promise.all([
          fetch(`${API_URL}/admin/cines`, { headers }),
          fetch(`${API_URL}/admin/salas`, { headers }),
          fetch(`${API_URL}/admin/funciones`, { headers }),
          getPeliculas(),
        ])

        if (!cinesRes.ok || !salasRes.ok || !funcionesRes.ok) {
          throw new Error("Error al cargar estadísticas")
        }

        const cinesData = await cinesRes.json()
        const salasData = await salasRes.json()
        const funcionesData = await funcionesRes.json()

        const cines = Array.isArray(cinesData.cines) ? cinesData.cines : []
        const salas = Array.isArray(salasData.salas) ? salasData.salas : []
        const funciones = Array.isArray(funcionesData.funciones) ? funcionesData.funciones : []
        const peliculas = Array.isArray(peliculasRes) ? peliculasRes : []

        const distinctCiudades = new Set(
          cines.map((c: any) => c.ciudad_id ?? c.ciudadId)
        )

        setStats({
          cines: cines.length,
          salas: salas.length,
          funciones: funciones.length,
          peliculas: peliculas.length,
          ciudades: distinctCiudades.size || 1,
        })
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="py-20 text-center text-sm text-destructive">
        {error || "Error al cargar estadísticas"}
      </div>
    )
  }

  const STATS = [
    { label: "Cines", value: stats.cines, icon: Building2, hint: `${stats.ciudades} ciudades` },
    { label: "Salas", value: stats.salas, icon: Armchair, hint: "configuradas" },
    { label: "Funciones", value: stats.funciones, icon: Ticket, hint: "programadas" },
    { label: "Películas", value: stats.peliculas, icon: Clapperboard, hint: "en catálogo" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Resumen</h1>
        <p className="text-sm text-muted-foreground">
          Administra la configuración física y la programación de FilmStars.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat) => (
          <Card
            key={stat.label}
            size="sm"
            className="transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-foreground/10"
          >
            <CardContent className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
                <stat.icon className="h-5 w-5 text-foreground" />
              </div>
              <div className="leading-tight">
                <p className="text-2xl font-bold text-foreground">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stat.label} · {stat.hint}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modules */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              <Building2 className="h-5 w-5 text-foreground" />
            </div>
            <CardTitle className="text-lg">Gestión de Cines y Salas</CardTitle>
            <CardDescription>
              Configura sedes físicas, el número de salas y su mapa base de
              asientos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {stats.cines} sedes · {stats.salas} salas
            </div>
            <Button asChild className="w-full">
              <Link to="/admin/cines">
                Administrar cines <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              <Clapperboard className="h-5 w-5 text-foreground" />
            </div>
            <CardTitle className="text-lg">Gestión de Películas</CardTitle>
            <CardDescription>
              Importa múltiples películas por CSV para cargar el catálogo más rápido.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              {stats.peliculas} títulos en catálogo
            </div>
            <Button asChild className="w-full">
              <Link to="/admin/peliculas">
                Administrar películas <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              <CalendarClock className="h-5 w-5 text-foreground" />
            </div>
            <CardTitle className="text-lg">
              Gestión de Horarios y Funciones
            </CardTitle>
            <CardDescription>
              Asigna películas a salas en horarios determinados, definiendo si
              son Estreno, Pre-venta o Re-estreno.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" /> Estreno
              </Badge>
              <Badge variant="secondary">Pre-venta</Badge>
              <Badge variant="secondary">Re-estreno</Badge>
            </div>
            <Button asChild className="w-full">
              <Link to="/admin/funciones">
                Administrar funciones <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
