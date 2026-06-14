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
  CircleX,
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
import ConfirmDialog from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import type {
  Movie,
  Showtime,
  ShowtimeFormat,
  ShowtimeLanguage,
  MovieCategory,
  Cinema,
  Room
} from "@/types/cinema"
import {
  getAllCinesAdmin,
  getAllSalasAdmin,
  getAllFuncionesAdmin,
  createFuncionAdmin,
  updateFuncionAdmin,
  deleteFuncionAdmin,
  getPeliculas,
  mapPeliculaToMovie,
} from "@/services/api"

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

function roomCapacity(room: Room | undefined) {
  if (!room) return 100
  const calculated = room.rows.reduce(
    (sum, row) => sum + (room.seatsPerRow[row] ?? 0),
    0,
  )
  return calculated || 100
}

function mapApiFuncionToShowtime(
  apiFuncion: any,
  rooms: Room[],
): Showtime {
  const dateObj = new Date(apiFuncion.horario)
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dateObj)
  const time = dateObj.toLocaleTimeString("es-GT", {
    timeZone: "America/Guatemala",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
  const room = rooms.find((r) => r.id === apiFuncion.sala_id)

  return {
    id: apiFuncion.id,
    movieId: apiFuncion.pelicula_id,
    cinemaId: room?.cinemaId ?? 0,
    roomId: apiFuncion.sala_id,
    date,
    time,
    format: (apiFuncion.formato ?? "2D") as ShowtimeFormat,
    language: (apiFuncion.idioma ?? "ESP") as ShowtimeLanguage,
    price: apiFuncion.precio ?? 55,
    reservedSeats: [],
  }
}

const EMPTY_FORM = {
  movieId: 0,
  cinemaId: 0,
  roomId: 0,
  date: "2026-06-07",
  time: "18:00",
  format: "2D" as ShowtimeFormat,
  language: "ESP" as ShowtimeLanguage,
  price: 55,
}

export default function AdminShowtimesPage() {
  const [movies, setMovies] = React.useState<Movie[]>([])
  const [cinemas, setCinemas] = React.useState<Cinema[]>([])
  const [rooms, setRooms] = React.useState<Room[]>([])
  const [showtimes, setShowtimes] = React.useState<Showtime[]>([])

  const [showForm, setShowForm] = React.useState(false)
  const [editingId, setEditingId] = React.useState<number | null>(null)
  const [form, setForm] = React.useState(EMPTY_FORM)
  const [filterCinema, setFilterCinema] = React.useState<number | "all">("all")
  const [filterCategory, setFilterCategory] = React.useState<
    MovieCategory | "all"
  >("all")
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<number | null>(
    null
  )
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  React.useEffect(() => {
    async function loadData() {
      try {
        const token = localStorage.getItem("filmstars-token") ?? ""
        const [peliculasRes, cinesRes, salasRes, funcionesRes] = await Promise.all([
          getPeliculas(),
          getAllCinesAdmin(token),
          getAllSalasAdmin(token),
          getAllFuncionesAdmin(token),
        ])
        const mappedMovies = peliculasRes.peliculas.map(mapPeliculaToMovie)
        
        const mappedCines = (cinesRes.cines || []).map((apiCine: any) => ({
          id: apiCine.id,
          name: apiCine.nombre,
          cityId: apiCine.ciudad_id,
          address: apiCine.direccion,
        }))
        
        const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        const mappedSalas = (salasRes.salas || []).map((apiSala: any) => {
          const filas = apiSala.filas ?? 8
          const perRow = apiSala.asientos_por_fila ?? 12
          const rows = Array.from({ length: filas }, (_, i) => ALPHA[i])
          return {
            id: apiSala.id,
            cinemaId: apiSala.cine_id,
            name: apiSala.nombre,
            rows,
            seatsPerRow: Object.fromEntries(rows.map((r) => [r, perRow])),
            accessibleSeats: [],
          }
        })

        const mappedFunciones = (funcionesRes.funciones || []).map((apiFuncion: any) =>
          mapApiFuncionToShowtime(apiFuncion, mappedSalas)
        )
        
        setMovies(mappedMovies)
        setCinemas(mappedCines)
        setRooms(mappedSalas)
        setShowtimes(mappedFunciones)
        if (mappedCines.length > 0 || mappedMovies.length > 0) {
          setForm(p => ({
            ...p,
            movieId: mappedMovies[0]?.id ?? p.movieId,
            cinemaId: mappedCines[0]?.id ?? p.cinemaId,
          }))
        }
      } catch (err) {
        console.error("Error loading admin data:", err)
      }
    }
    loadData()
  }, [])

  const formCinemaRooms = rooms.filter((r) => r.cinemaId === form.cinemaId)

  // Keep roomId valid when cinema changes
  React.useEffect(() => {
    if (formCinemaRooms.length > 0 && !formCinemaRooms.some((r) => r.id === form.roomId)) {
      setForm((p) => ({ ...p, roomId: formCinemaRooms[0]?.id ?? 0 }))
    }
  }, [form.cinemaId, formCinemaRooms])

  function movieById(id: number) {
    return movies.find((m) => m.id === id)
  }
  function cinemaById(id: number) {
    return cinemas.find((c) => c.id === id)
  }
  function roomById(id: number) {
    return rooms.find((r) => r.id === id)
  }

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
    setForm({
      ...EMPTY_FORM,
      movieId: movies[0]?.id ?? 0,
      cinemaId: cinemas[0]?.id ?? 0,
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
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
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.roomId || !form.movieId) return
    
    const token = localStorage.getItem("filmstars-token") ?? ""
    const selectedRoom = rooms.find((r) => r.id === Number(form.roomId))
    const data = {
      sala_id: Number(form.roomId),
      pelicula_id: Number(form.movieId),
      horario: `${form.date}T${form.time}:00-06:00`,
      asientos_disponibles: roomCapacity(selectedRoom),
      precio: Number(form.price),
      formato: form.format,
      idioma: form.language,
    }

    try {
      if (editingId !== null) {
        const res = await updateFuncionAdmin(editingId, data, token)
        setShowtimes((prev) =>
          prev.map((s) =>
            s.id === editingId ? mapApiFuncionToShowtime(res, rooms) : s
          )
        )
      } else {
        const res = await createFuncionAdmin(data, token)
        setShowtimes((prev) => [
          ...prev,
          mapApiFuncionToShowtime(res, rooms),
        ])
      }
      setForm(EMPTY_FORM)
      setShowForm(false)
      setEditingId(null)
    } catch (err) {
      setErrorMsg("Error al guardar función")
      console.error(err)
    }
  }

  function handleDelete(id: number) {
    setDeleteConfirmId(id)
  }

  function executeDelete() {
    if (deleteConfirmId === null) return
    const token = localStorage.getItem("filmstars-token") ?? ""
    const id = deleteConfirmId
    setDeleteConfirmId(null)

    deleteFuncionAdmin(id, token)
      .then(() => setShowtimes((prev) => prev.filter((s) => s.id !== id)))
      .catch((err: any) => setErrorMsg(err.message || "Error al eliminar función"))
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
                  {movies.map((m) => (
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
                  {cinemas.map((c) => (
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
            {cinemas.map((c) => (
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

      {errorMsg && (
        <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive shadow-lg">
          <CircleX className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            className="ml-2 rounded-full p-1 hover:bg-destructive/20"
          >
            <CircleX className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <ConfirmDialog
        open={deleteConfirmId !== null}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
        title="Eliminar función"
        description="¿Seguro que deseas eliminar esta función?"
        confirmLabel="Eliminar"
        onConfirm={executeDelete}
      />
    </div>
  )
}
