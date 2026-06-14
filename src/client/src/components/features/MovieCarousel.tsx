import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import MovieCard from "@/components/features/MovieCard"
import { getPeliculas, mapPeliculaToMovie } from "@/services/api"
import type { Movie } from "@/types/cinema"

const PAGE_SIZE = 4

interface MovieCarouselProps {
  // Static mode: MovieDetailPage passes its own array
  movies?: Movie[]
  // Paginated mode: HomePage passes a categoria
  categoria?: string
}

export default function MovieCarousel({ movies: staticMovies, categoria }: MovieCarouselProps) {
  const isFetchMode = staticMovies === undefined

  // --- Server-paginated state ---
  const [fetchedMovies, setFetchedMovies] = React.useState<Movie[]>([])
  const [serverPage, setServerPage] = React.useState(1)
  const [serverTotalPages, setServerTotalPages] = React.useState(1)
  const [loading, setLoading] = React.useState(false)
  const [initialLoading, setInitialLoading] = React.useState(true)

  React.useEffect(() => {
    if (!isFetchMode) return
    setLoading(true)
    getPeliculas({
      ...(categoria ? { categoria } : {}),
      page: serverPage,
      per_page: PAGE_SIZE,
    })
      .then((data) => {
        setFetchedMovies(data.peliculas.map(mapPeliculaToMovie))
        setServerTotalPages(data.total_pages ?? 1)
      })
      .catch(console.error)
      .finally(() => {
        setLoading(false)
        setInitialLoading(false)
      })
  }, [isFetchMode, categoria, serverPage])

  // --- Static (sliced) state ---
  const [staticPage, setStaticPage] = React.useState(0)

  React.useEffect(() => {
    setStaticPage(0)
  }, [staticMovies])

  // --- Unified helpers ---
  const canPrev = isFetchMode ? serverPage > 1 : staticPage > 0
  const canNext = isFetchMode
    ? serverPage < serverTotalPages
    : staticPage < Math.ceil((staticMovies?.length ?? 0) / PAGE_SIZE) - 1

  function handlePrev() {
    if (isFetchMode) setServerPage((p) => p - 1)
    else setStaticPage((p) => p - 1)
  }

  function handleNext() {
    if (isFetchMode) setServerPage((p) => p + 1)
    else setStaticPage((p) => p + 1)
  }

  const visible = isFetchMode
    ? fetchedMovies
    : (staticMovies ?? []).slice(staticPage * PAGE_SIZE, (staticPage + 1) * PAGE_SIZE)

  // Primera carga: mostrar skeleton
  if (loading && initialLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: PAGE_SIZE }).map((_, i) => (
          <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={handlePrev}
        disabled={!canPrev}
        className="absolute top-1/2 -left-4 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-sm transition-opacity hover:bg-muted disabled:opacity-0"
        aria-label="Anterior"
      >
        <ChevronLeft className="h-5 w-5 text-foreground" />
      </button>

      {/* Dima suavemente al navegar entre páginas, sin blank */}
      <div
        className={`grid grid-cols-2 gap-4 sm:grid-cols-4 transition-opacity duration-200 ${loading ? "opacity-50" : "opacity-100"}`}
      >
        {visible.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      <button
        onClick={handleNext}
        disabled={!canNext}
        className="absolute top-1/2 -right-4 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-sm transition-opacity hover:bg-muted disabled:opacity-0"
        aria-label="Siguiente"
      >
        <ChevronRight className="h-5 w-5 text-foreground" />
      </button>
    </div>
  )
}
