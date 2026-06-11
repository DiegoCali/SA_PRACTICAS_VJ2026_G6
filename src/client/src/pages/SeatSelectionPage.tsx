import * as React from "react"
import { useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"
import SeatMap from "@/components/features/SeatMap"
import { useBooking } from "@/contexts/BookingContext"
import { getMapaAsientos } from "@/services/api"
import type { Room } from "@/types/cinema"

export default function SeatSelectionPage() {
  const navigate = useNavigate()
  const { selectedShowtime, selectedSeats, toggleSeat, totalPrice, maxSeats, createReservation, bookingMeta } =
    useBooking()

  const [reservedSeats, setReservedSeats] = React.useState<string[]>([])
  const [loadingMap, setLoadingMap] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const room: Room | undefined = React.useMemo(() => {
    if (!selectedShowtime?.filas || !selectedShowtime?.asientosPorFila) return undefined
    const rows = Array.from({ length: selectedShowtime.filas }, (_, i) =>
      String.fromCharCode(65 + i),
    )
    return {
      id: selectedShowtime.roomId,
      cinemaId: selectedShowtime.cinemaId,
      name: "",
      rows,
      seatsPerRow: Object.fromEntries(rows.map((r) => [r, selectedShowtime.asientosPorFila!])),
      accessibleSeats: [],
    }
  }, [selectedShowtime])

  React.useEffect(() => {
    if (!selectedShowtime) return
    setLoadingMap(true)
    getMapaAsientos(
      String(selectedShowtime.roomId),
      String(selectedShowtime.id),
    )
      .then((data) => setReservedSeats(data.asientos_reservados ?? []))
      .catch(() => setReservedSeats([]))
      .finally(() => setLoadingMap(false))
  }, [selectedShowtime])

  if (!selectedShowtime || !room) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Función no encontrada.{" "}
        <Link to="/peliculas" className="underline">
          Ver cartelera
        </Link>
      </div>
    )
  }

  async function handleContinue() {
    if (selectedSeats.length === 0) return
    setSubmitting(true)
    setError(null)
    try {
      const token = localStorage.getItem("filmstars-token") ?? ""
      await createReservation(token)
      navigate("/checkout")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al reservar asientos")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <h1 className="mb-6 text-xl font-bold text-foreground">
        Seleccionar Asientos
      </h1>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Seat map */}
        <div className="flex-1 overflow-x-auto rounded-2xl border border-border bg-card p-6">
          {loadingMap ? (
            <p className="py-20 text-center text-muted-foreground">
              Cargando mapa de asientos...
            </p>
          ) : (
            <SeatMap
              room={room}
              reservedSeats={reservedSeats}
              selectedSeats={selectedSeats}
              onToggle={toggleSeat}
              maxSeats={maxSeats}
            />
          )}
        </div>

        {/* Summary */}
        <div className="w-full shrink-0 lg:w-72">
          <Card className="sticky top-20">
            <CardContent className="p-5">
              <h2 className="mb-4 text-base font-semibold text-foreground">
                Resumen
              </h2>

              <p className="font-semibold text-foreground">
                {bookingMeta?.movieTitle ?? "—"}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {bookingMeta?.cinemaName ?? ""}
              </p>
              <p className="text-sm text-muted-foreground">
                {bookingMeta?.salaName ?? ""} · {selectedShowtime.format}
              </p>
              <p className="text-sm text-muted-foreground">
                {selectedShowtime.date} · {selectedShowtime.time}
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
                  {selectedSeats.length} × Q{totalPrice / Math.max(selectedSeats.length, 1)}
                </span>
                <span className="text-lg font-bold text-foreground">
                  Q{totalPrice}
                </span>
              </div>

              {error && (
                <p className="mb-2 text-sm text-destructive">{error}</p>
              )}

              <Button
                className="w-full"
                disabled={selectedSeats.length === 0 || submitting}
                onClick={handleContinue}
              >
                {submitting
                  ? "Reservando..."
                  : "Continuar al pago"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
