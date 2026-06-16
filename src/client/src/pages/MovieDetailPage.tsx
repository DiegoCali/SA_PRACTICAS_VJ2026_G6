import * as React from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Clock,
  Calendar,
  ChevronLeft,
  Ticket,
  MapPin,
  Building2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import MovieCarousel from "@/components/features/MovieCarousel"
import {
  getPeliculaById,
  getPeliculas,
  getCiudades,
  getCinesByCiudad,
  getFuncionesByCine,
  getFuncionDetalle,
  mapPeliculaToMovie,
  type ApiCiudad,
  type ApiCine,
  type ApiFuncion,
} from "@/services/api"
import { useBooking } from "@/contexts/BookingContext"
import { useAuth } from "@/contexts/AuthContext"
import type { Movie, Showtime } from "@/types/cinema"

const CATEGORY_LABELS: Record<string, string> = {
  estreno: "Estreno",
  preventa: "Pre-venta",
  reestreno: "Re-estreno",
}

function StepLabel({ number, label }: { number: number; label: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
        {number}
      </span>
      <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
    </div>
  )
}

function formatHora(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("es-GT", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Guatemala",
    hour12: false,
  })
}

function formatFecha(isoString: string): string {
  return new Date(isoString).toLocaleDateString("es-GT", {
    timeZone: "America/Guatemala",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { setShowtime } = useBooking()
  const { isAuthenticated } = useAuth()

  const [movie, setMovie] = React.useState<Movie | null>(null)
  const [allMovies, setAllMovies] = React.useState<Movie[]>([])
  const [loadingMovie, setLoadingMovie] = React.useState(true)

  const [cities, setCities] = React.useState<ApiCiudad[]>([])
  const [cinemas, setCinemas] = React.useState<ApiCine[]>([])
  const [funciones, setFunciones] = React.useState<ApiFuncion[]>([])
  const [loadingCinemas, setLoadingCinemas] = React.useState(false)
  const [loadingFunciones, setLoadingFunciones] = React.useState(false)

  const [selectedCityId, setSelectedCityId] = React.useState<number | null>(null)
  const [selectedCinema, setSelectedCinema] = React.useState<ApiCine | null>(null)
  const [selectedFuncion, setSelectedFuncion] = React.useState<ApiFuncion | null>(null)

  React.useEffect(() => {
    window.scrollTo(0, 0)
    setSelectedCityId(null)
    setSelectedCinema(null)
    setSelectedFuncion(null)
    setCinemas([])
    setFunciones([])

    const numId = Number(id)
    setLoadingMovie(true)
    Promise.all([
      getPeliculaById(numId).then(mapPeliculaToMovie),
      getPeliculas().then((data) => data.peliculas.map(mapPeliculaToMovie)),
    ])
      .then(([pelicula, todas]) => {
        setMovie(pelicula)
        setAllMovies(todas)
      })
      .catch(console.error)
      .finally(() => setLoadingMovie(false))
  }, [id])

  React.useEffect(() => {
    getCiudades().then(setCities).catch(console.error)
  }, [])

  async function handleCityChange(cityId: number) {
    setSelectedCityId(cityId)
    setSelectedCinema(null)
    setSelectedFuncion(null)
    setFunciones([])
    setLoadingCinemas(true)
    try {
      setCinemas(await getCinesByCiudad(cityId))
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingCinemas(false)
    }
  }

  async function handleCinemaChange(cinema: ApiCine) {
    setSelectedCinema(cinema)
    setSelectedFuncion(null)
    setLoadingFunciones(true)
    try {
      const data = await getFuncionesByCine(cinema.id)
      setFunciones(data.filter((f) => f.pelicula_id === Number(id)))
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingFunciones(false)
    }
  }

  async function handleBuy() {
    if (!selectedFuncion || !selectedCinema || !movie) return

    const detalle = await getFuncionDetalle(selectedFuncion.id)

    const showtime: Showtime = {
      id: selectedFuncion.id,
      movieId: selectedFuncion.pelicula_id,
      cinemaId: selectedCinema.id,
      roomId: detalle.sala_id,
      date: formatFecha(selectedFuncion.horario),
      time: formatHora(selectedFuncion.horario),
      format: (detalle.formato ?? selectedFuncion.formato ?? "2D") as Showtime["format"],
      language: (detalle.idioma ?? selectedFuncion.idioma ?? "ESP") as Showtime["language"],
      price: detalle.precio ?? selectedFuncion.precio ?? 55,
      reservedSeats: [],
      filas: detalle.sala_filas,
      asientosPorFila: detalle.sala_asientos_por_fila,
    }

    setShowtime(showtime, {
      movieTitle: selectedFuncion.titulo_pelicula,
      cinemaName: selectedCinema.nombre,
      salaName: selectedFuncion.sala,
    })

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/seleccion/${selectedFuncion.id}` } },
      })
    } else {
      navigate(`/seleccion/${selectedFuncion.id}`)
    }
  }

  if (loadingMovie) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
        <div className="py-20 text-center text-muted-foreground">
          Cargando película...
        </div>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Película no encontrada.{" "}
        <Link to="/peliculas" className="underline">
          Ver cartelera
        </Link>
      </div>
    )
  }

  const hours = Math.floor(movie.duration / 60)
  const mins = movie.duration % 60

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      <Link
        to="/peliculas"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> Cartelera
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid gap-8 md:grid-cols-[280px_1fr]"
      >
        {/* Poster */}
        <div className="mx-auto w-full max-w-xs md:mx-0">
          <img
            src={movie.poster}
            alt={movie.title}
            className="aspect-[2/3] w-full rounded-2xl object-cover shadow-lg"
          />
        </div>

        {/* Detalles */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {CATEGORY_LABELS[movie.category] ?? movie.category}
            </Badge>
          </div>

          <h1 className="mb-2 text-3xl font-bold text-foreground">
            {movie.title}
          </h1>

          <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {movie.duration > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {hours > 0 ? `${hours}h ` : ""}
                {mins}min
              </span>
            )}
            {movie.releaseDate && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {movie.releaseDate}
              </span>
            )}
          </div>

          {movie.genres.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1">
              {movie.genres.map((g) => (
                <Badge key={g} variant="secondary">
                  {g}
                </Badge>
              ))}
            </div>
          )}

          {movie.synopsis && (
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              {movie.synopsis}
            </p>
          )}

          {/* Picker ciudad / cine / función */}
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-5 py-3">
              <Ticket className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Comprar boletos
              </h2>
            </div>

            <CardContent className="space-y-0 p-5">
              {/* Step 1 — Ciudad */}
              <div>
                <StepLabel number={1} label="Ciudad" />
                <div className="flex flex-wrap gap-2">
                  {cities.map((city) => (
                    <Button
                      key={city.id}
                      size="sm"
                      variant={
                        selectedCityId === city.id ? "default" : "outline"
                      }
                      className="gap-1.5"
                      onClick={() => handleCityChange(city.id)}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {city.nombre}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Step 2 — Cine */}
              <AnimatePresence>
                {selectedCityId && (
                  <motion.div
                    key="cinema-step"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <Separator className="my-4" />
                    <StepLabel number={2} label="Cine" />
                    {loadingCinemas ? (
                      <p className="text-sm text-muted-foreground">
                        Cargando cines...
                      </p>
                    ) : cinemas.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay cines en esta ciudad.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {cinemas.map((cinema) => {
                          const isSelected = selectedCinema?.id === cinema.id
                          return (
                            <button
                              key={cinema.id}
                              onClick={() => handleCinemaChange(cinema)}
                              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                                isSelected
                                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                                  : "border-border hover:border-primary/50 hover:bg-muted/50"
                              }`}
                            >
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isSelected ? "bg-primary" : "bg-muted"}`}
                              >
                                <Building2
                                  className={`h-4 w-4 ${isSelected ? "text-primary-foreground" : "text-muted-foreground"}`}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {cinema.nombre}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {cinema.direccion}
                                </p>
                              </div>
                              {isSelected && (
                                <div className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step 3 — Función / Horario */}
              <AnimatePresence>
                {selectedCinema && (
                  <motion.div
                    key="funcion-step"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <Separator className="my-4" />
                    <StepLabel number={3} label="Horario" />
                    {loadingFunciones ? (
                      <p className="text-sm text-muted-foreground">
                        Cargando funciones...
                      </p>
                    ) : funciones.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay funciones disponibles para esta película en este
                        cine.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-3">
                        {funciones.map((fn) => {
                          const isSelected = selectedFuncion?.id === fn.id
                          return (
                            <button
                              key={fn.id}
                              onClick={() => setSelectedFuncion(fn)}
                              className={`flex w-[150px] flex-col items-start rounded-xl border px-4 py-3 text-left transition-all ${
                                isSelected
                                  ? "border-primary bg-primary text-primary-foreground ring-2 ring-primary ring-offset-1"
                                  : "border-border hover:border-primary/50 hover:bg-muted/50"
                              }`}
                            >
                              <span className="mb-1 text-lg leading-none font-bold">
                                {formatHora(fn.horario)}
                              </span>
                              <span
                                className={`mb-2 text-xs ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}
                              >
                                {formatFecha(fn.horario)}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  isSelected
                                    ? "bg-primary-foreground/20 text-primary-foreground"
                                    : "bg-muted text-muted-foreground"
                                }`}
                              >
                                {fn.sala}
                              </span>
                              <span
                                className={`mt-2 text-sm font-bold ${isSelected ? "text-primary-foreground" : "text-foreground"}`}
                              >
                                Q{fn.precio ?? 55}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* CTA */}
              <div className="pt-4">
                <Button
                  className="w-full"
                  size="lg"
                  disabled={!selectedFuncion}
                  onClick={handleBuy}
                >
                  {selectedFuncion
                    ? `Comprar boletos — Q${selectedFuncion.precio ?? 55} c/u`
                    : "Selecciona ciudad, cine y horario"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Más en cartelera */}
      <div className="mt-12">
        <h2 className="mb-5 text-lg font-semibold text-foreground">
          Más en cartelera
        </h2>
        <MovieCarousel movies={allMovies.filter((m) => m.id !== Number(id))} />
      </div>
    </div>
  )
}
