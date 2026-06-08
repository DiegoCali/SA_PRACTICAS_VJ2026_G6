import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import MovieCard from "@/components/features/MovieCard"
import type { Movie } from "@/types/cinema"

interface MovieCarouselProps {
  movies: Movie[]
}

export default function MovieCarousel({ movies }: MovieCarouselProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = React.useState(false)
  const [canScrollRight, setCanScrollRight] = React.useState(true)

  function updateScrollState() {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }

  React.useEffect(() => {
    updateScrollState()
  }, [movies])

  function scroll(dir: "left" | "right") {
    const el = scrollRef.current
    if (!el) return
    const firstCard = el.firstElementChild as HTMLElement | null
    const amount = firstCard ? firstCard.offsetWidth + 16 : el.clientWidth / 4
    el.scrollBy({
      left: dir === "right" ? amount : -amount,
      behavior: "smooth",
    })
  }

  return (
    <div className="relative">
      {/* Prev button */}
      <button
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        className="absolute top-1/2 -left-4 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-sm transition-opacity hover:bg-muted disabled:opacity-0"
        aria-label="Anterior"
      >
        <ChevronLeft className="h-5 w-5 text-foreground" />
      </button>

      {/* Scrollable track */}
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        className="flex [scroll-snap-type:x_mandatory] gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="w-[calc(50%-8px)] flex-none [scroll-snap-align:start] sm:w-[calc(25%-12px)]"
          >
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>

      {/* Next button */}
      <button
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        className="absolute top-1/2 -right-4 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-sm transition-opacity hover:bg-muted disabled:opacity-0"
        aria-label="Siguiente"
      >
        <ChevronRight className="h-5 w-5 text-foreground" />
      </button>
    </div>
  )
}
