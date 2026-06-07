import * as React from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Star,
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
import { ALL_MOVIES } from "@/data/movies"
import { CITIES, getCinemasByCity } from "@/data/cinemas"
import { getShowtimesByMovieAndCinema } from "@/data/showtimes"
import { useBooking } from "@/contexts/BookingContext"
import { useAuth } from "@/contexts/AuthContext"
import type { Showtime } from "@/types/cinema"

const CATEGORY_LABELS: Record<string, string> = {
  estreno: "Estreno",
  preventa: "Pre-venta",
  reestreno: "Re-estreno",
}

const FORMAT_COLORS: Record<string, string> = {
  "2D": "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  "3D": "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  IMAX: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  "4DX": "bg-orange-500/15 text-orange-600 dark:text-orange-400",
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

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { setShowtime } = useBooking()
  const { isAuthenticated } = useAuth()

  const movie = ALL_MOVIES.find((m) => m.id === Number(id))

  const [selectedCityId, setSelectedCityId] = React.useState<number | null>(
    null
  )
  const [selectedCinemaId, setSelectedCinemaId] = React.useState<number | null>(
    null
  )
  const [selectedShowtime, setSelectedShowtimeLocal] =
    React.useState<Showtime | null>(null)

  React.useEffect(() => {
    window.scrollTo(0, 0)
    setSelectedCityId(null)
    setSelectedCinemaId(null)
    setSelectedShowtimeLocal(null)
  }, [id])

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

  const cinemasForCity = selectedCityId ? getCinemasByCity(selectedCityId) : []
  const showtimesForCinema = selectedCinemaId
    ? getShowtimesByMovieAndCinema(movie.id, selectedCinemaId)
    : []

  const cinemaHasShowtimes = (cinemaId: number) =>
    getShowtimesByMovieAndCinema(movie.id, cinemaId).length > 0

  function handleCityChange(cityId: number) {
    setSelectedCityId(cityId)
    setSelectedCinemaId(null)
    setSelectedShowtimeLocal(null)
  }

  function handleCinemaChange(cinemaId: number) {
    setSelectedCinemaId(cinemaId)
    setSelectedShowtimeLocal(null)
  }

  function handleBuy() {
    if (!selectedShowtime) return
    setShowtime(selectedShowtime)
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/seleccion/${selectedShowtime.id}` } },
      })
    } else {
      navigate(`/seleccion/${selectedShowtime.id}`)
    }
  }

  const hours = Math.floor(movie.duration / 60)
  const mins = movie.duration % 60

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      {/* Back */}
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

        {/* Details */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{CATEGORY_LABELS[movie.category]}</Badge>
            <Badge variant="outline">{movie.ageRating}</Badge>
          </div>

          <h1 className="mb-2 text-3xl font-bold text-foreground">
            {movie.title}
          </h1>

          <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              {movie.score.toFixed(1)} / 10
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {hours}h {mins}min
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {movie.releaseDate}
            </span>
          </div>

          <div className="mb-4 flex flex-wrap gap-1">
            {movie.genres.map((g) => (
              <Badge key={g} variant="secondary">
                {g}
              </Badge>
            ))}
          </div>

          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            {movie.synopsis}
          </p>

          <p className="mb-1 text-sm">
            <span className="font-medium text-foreground">Director: </span>
            <span className="text-muted-foreground">{movie.director}</span>
          </p>
          <p className="mb-6 text-sm">
            <span className="font-medium text-foreground">Reparto: </span>
            <span className="text-muted-foreground">
              {movie.cast.join(", ")}
            </span>
          </p>

          {/* Showtime picker */}
          <Card className="overflow-hidden">
            {/* Header */}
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
                  {CITIES.map((city) => (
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
                      {city.name}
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
                    {cinemasForCity.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay cines en esta ciudad.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {cinemasForCity.map((cinema) => {
                          const hasShowtimes = cinemaHasShowtimes(cinema.id)
                          const isSelected = selectedCinemaId === cinema.id
                          return (
                            <button
                              key={cinema.id}
                              disabled={!hasShowtimes}
                              onClick={() =>
                                hasShowtimes && handleCinemaChange(cinema.id)
                              }
                              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                                isSelected
                                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                                  : hasShowtimes
                                    ? "border-border hover:border-primary/50 hover:bg-muted/50"
                                    : "cursor-not-allowed border-border opacity-40"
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
                                  {cinema.name}
                                </p>
                                {!hasShowtimes && (
                                  <p className="text-xs text-muted-foreground">
                                    Sin funciones disponibles
                                  </p>
                                )}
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

              {/* Step 3 — Horario */}
              <AnimatePresence>
                {selectedCinemaId && (
                  <motion.div
                    key="showtime-step"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <Separator className="my-4" />
                    <StepLabel number={3} label="Horario" />
                    {showtimesForCinema.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay funciones disponibles.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-3">
                        {showtimesForCinema.map((st) => {
                          const isSelected = selectedShowtime?.id === st.id
                          return (
                            <button
                              key={st.id}
                              onClick={() => setSelectedShowtimeLocal(st)}
                              className={`flex w-[140px] flex-col items-start rounded-xl border px-4 py-3 text-left transition-all ${
                                isSelected
                                  ? "border-primary bg-primary text-primary-foreground ring-2 ring-primary ring-offset-1"
                                  : "border-border hover:border-primary/50 hover:bg-muted/50"
                              }`}
                            >
                              <span className="mb-2 text-lg leading-none font-bold">
                                {st.time}
                              </span>
                              <div className="mb-2 flex flex-wrap gap-1">
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                    isSelected
                                      ? "bg-primary-foreground/20 text-primary-foreground"
                                      : (FORMAT_COLORS[st.format] ??
                                        "bg-muted text-muted-foreground")
                                  }`}
                                >
                                  {st.format}
                                </span>
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                    isSelected
                                      ? "bg-primary-foreground/20 text-primary-foreground"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {st.language}
                                </span>
                              </div>
                              <span
                                className={`text-sm font-bold ${isSelected ? "text-primary-foreground" : "text-foreground"}`}
                              >
                                Q{st.price}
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
                  disabled={!selectedShowtime}
                  onClick={handleBuy}
                >
                  {selectedShowtime
                    ? `Comprar boletos - Q${selectedShowtime.price} c/u`
                    : "Selecciona ciudad, cine y horario"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* More movies */}
      <div className="mt-12">
        <h2 className="mb-5 text-lg font-semibold text-foreground">
          Más en cartelera
        </h2>
        <MovieCarousel movies={ALL_MOVIES.filter((m) => m.id !== movie.id)} />
      </div>
    </div>
  )
}
