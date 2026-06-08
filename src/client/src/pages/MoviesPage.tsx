import * as React from "react"
import { useSearchParams } from "react-router-dom"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import MovieCard from "@/components/features/MovieCard"
import { getPeliculas, mapPeliculaToMovie } from "@/services/api"
import type { Movie, MovieCategory } from "@/types/cinema"

const CATEGORIES: { value: MovieCategory | "all"; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "estreno", label: "Estrenos" },
  { value: "preventa", label: "Pre-ventas" },
  { value: "reestreno", label: "Re-estrenos" },
]

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = React.useState(searchParams.get("q") ?? "")
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [movies, setMovies] = React.useState<Movie[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    setLoading(true)
    getPeliculas()
      .then((data) => setMovies(data.map(mapPeliculaToMovie)))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const genres = React.useMemo(
    () => [...new Set(movies.flatMap((m) => m.genres))].sort(),
    [movies],
  )

  const activeCategory = (searchParams.get("categoria") ?? "all") as
    | MovieCategory
    | "all"
  const activeGenre = searchParams.get("genero") ?? ""

  function setCategory(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value === "all") next.delete("categoria")
    else next.set("categoria", value)
    setSearchParams(next)
  }

  function setGenre(value: string) {
    const next = new URLSearchParams(searchParams)
    if (!value) next.delete("genero")
    else next.set("genero", value)
    setSearchParams(next)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const next = new URLSearchParams(searchParams)
    if (search.trim()) next.set("q", search.trim())
    else next.delete("q")
    setSearchParams(next)
  }

  const filtered = movies.filter((m) => {
    const q = searchParams.get("q") ?? ""
    if (q && !m.title.toLowerCase().includes(q.toLowerCase())) return false
    if (activeCategory !== "all" && m.category !== activeCategory) return false
    if (activeGenre && !m.genres.includes(activeGenre)) return false
    return true
  })

  const FilterPanel = () => (
    <div>
      <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Categoría
      </p>
      <div className="mb-5 flex flex-col gap-1">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat.value}
            variant={activeCategory === cat.value ? "default" : "ghost"}
            size="sm"
            className="justify-start"
            onClick={() => {
              setCategory(cat.value)
              setSheetOpen(false)
            }}
          >
            {cat.label}
          </Button>
        ))}
      </div>

      <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Género
      </p>
      <div className="flex flex-col gap-1">
        <Button
          variant={!activeGenre ? "default" : "ghost"}
          size="sm"
          className="justify-start"
          onClick={() => {
            setGenre("")
            setSheetOpen(false)
          }}
        >
          Todos
        </Button>
        {genres.map((g) => (
          <Button
            key={g}
            variant={activeGenre === g ? "default" : "ghost"}
            size="sm"
            className="justify-start"
            onClick={() => {
              setGenre(g)
              setSheetOpen(false)
            }}
          >
            {g}
          </Button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Cartelera</h1>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 md:hidden">
              <SlidersHorizontal className="h-4 w-4" /> Filtros
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 overflow-y-auto">
            <SheetHeader className="mb-4">
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <FilterPanel />
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <aside className="hidden w-52 shrink-0 md:block">
          <FilterPanel />
        </aside>

        <div className="flex-1">
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar película..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">
              Buscar
            </Button>
          </form>

          {(activeCategory !== "all" || activeGenre) && (
            <div className="mb-4 flex flex-wrap gap-2">
              {activeCategory !== "all" && (
                <Badge variant="secondary" className="gap-1 pr-1">
                  {CATEGORIES.find((c) => c.value === activeCategory)?.label}
                  <button
                    onClick={() => setCategory("all")}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {activeGenre && (
                <Badge variant="secondary" className="gap-1 pr-1">
                  {activeGenre}
                  <button
                    onClick={() => setGenre("")}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-muted-foreground">
              Cargando cartelera...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              No se encontraron películas con esos filtros.
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-muted-foreground">
                {filtered.length}{" "}
                {filtered.length === 1 ? "película" : "películas"}
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {filtered.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
