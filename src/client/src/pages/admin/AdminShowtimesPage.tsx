import * as React from "react"
import {
  CalendarClock,
  Plus,
  Clock,
  Film,
  Building2,
  Armchair,
  Trash2,
  Sparkles,
  Ticket,
  Repeat,
  Languages,
  Pencil,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { CINEMAS } from "@/data/cinemas"
import { ROOMS } from "@/data/rooms"
import { SHOWTIMES } from "@/data/showtimes"
import { ALL_MOVIES } from "@/data/movies"
import type {
  Showtime,
  ShowtimeFormat,
  ShowtimeLanguage,
  MovieCategory,
} from "@/types/cinema"

const FORMATS: ShowtimeFormat[] = ["2D", "3D", "IMAX", "4DX"]
const LANGUAGES: { value: ShowtimeLanguage; label: string }[] = [
  { value: "ESP", label: "Español" },
  { value: "SUB", label: "Subtitulada" },
]

const CATEGORY_META: Record<
  MovieCategory,
  { label: string; icon: typeof Sparkles }
> = {
  estreno: { label: "Estreno", icon: Sparkles },
  preventa: { label: "Pre-venta", icon: Ticket },
  reestreno: { label: "Re-estreno", icon: Repeat },
}

const CATEGORY_FILTERS: { value: MovieCategory | "all"; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "estreno", label: "Estrenos" },
  { value: "preventa", label: "Pre-ventas" },
  { value: "reestreno", label: "Re-estrenos" },
]

function movieById(id: number) {
  return ALL_MOVIES.find((m) => m.id === id)
}
function cinemaById(id: number) {
  return CINEMAS.find((c) => c.id === id)
}
function roomById(id: number) {
  return ROOMS.find((r) => r.id === id)
}

function formatDate(date: string) {
  const d = new Date(date + "T00:00:00")
  return d.toLocaleDateString("es-GT", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

const selectClass =
  "h-9 w-full appearance-none rounded-2xl border border-transparent bg-input/50 pl-3 pr-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 [&>option]:bg-popover [&>option]:text-popover-foreground"

function SelectField({
  className,
  children,
  ...props
}: React.ComponentProps<"select"> & { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <select className={selectClass} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}

const EMPTY_FORM = {
  movieId: ALL_MOVIES[0]?.id ?? 0,
  cinemaId: CINEMAS[0]?.id ?? 0,
  roomId: 0,
  date: "2026-06-07",
  time: "18:00",
  format: "2D" as ShowtimeFormat,
  language: "ESP" as ShowtimeLanguage,
  price: 55,
}

export default function AdminShowtimesPage() {
  const [showtimes, setShowtimes] = React.useState<Showtime[]>(SHOWTIMES)
  const [showForm, setShowForm] = React.useState(false)
  const [editingId, setEditingId] = React.useState<number | null>(null)
  const [form, setForm] = React.useState(EMPTY_FORM)
  const [filterCinema, setFilterCinema] = React.useState<number | "all">("all")
  const [filterCategory, setFilterCategory] = React.useState<
    MovieCategory | "all"
  >("all")

  const formCinemaRooms = ROOMS.filter((r) => r.cinemaId === form.cinemaId)

  // Keep roomId valid when cinema changes
  React.useEffect(() => {
    if (!formCinemaRooms.some((r) => r.id === form.roomId)) {
      setForm((p) => ({ ...p, roomId: formCinemaRooms[0]?.id ?? 0 }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.cinemaId])

  const filtered = showtimes.filter((s) => {
    if (filterCinema !== "all" && s.cinemaId !== filterCinema) return false
    if (filterCategory !== "all") {
      const movie = movieById(s.movieId)
      if (!movie || movie.category !== filterCategory) return false
    }
    return true
  })

  const sorted = [...filtered].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time)
  )

  function openNew() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  function openEdit(s: Showtime) {
    setEditingId(s.id)
    setForm({
      movieId: s.movieId,
      cinemaId: s.cinemaId,
      roomId: s.roomId,
      date: s.date,
      time: s.time,
      format: s.format,
      language: s.language,
      price: s.price,
    })
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.roomId) return
    if (editingId !== null) {
      setShowtimes((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                movieId: Number(form.movieId),
                cinemaId: Number(form.cinemaId),
                roomId: Number(form.roomId),
                date: form.date,
                time: form.time,
                format: form.format,
                language: form.language,
                price: Number(form.price),
              }
            : s
        )
      )
    } else {
      const id = Math.max(0, ...showtimes.map((s) => s.id)) + 1
      setShowtimes((prev) => [
        ...prev,
        {
          id,
          movieId: Number(form.movieId),
          cinemaId: Number(form.cinemaId),
          roomId: Number(form.roomId),
          date: form.date,
          time: form.time,
          format: form.format,
          language: form.language,
          price: Number(form.price),
          reservedSeats: [],
        },
      ])
    }
    setForm(EMPTY_FORM)
    setShowForm(false)
    setEditingId(null)
  }

  function handleDelete(id: number) {
    setShowtimes((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Gestión de Horarios y Funciones
          </h1>
          <p className="text-sm text-muted-foreground">
            Asigna películas a salas en horarios determinados.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> Nueva función
        </Button>
      </div>

      {/* Showtime form (create + edit) */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {editingId !== null ? "Editar función" : "Programar función"}
            </CardTitle>
            <CardDescription>
              Selecciona película, sala, horario y tipo de función.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                <label className="text-xs font-medium text-muted-foreground">
                  Película
                </label>
                <SelectField
                  value={form.movieId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, movieId: Number(e.target.value) }))
                  }
                >
                  {ALL_MOVIES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({CATEGORY_META[m.category].label})
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Cine
                </label>
                <SelectField
                  value={form.cinemaId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cinemaId: Number(e.target.value) }))
                  }
                >
                  {CINEMAS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Sala
                </label>
                <SelectField
                  value={form.roomId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, roomId: Number(e.target.value) }))
                  }
                >
                  {formCinemaRooms.length === 0 && (
                    <option value={0}>Sin salas</option>
                  )}
                  {formCinemaRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Precio (Q)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, price: Number(e.target.value) }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Fecha
                </label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Hora
                </label>
                <Input
                  type="time"
                  value={form.time}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, time: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Formato
                </label>
                <SelectField
                  value={form.format}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      format: e.target.value as ShowtimeFormat,
                    }))
                  }
                >
                  {FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Idioma
                </label>
                <SelectField
                  value={form.language}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      language: e.target.value as ShowtimeLanguage,
                    }))
                  }
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="rounded-2xl bg-muted/50 p-3 text-xs text-muted-foreground sm:col-span-2 lg:col-span-3">
                La función se clasifica automáticamente como{" "}
                <span className="font-semibold text-foreground">
                  {
                    CATEGORY_META[
                      movieById(form.movieId)?.category ?? "estreno"
                    ].label
                  }
                </span>{" "}
                según la categoría de la película seleccionada.
              </div>

              <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
                <Button type="submit" disabled={!form.roomId}>
                  {editingId !== null ? "Guardar cambios" : "Programar función"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowForm(false)
                    setEditingId(null)
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-1 items-center gap-2 sm:flex-initial">
          <span className="text-xs font-medium text-muted-foreground">
            Cine:
          </span>
          <SelectField
            value={filterCinema}
            onChange={(e) =>
              setFilterCinema(
                e.target.value === "all" ? "all" : Number(e.target.value)
              )
            }
            className="w-full sm:w-56"
          >
            <option value="all">Todos</option>
            {CINEMAS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_FILTERS.map((cat) => (
            <Button
              key={cat.value}
              size="sm"
              variant={filterCategory === cat.value ? "default" : "outline"}
              onClick={() => setFilterCategory(cat.value)}
            >
              {cat.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Showtimes list */}
      <div>
        <p className="mb-3 text-sm text-muted-foreground">
          {sorted.length} {sorted.length === 1 ? "función" : "funciones"}
        </p>

        {sorted.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
            No hay funciones con estos filtros.
          </div>
        ) : (
          <div className="space-y-3">
            {sorted.map((s) => {
              const movie = movieById(s.movieId)
              const cinema = cinemaById(s.cinemaId)
              const room = roomById(s.roomId)
              const meta = movie
                ? CATEGORY_META[movie.category]
                : CATEGORY_META.estreno
              const CatIcon = meta.icon
              return (
                <Card key={s.id} size="sm">
                  <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-muted">
                        <Film className="h-5 w-5 text-foreground" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-foreground">
                            {movie?.title ?? "Película"}
                          </p>
                          <Badge variant="secondary" className="gap-1">
                            <CatIcon className="h-3 w-3" /> {meta.label}
                          </Badge>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {cinema?.name ?? "—"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Armchair className="h-3 w-3" />
                            {room?.name ?? "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <Badge variant="outline" className="gap-1">
                        <CalendarClock className="h-3 w-3" />
                        {formatDate(s.date)}
                      </Badge>
                      <Badge variant="outline" className="gap-1">
                        <Clock className="h-3 w-3" />
                        {s.time}
                      </Badge>
                      <Badge variant="outline">{s.format}</Badge>
                      <Badge variant="outline" className="gap-1">
                        <Languages className="h-3 w-3" />
                        {s.language}
                      </Badge>
                      <Badge variant="secondary">Q{s.price}</Badge>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(s)}
                        aria-label="Editar función"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(s.id)}
                        aria-label="Eliminar función"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
