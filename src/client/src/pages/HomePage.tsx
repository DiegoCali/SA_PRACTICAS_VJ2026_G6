import * as React from "react"
import { Link } from "react-router-dom"
import HeroBanner from "@/components/features/HeroBanner"
import MovieCarousel from "@/components/features/MovieCarousel"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { getPeliculas, mapPeliculaToMovie } from "@/services/api"
import type { Movie } from "@/types/cinema"

export default function HomePage() {
  const [movies, setMovies] = React.useState<Movie[]>([])

  React.useEffect(() => {
    getPeliculas()
      .then((data) => setMovies(data.map(mapPeliculaToMovie)))
      .catch(console.error)
  }, [])

  const estrenoMovies = movies.filter((m) => m.category === "estreno")
  const preventaMovies = movies.filter((m) => m.category === "preventa")

  return (
    <>
      <div className="-mt-16">
        <HeroBanner />
      </div>

      {/* Estrenos */}
      <section className="mx-auto max-w-7xl px-8 py-12 md:px-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">Estrenos</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link
              to="/peliculas?categoria=estreno"
              className="flex items-center gap-1.5"
            >
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <MovieCarousel movies={estrenoMovies} />
      </section>

      {/* Preventas */}
      <section className="bg-muted/50 py-12">
        <div className="mx-auto max-w-7xl px-8 md:px-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Pre-ventas</h2>
              <p className="text-sm text-muted-foreground">
                Compra con anticipación y asegura el mejor asiento
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link
                to="/peliculas?categoria=preventa"
                className="flex items-center gap-1.5"
              >
                Ver todas <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <MovieCarousel movies={preventaMovies} />
        </div>
      </section>

      {/* Todas */}
      <section className="mx-auto max-w-7xl px-8 py-12 md:px-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">Destacadas</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/peliculas" className="flex items-center gap-1.5">
              Cartelera completa <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <MovieCarousel movies={movies} />
      </section>
    </>
  )
}
