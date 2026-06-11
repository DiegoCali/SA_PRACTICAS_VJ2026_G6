import * as React from "react"
import type { Showtime } from "@/types/cinema"
import type { ApiRealizarCompraResponse } from "@/services/api"
import { seleccionarAsientos } from "@/services/api"

const SESSION_KEY = "filmstars-booking"

interface BookingMeta {
  movieTitle: string
  cinemaName: string
  salaName: string
}

interface BookingContextState {
  selectedShowtime: Showtime | null
  selectedSeats: string[]
  reservaId: string | null
  compraResult: ApiRealizarCompraResponse | null
  bookingMeta: BookingMeta | null
  setShowtime: (showtime: Showtime, meta?: BookingMeta) => void
  toggleSeat: (seatId: string) => void
  setSelectedSeats: (seats: string[]) => void
  clearBooking: () => void
  totalPrice: number
  maxSeats: number
  createReservation: (token: string) => Promise<string>
  setCompraResult: (data: ApiRealizarCompraResponse) => void
}

const BookingContext = React.createContext<BookingContextState | undefined>(
  undefined,
)

const MAX_SEATS = 8

function loadSession(): {
  showtime: Showtime | null
  seats: string[]
  meta: BookingMeta | null
  reservaId: string | null
} {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY)
    if (stored) return JSON.parse(stored)
  } catch {
    /* empty */
  }
  return { showtime: null, seats: [], meta: null, reservaId: null }
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const initial = loadSession()
  const [selectedShowtime, setSelectedShowtime] =
    React.useState<Showtime | null>(initial.showtime)
  const [selectedSeats, setSelectedSeats] = React.useState<string[]>(
    initial.seats,
  )
  const [bookingMeta, setBookingMeta] = React.useState<BookingMeta | null>(
    initial.meta,
  )
  const [reservaId, setReservaId] = React.useState<string | null>(
    initial.reservaId,
  )
  const [compraResult, setCompraResult] =
    React.useState<ApiRealizarCompraResponse | null>(null)

  React.useEffect(() => {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        showtime: selectedShowtime,
        seats: selectedSeats,
        meta: bookingMeta,
        reservaId,
      }),
    )
  }, [selectedShowtime, selectedSeats, bookingMeta, reservaId])

  const setShowtime = React.useCallback(
    (showtime: Showtime, meta?: BookingMeta) => {
      setSelectedShowtime(showtime)
      setSelectedSeats([])
      setReservaId(null)
      setCompraResult(null)
      setBookingMeta(meta ?? null)
    },
    [],
  )

  const toggleSeat = React.useCallback((seatId: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) return prev.filter((s) => s !== seatId)
      if (prev.length >= MAX_SEATS) return prev
      return [...prev, seatId]
    })
  }, [])

  const clearBooking = React.useCallback(() => {
    setSelectedShowtime(null)
    setSelectedSeats([])
    setReservaId(null)
    setCompraResult(null)
    setBookingMeta(null)
    sessionStorage.removeItem(SESSION_KEY)
  }, [])

  const createReservation = React.useCallback(
    async (token: string): Promise<string> => {
      if (!selectedShowtime || selectedSeats.length === 0) {
        throw new Error("No hay función o asientos seleccionados")
      }
      const response = await seleccionarAsientos(
        {
          salaId: String(selectedShowtime.roomId),
          usuarioId: "0",
          funcionId: String(selectedShowtime.id),
          asientosIds: selectedSeats,
        },
        token,
      )
      setReservaId(response.reservaId)
      return response.reservaId
    },
    [selectedShowtime, selectedSeats],
  )

  const totalPrice = React.useMemo(
    () => (selectedShowtime?.price ?? 0) * selectedSeats.length,
    [selectedShowtime, selectedSeats],
  )

  const value = React.useMemo(
    () => ({
      selectedShowtime,
      selectedSeats,
      reservaId,
      compraResult,
      bookingMeta,
      setShowtime,
      toggleSeat,
      setSelectedSeats,
      clearBooking,
      totalPrice,
      maxSeats: MAX_SEATS,
      createReservation,
      setCompraResult,
    }),
    [
      selectedShowtime,
      selectedSeats,
      reservaId,
      compraResult,
      bookingMeta,
      setShowtime,
      toggleSeat,
      clearBooking,
      totalPrice,
      createReservation,
    ],
  )

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  )
}

export function useBooking() {
  const context = React.useContext(BookingContext)
  if (!context)
    throw new Error("useBooking must be used within BookingProvider")
  return context
}
