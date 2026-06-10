import * as React from "react"

interface SeatMapPreviewProps {
  rows: string[]
  seatsPerRow: Record<string, number>
  compact?: boolean
}

/** Cinema chair silhouette (front view). */
function SeatIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 26" className={className} aria-hidden="true">
      <rect x="4.5" y="2" width="19" height="13" rx="4.5" fill="currentColor" />
      <rect x="5.5" y="12" width="17" height="9" rx="3" fill="currentColor" />
      <rect
        x="2"
        y="11"
        width="4.5"
        height="11"
        rx="2.25"
        fill="currentColor"
      />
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

export default function SeatMapPreview({
  rows,
  seatsPerRow,
  compact = false,
}: SeatMapPreviewProps) {
  const seatSize = compact ? 10 : 18
  const gap = compact ? 2 : 4
  const maxCols = React.useMemo(
    () => Math.max(0, ...rows.map((r) => seatsPerRow[r] ?? 0)),
    [rows, seatsPerRow]
  )
  const gridWidth = maxCols * seatSize + Math.max(0, maxCols - 1) * gap

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Screen */}
      <div className="w-full max-w-md">
        <svg
          viewBox="0 0 600 32"
          preserveAspectRatio="none"
          className="h-5 w-full text-muted-foreground/60"
          aria-hidden="true"
        >
          <path
            d="M30 12 Q300 -4 570 12"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <p className="text-center text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
          Pantalla
        </p>
      </div>

      {/* Seats */}
      <div className="w-full overflow-x-auto">
        <div className="mx-auto flex w-fit flex-col" style={{ gap }}>
          {rows.map((row) => (
            <div key={row} className="flex items-center justify-center gap-2">
              <span
                className="shrink-0 text-right text-[10px] font-semibold text-muted-foreground"
                style={{ width: 14 }}
              >
                {row}
              </span>
              <div
                className="flex justify-center"
                style={{ width: gridWidth, gap }}
              >
                {Array.from(
                  { length: seatsPerRow[row] ?? 0 },
                  (_, i) => `${row}${i + 1}`
                ).map((id) => (
                  <span
                    key={id}
                    title={id}
                    className="text-blue-500 dark:text-blue-500"
                    style={{ width: seatSize, height: seatSize }}
                  >
                    <SeatIcon className="h-full w-full" />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <SeatIcon className="h-4 w-4 text-blue-500" /> Asientos
        </span>
      </div>
    </div>
  )
}
