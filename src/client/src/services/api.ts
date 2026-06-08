import type { Movie, MovieCategory } from "@/types/cinema"

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000"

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

/* ── Selección / Reservas ─────────────────────────────────── */
export interface ApiMapaResponse {
  salaId: string
  funcionId: string
  asientos_reservados: string[]
  mensaje: string
}

export interface ApiSeleccionarRequest {
  salaId: string
  usuarioId: string
  funcionId: string
  asientosIds: string[]
}

export interface ApiSeleccionarResponse {
  success: boolean
  reservaId: string
  salaId: string
  usuarioId: string
  funcionId: string
  asientos: string[]
  expiraEn: string
  mensaje: string
}

export interface ApiReservaResponse {
  id: string
  usuarioId: string
  funcionId: string
  asientos: string[]
  fechaCreacion: string
  fechaExpiracion: string
  estado: string
}

/* ── Compras ──────────────────────────────────────────────── */
export interface ApiRealizarCompraRequest {
  nitCliente: string
  nombreCliente: string
  direccion: string
  reservaId: string
  funcionId: string
  salaId: string
  asientosIds: string[]
}

export interface ApiBoletoResponse {
  id: number
  idCompra: number
  idAsiento: number
  idSala: number
  idFuncion: number
  codigoQR: string
}

export interface ApiRealizarCompraResponse {
  success: boolean
  compraId: number
  boletos: ApiBoletoResponse[]
  mensaje: string
}

export interface ApiConsultarCompraResponse {
  id: number
  nitCliente: string
  nombreCliente: string
  direccion: string
  estado: string
  total: number
  fechaCompra: string
  boletos: ApiBoletoResponse[]
}

/* ── Auth ─────────────────────────────────────────────────── */

export interface ApiUserProfile {
  id: number
  nombre: string
  email: string
  rol: string
}

/* ── Mappers ──────────────────────────────────────────────── */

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

/* ── Peliculas ────────────────────────────────────────────── */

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

/* ── Ubicación ────────────────────────────────────────────── */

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

export async function getFuncionDetalle(
  funcionId: number,
): Promise<ApiFuncionDetalle> {
  const res = await fetch(`${API_URL}/funciones/${funcionId}`)
  if (!res.ok) throw new Error(`Función ${funcionId} no encontrada`)
  return res.json()
}

/* ── Selección / Reservas ─────────────────────────────────── */

export async function getMapaAsientos(
  salaId: string,
  funcionId: string,
): Promise<ApiMapaResponse> {
  const res = await fetch(
    `${API_URL}/seleccion/mapa?salaId=${encodeURIComponent(salaId)}&funcionId=${encodeURIComponent(funcionId)}`,
  )
  if (!res.ok) throw new Error("Error al cargar mapa de asientos")
  return res.json()
}

export async function seleccionarAsientos(
  payload: ApiSeleccionarRequest,
  token: string,
): Promise<ApiSeleccionarResponse> {
  const res = await fetch(`${API_URL}/seleccion/seleccionar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error ?? err?.message ?? "Error al seleccionar asientos")
  }
  return res.json()
}

export async function getReserva(
  reservaId: string,
): Promise<ApiReservaResponse> {
  const res = await fetch(`${API_URL}/seleccion/reservas/${reservaId}`)
  if (!res.ok) throw new Error("Error al consultar reserva")
  return res.json()
}

export async function cancelarReserva(reservaId: string): Promise<void> {
  const res = await fetch(`${API_URL}/seleccion/reservas/${reservaId}`, {
    method: "DELETE",
  })
  if (!res.ok) throw new Error("Error al cancelar reserva")
}

/* ── Compras ──────────────────────────────────────────────── */

export async function realizarCompra(
  payload: ApiRealizarCompraRequest,
  token: string,
): Promise<ApiRealizarCompraResponse> {
  const res = await fetch(`${API_URL}/compras`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error ?? err?.message ?? "Error al realizar compra")
  }
  return res.json()
}

export async function consultarCompra(
  compraId: number,
): Promise<ApiConsultarCompraResponse> {
  const res = await fetch(`${API_URL}/compras/${compraId}`)
  if (!res.ok) throw new Error("Error al consultar compra")
  return res.json()
}

export async function cancelarCompra(
  compraId: number,
  token: string,
): Promise<void> {
  const res = await fetch(`${API_URL}/compras/${compraId}/cancelar`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al cancelar compra")
}

/* ── Auth ─────────────────────────────────────────────────── */

export async function getProfile(
  token: string,
): Promise<ApiUserProfile> {
  const res = await fetch(`${API_URL}/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al obtener perfil")
  return res.json()
}
