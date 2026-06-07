import { useParams, useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"
import SeatMap from "@/components/features/SeatMap"
import { useBooking } from "@/contexts/BookingContext"
import { getShowtimeById } from "@/data/showtimes"
import { getRoomById } from "@/data/rooms"
import { ALL_MOVIES } from "@/data/movies"
import { CINEMAS } from "@/data/cinemas"

export default function SeatSelectionPage() {
  const { showtimeId } = useParams<{ showtimeId: string }>()
  const navigate = useNavigate()
  const { selectedSeats, toggleSeat, totalPrice, maxSeats, setShowtime } =
    useBooking()

  const showtime = getShowtimeById(Number(showtimeId))
  const room = showtime ? getRoomById(showtime.roomId) : undefined
  const movie = showtime
    ? ALL_MOVIES.find((m) => m.id === showtime.movieId)
    : undefined
  const cinema = showtime
    ? CINEMAS.find((c) => c.id === showtime.cinemaId)
    : undefined

  // Sync showtime into context if coming from direct URL
  if (showtime && !selectedSeats) {
    setShowtime(showtime)
  }

  if (!showtime || !room || !movie) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Función no encontrada.{" "}
        <Link to="/peliculas" className="underline">
          Ver cartelera
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <h1 className="mb-6 text-xl font-bold text-foreground">
        Seleccionar Asientos
      </h1>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Seat map */}
        <div className="flex-1 overflow-x-auto rounded-2xl border border-border bg-card p-6">
          <SeatMap
            room={room}
            showtime={showtime}
            selectedSeats={selectedSeats}
            onToggle={toggleSeat}
            maxSeats={maxSeats}
          />
        </div>

        {/* Summary */}
        <div className="w-full shrink-0 lg:w-72">
          <Card className="sticky top-20">
            <CardContent className="p-5">
              <h2 className="mb-4 text-base font-semibold text-foreground">
                Resumen
              </h2>

              <img
                src={movie.poster}
                alt={movie.title}
                className="mb-3 aspect-[2/3] w-full rounded-xl object-cover"
              />

              <p className="font-semibold text-foreground">{movie.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {cinema?.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {showtime.date} · {showtime.time}
              </p>
              <p className="text-sm text-muted-foreground">
                {room.name} · {showtime.format} · {showtime.language}
              </p>

              <Separator className="my-3" />

              <div className="mb-3 min-h-[40px]">
                {selectedSeats.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Selecciona hasta {maxSeats} asientos
                  </p>
                ) : (
                  <>
                    <p className="mb-1 text-xs text-muted-foreground">
                      Asientos seleccionados:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {selectedSeats.map((s) => (
                        <span
                          key={s}
                          className="rounded bg-orange-500/15 px-2 py-0.5 text-xs font-medium text-orange-600 dark:text-orange-400"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <Separator className="my-3" />

              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {selectedSeats.length} × Q{showtime.price}
                </span>
                <span className="text-lg font-bold text-foreground">
                  Q{totalPrice}
                </span>
              </div>

              <Button
                className="w-full"
                disabled={selectedSeats.length === 0}
                onClick={() => navigate("/checkout")}
              >
                Continuar al pago
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
