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
import { CINEMAS, CITIES } from "@/data/cinemas"
import { ROOMS } from "@/data/rooms"
import { SHOWTIMES } from "@/data/showtimes"
import { ALL_MOVIES } from "@/data/movies"

const STATS = [
  {
    label: "Cines",
    value: CINEMAS.length,
    icon: Building2,
    hint: `${CITIES.length} ciudades`,
  },
  {
    label: "Salas",
    value: ROOMS.length,
    icon: Armchair,
    hint: "configuradas",
  },
  {
    label: "Funciones",
    value: SHOWTIMES.length,
    icon: Ticket,
    hint: "programadas",
  },
  {
    label: "Películas",
    value: ALL_MOVIES.length,
    icon: Clapperboard,
    hint: "en catálogo",
  },
]

export default function AdminOverviewPage() {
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
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              {CINEMAS.length} sedes · {ROOMS.length} salas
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
