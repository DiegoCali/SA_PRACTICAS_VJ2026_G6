import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Star, Clock } from "lucide-react"
import type { Movie } from "@/types/cinema"

const CATEGORY_LABELS: Record<string, string> = {
  estreno: "Estreno",
  preventa: "Pre-venta",
  reestreno: "Re-estreno",
}

const CATEGORY_CLASSES: Record<string, string> = {
  estreno: "bg-primary text-primary-foreground hover:bg-primary/90",
  preventa: "bg-amber-500 text-white hover:bg-amber-500/90",
  reestreno: "bg-violet-500 text-white hover:bg-violet-500/90",
}

interface MovieCardProps {
  movie: Movie
}

export default function MovieCard({ movie }: MovieCardProps) {
  return (
    <Link to={`/pelicula/${movie.id}`} className="group block">
      <Card className="overflow-hidden p-0 transition-shadow hover:shadow-lg">
        {/* Poster */}
        <div className="relative overflow-hidden">
          <img
            src={movie.poster}
            alt={movie.title}
            className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-2 left-2">
            <Badge className={CATEGORY_CLASSES[movie.category]}>
              {CATEGORY_LABELS[movie.category]}
            </Badge>
          </div>
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white backdrop-blur-sm">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            {movie.score.toFixed(1)}
          </div>
        </div>

        <CardContent className="p-3">
          <h3 className="mb-1.5 line-clamp-2 text-sm leading-tight font-semibold text-foreground">
            {movie.title}
          </h3>

          <div className="mb-2 flex flex-wrap gap-1">
            {movie.genres.slice(0, 2).map((g) => (
              <Badge key={g} variant="secondary" className="text-xs">
                {g}
              </Badge>
            ))}
          </div>

          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {movie.duration} min
          </span>
        </CardContent>
      </Card>
    </Link>
  )
}
