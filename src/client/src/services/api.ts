import type { Movie, MovieCategory } from "@/types/cinema"

const API_URL = "http://localhost:3000"

export interface ApiPelicula {
  id: number
  titulo: string
  sinopsis: string
  categoria: string
  genero: string
  duracion: number
  poster_url: string
  fecha_estreno: string
  activa: boolean
}

export interface ApiCiudad {
  id: number
  nombre: string
}

export interface ApiCine {
  id: number
  nombre: string
  direccion: string
  funciones_count: number
}

export interface ApiFuncion {
  id: number
  pelicula_id: number
  titulo_pelicula: string
  sala: string
  horario: string
  tipo: string
}

export interface ApiFuncionDetalle extends ApiFuncion {
  sala_id: number
  asientos_disponibles: number
  asientos_totales: number
  agotada: boolean
}

export function mapPeliculaToMovie(p: ApiPelicula): Movie {
  return {
    id: p.id,
    title: p.titulo,
    synopsis: p.sinopsis ?? "",
    category: p.categoria.toLowerCase() as MovieCategory,
    genres: p.genero ? [p.genero] : [],
    duration: p.duracion ?? 0,
    poster:
      p.poster_url ||
      "https://placehold.co/400x600/1a1a2e/ffffff?text=Sin+poster",
    releaseDate: p.fecha_estreno ?? "",
    director: "",
    cast: [],
    score: 0,
    ageRating: "PG-13",
    featured: false,
  }
}

export async function getPeliculas(): Promise<ApiPelicula[]> {
  const res = await fetch(`${API_URL}/peliculas`)
  if (!res.ok) throw new Error("Error al cargar películas")
  const data = await res.json()
  return data.peliculas ?? []
}

export async function getPeliculasByCategoria(
  categoria: string,
): Promise<ApiPelicula[]> {
  const res = await fetch(
    `${API_URL}/peliculas/categorias/${encodeURIComponent(categoria)}`,
  )
  if (!res.ok) throw new Error("Error al cargar películas por categoría")
  const data = await res.json()
  return data.peliculas ?? []
}

export async function getPeliculaById(id: number): Promise<ApiPelicula> {
  const res = await fetch(`${API_URL}/peliculas/${id}`)
  if (!res.ok) throw new Error(`Película ${id} no encontrada`)
  return res.json()
}

export async function getCiudades(): Promise<ApiCiudad[]> {
  const res = await fetch(`${API_URL}/ciudades`)
  if (!res.ok) throw new Error("Error al cargar ciudades")
  const data = await res.json()
  return data.ciudades ?? []
}

export async function getCinesByCiudad(ciudadId: number): Promise<ApiCine[]> {
  const res = await fetch(`${API_URL}/ciudades/${ciudadId}/cines`)
  if (!res.ok) throw new Error("Error al cargar cines")
  const data = await res.json()
  return data.cines ?? []
}

export async function getFuncionesByCine(
  cineId: number,
): Promise<ApiFuncion[]> {
  const res = await fetch(`${API_URL}/cines/${cineId}/funciones`)
  if (!res.ok) throw new Error("Error al cargar funciones")
  const data = await res.json()
  return data.funciones ?? []
}
