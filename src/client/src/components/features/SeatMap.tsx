import * as React from "react"
import type { Seat, Room } from "@/types/cinema"

interface SeatMapProps {
  room: Room
  reservedSeats: string[]
  selectedSeats: string[]
  onToggle: (seatId: string) => void
  maxSeats?: number
}

function buildSeats(room: Room, reservedSeats: string[]): Record<string, Seat[]> {
  const result: Record<string, Seat[]> = {}
  for (const row of room.rows) {
    const count = room.seatsPerRow[row] ?? 0
    result[row] = Array.from({ length: count }, (_, i) => {
      const id = `${row}${i + 1}`
      let status: Seat["status"] = "available"
      if (reservedSeats.includes(id)) status = "reserved"
      return { id, row, number: i + 1, status }
    })
  }
  return result
}

/** Cinema chair silhouette (front view): backrest + seat + two armrests. */
function SeatIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 26" className={className} aria-hidden="true">
      {/* backrest */}
      <rect x="4.5" y="2" width="19" height="13" rx="4.5" fill="currentColor" />
      {/* seat cushion */}
      <rect x="5.5" y="12" width="17" height="9" rx="3" fill="currentColor" />
      {/* left armrest */}
      <rect
        x="2"
        y="11"
        width="4.5"
        height="11"
        rx="2.25"
        fill="currentColor"
      />
      {/* right armrest */}
      <rect
        x="21.5"
        y="11"
        width="4.5"
        height="11"
        rx="2.25"
        fill="currentColor"
      />
    </svg>
  )
}

export default function SeatMap({
  room,
  reservedSeats,
  selectedSeats,
  onToggle,
  maxSeats = 8,
}: SeatMapProps) {
  const seatsByRow = React.useMemo(
    () => buildSeats(room, reservedSeats),
    [room, reservedSeats]
  )

  // Width (in px) of the widest row so every row's seat area shares the same
  // box and the row labels line up in a single column on the right.
  const maxCols = React.useMemo(
    () => Math.max(...room.rows.map((row) => room.seatsPerRow[row] ?? 0)),
    [room]
  )
  // 7px seat (w-7 = 1.75rem = 28px) + 4px gap (gap-1) => 28 * n + 4 * (n - 1)
  const gridWidth = maxCols * 28 + (maxCols - 1) * 4

  function getSeatColor(seat: Seat): string {
    if (seat.status === "reserved") {
      return "text-neutral-400 dark:text-neutral-600 cursor-not-allowed"
    }
    if (selectedSeats.includes(seat.id)) {
      return "text-orange-500 hover:text-orange-400 cursor-pointer drop-shadow-[0_0_4px_rgba(249,115,22,0.45)]"
    }
    return "text-blue-500 hover:text-blue-400 dark:text-blue-500 cursor-pointer"
  }

  function handleClick(seat: Seat) {
    if (seat.status === "reserved") return
    if (!selectedSeats.includes(seat.id) && selectedSeats.length >= maxSeats)
      return
    onToggle(seat.id)
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Room name */}
      <h2 className="text-lg font-bold tracking-wide text-foreground">
        {room.name}
      </h2>

      {/* Screen */}
      <div className="w-full max-w-2xl">
        <svg
          viewBox="0 0 600 44"
          preserveAspectRatio="none"
          className="h-9 w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* glow under the screen */}
          <path
            d="M30 14 Q300 -6 570 14 L570 40 Q300 22 30 40 Z"
            className="text-muted-foreground"
            fill="url(#screenGrad)"
          />
          {/* screen line */}
          <path
            d="M30 14 Q300 -6 570 14"
            className="text-muted-foreground/60"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <p className="text-center text-xs tracking-[0.3em] text-muted-foreground uppercase">
          Pantalla
        </p>
      </div>

      {/* Seat grid */}
      <div className="w-full overflow-x-auto pb-2">
        <div className="mx-auto flex w-fit flex-col gap-2">
          {room.rows.map((row) => (
            <div key={row} className="flex items-center justify-center gap-3">
              <div
                className="flex justify-center gap-1"
                style={{ width: gridWidth }}
              >
                {seatsByRow[row]?.map((seat) => (
                  <button
                    key={seat.id}
                    title={`${seat.id}${seat.status === "reserved" ? " · Reservado" : ""}`}
                    onClick={() => handleClick(seat)}
                    disabled={seat.status === "reserved"}
                    aria-pressed={selectedSeats.includes(seat.id)}
                    aria-label={`Asiento ${seat.id}`}
                    className={`relative flex h-7 w-7 items-center justify-center transition-all duration-150 hover:-translate-y-0.5 ${getSeatColor(seat)}`}
                  >
                    <SeatIcon className="h-full w-full" />
                  </button>
                ))}
              </div>
              {/* Row label (fixed right column) */}
              <span className="w-5 shrink-0 text-center text-xs font-semibold text-muted-foreground">
                {row}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-6 border-t border-border pt-5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <SeatIcon className="h-6 w-6 text-blue-500 dark:text-blue-500" />
          Disponible
        </span>
        <span className="flex items-center gap-2">
          <SeatIcon className="h-6 w-6 text-neutral-400 dark:text-neutral-600" />
          Reservado
        </span>
        <span className="flex items-center gap-2">
          <SeatIcon className="h-6 w-6 text-orange-500" />
          Tu selección
        </span>
      </div>
    </div>
  )
}
