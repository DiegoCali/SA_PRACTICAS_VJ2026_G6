import * as React from "react"
import type { Showtime, Ticket } from "@/types/cinema"
import { getRoomById } from "@/data/rooms"
import { ALL_MOVIES } from "@/data/movies"
import { CINEMAS } from "@/data/cinemas"

const SESSION_KEY = "filmstars-booking"

interface BookingContextState {
  selectedShowtime: Showtime | null
  selectedSeats: string[]
  setShowtime: (showtime: Showtime) => void
  toggleSeat: (seatId: string) => void
  clearBooking: () => void
  totalPrice: number
  maxSeats: number
  generateTicket: (userId: string, userEmail: string) => Ticket
}

const BookingContext = React.createContext<BookingContextState | undefined>(
  undefined
)

const MAX_SEATS = 8

function loadSession(): { showtime: Showtime | null; seats: string[] } {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY)
    if (stored) return JSON.parse(stored)
  } catch {
    /* empty */
  }
  return { showtime: null, seats: [] }
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const initial = loadSession()
  const [selectedShowtime, setSelectedShowtime] =
    React.useState<Showtime | null>(initial.showtime)
  const [selectedSeats, setSelectedSeats] = React.useState<string[]>(
    initial.seats
  )

  React.useEffect(() => {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ showtime: selectedShowtime, seats: selectedSeats })
    )
  }, [selectedShowtime, selectedSeats])

  const setShowtime = React.useCallback((showtime: Showtime) => {
    setSelectedShowtime(showtime)
    setSelectedSeats([])
  }, [])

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
    sessionStorage.removeItem(SESSION_KEY)
  }, [])

  const totalPrice = React.useMemo(
    () =>
      selectedShowtime ? selectedShowtime.price * selectedSeats.length : 0,
    [selectedShowtime, selectedSeats]
  )

  const generateTicket = React.useCallback(
    (userId: string, userEmail: string): Ticket => {
      if (!selectedShowtime) throw new Error("No showtime selected")
      const movie = ALL_MOVIES.find((m) => m.id === selectedShowtime.movieId)
      const cinema = CINEMAS.find((c) => c.id === selectedShowtime.cinemaId)
      const room = getRoomById(selectedShowtime.roomId)
      return {
        id: crypto.randomUUID(),
        userId,
        userEmail,
        movieTitle: movie?.title ?? "Película",
        cinemaName: cinema?.name ?? "Cine",
        roomName: room?.name ?? "Sala",
        date: selectedShowtime.date,
        time: selectedShowtime.time,
        format: selectedShowtime.format,
        seats: [...selectedSeats],
        totalPrice,
        purchasedAt: new Date().toISOString(),
        code: Math.random().toString(36).substring(2, 10).toUpperCase(),
      }
    },
    [selectedShowtime, selectedSeats, totalPrice]
  )

  const value = React.useMemo(
    () => ({
      selectedShowtime,
      selectedSeats,
      setShowtime,
      toggleSeat,
      clearBooking,
      totalPrice,
      maxSeats: MAX_SEATS,
      generateTicket,
    }),
    [
      selectedShowtime,
      selectedSeats,
      setShowtime,
      toggleSeat,
      clearBooking,
      totalPrice,
      generateTicket,
    ]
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
