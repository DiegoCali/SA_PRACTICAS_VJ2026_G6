import { Link } from "react-router-dom"
import HeroBanner from "@/components/features/HeroBanner"
import MovieCarousel from "@/components/features/MovieCarousel"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function HomePage() {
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
        <MovieCarousel categoria="estreno" />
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
          <MovieCarousel categoria="preventa" />
        </div>
      </section>

      {/* Re-estrenos */}
      <section className="mx-auto max-w-7xl px-8 py-12 md:px-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">Re-estrenos</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/peliculas?categoria=reestreno" className="flex items-center gap-1.5">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <MovieCarousel categoria="reestreno" />
      </section>
    </>
  )
}
