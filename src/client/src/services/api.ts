import type { Movie, MovieCategory } from "@/types/cinema"

const API_URL =
  import.meta.env.VITE_API_URL ?? "/api"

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

export interface PeliculasQueryParams {
  page?: number
  per_page?: number
  categoria?: string
  genero?: string
  q?: string
}

export interface PaginatedPeliculasResponse {
  peliculas: ApiPelicula[]
  total: number
  page: number
  per_page: number
  total_pages: number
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
  precio: number
  formato: string
  idioma: string
}

export interface ApiFuncionDetalle extends ApiFuncion {
  sala_id: number
  asientos_disponibles: number
  asientos_totales: number
  agotada: boolean
  sala_filas?: number
  sala_asientos_por_fila?: number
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
  precioUnitario: number
}

export interface ApiBoletoResponse {
  id: string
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

export async function getPeliculas(
  params: PeliculasQueryParams = {},
): Promise<PaginatedPeliculasResponse> {
  const qs = new URLSearchParams()
  if (params.page)      qs.set("page",      String(params.page))
  if (params.per_page)  qs.set("per_page",  String(params.per_page))
  if (params.categoria) qs.set("categoria", params.categoria)
  if (params.genero)    qs.set("genero",    params.genero)
  if (params.q)         qs.set("q",         params.q)
  const url = `${API_URL}/peliculas${qs.toString() ? `?${qs}` : ""}`
  const res = await fetch(url)
  if (!res.ok) throw new Error("Error al cargar películas")
  return res.json()
}

export async function getGenerosPeliculas(): Promise<string[]> {
  const res = await fetch(`${API_URL}/peliculas/generos`)
  if (!res.ok) throw new Error("Error al cargar géneros")
  const data = await res.json()
  return data.generos ?? []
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

export async function obtenerMisBoletos(token: string): Promise<AdminBuscarBoletosResponse> {
  const res = await fetch(`${API_URL}/compras`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al obtener boletos")
  return res.json()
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

/* ── Admin ────────────────────────────────────────────────── */

export async function getAllCinesAdmin(token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/cines`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al obtener cines")
  return res.json()
}

export async function getAllSalasAdmin(token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/salas`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al obtener salas")
  return res.json()
}

export async function getAllFuncionesAdmin(token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/funciones`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al obtener funciones")
  return res.json()
}

export async function getAllPeliculasAdmin(token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/peliculas`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Error al obtener películas")
  return res.json()
}

export async function importPeliculasAdmin(
  peliculas: Array<Record<string, unknown>>,
  token: string,
): Promise<any> {
  const res = await fetch(`${API_URL}/admin/peliculas/import`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ peliculas }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al importar películas")
  }
  return res.json()
}

export async function createCineAdmin(data: any, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/cines`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al crear cine")
  }
  return res.json()
}

export async function updateCineAdmin(id: number, data: any, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/cines/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al actualizar cine")
  }
  return res.json()
}

export async function deleteCineAdmin(id: number, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/cines/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message ?? "Error al eliminar cine")
  }
  if (data?.success === false) {
    throw new Error(data.message ?? "Error al eliminar cine")
  }
  return data
}

export async function createSalaAdmin(data: any, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/salas`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al crear sala")
  }
  return res.json()
}

export async function updateSalaAdmin(id: number, data: any, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/salas/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al actualizar sala")
  }
  return res.json()
}

export async function deleteSalaAdmin(id: number, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/salas/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message ?? "Error al eliminar sala")
  }
  if (data?.success === false) {
    throw new Error(data.message ?? "Error al eliminar sala")
  }
  return data
}

export async function createFuncionAdmin(data: any, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/funciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al crear función")
  }
  return res.json()
}

export async function updateFuncionAdmin(id: number, data: any, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/funciones/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.message ?? "Error al actualizar función")
  }
  return res.json()
}

export async function deleteFuncionAdmin(id: number, token: string): Promise<any> {
  const res = await fetch(`${API_URL}/admin/funciones/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message ?? "Error al eliminar función")
  }
  if (data?.success === false) {
    throw new Error(data.message ?? "Error al eliminar función")
  }
  return data
}

export interface ValidarBoletoResult {
  success: boolean
  codigo: "OK" | "NO_ENCONTRADO" | "YA_USADO" | "ERROR"
  mensaje: string
  boleto: {
    id: string
    idCompra: number
    idAsiento: number
    idSala: number
    idFuncion: number
    codigoQR: string
    usado: boolean
    fechaUso: string
    fechaCompra?: string
  } | null
}

export interface AdminBuscarBoletosItem {
  id: string
  idCompra: number
  idAsiento: number
  idSala: number
  idFuncion: number
  codigoQR: string
  usado: boolean
  fechaUso: string
  fechaCompra: string
  peliculaId: number
  peliculaTitulo: string
  horarioFuncion: string
  asientoCodigo: string
}

export interface AdminBuscarBoletosResponse {
  boletos: AdminBuscarBoletosItem[]
}

export async function validarBoletoAdmin(
  codigoQR: string,
  token: string,
): Promise<ValidarBoletoResult> {
  const res = await fetch(`${API_URL}/admin/boletos/validar`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ codigoQR }),
  })
  // 404/409 son resultados de negocio esperados (no encontrado / ya usado), no errores de red
  return res.json()
}

export async function buscarBoletosAdmin(
  filters: {
    boletoId?: string
    fechaInicio?: string
    fechaFin?: string
    peliculaId?: number
  },
  token: string,
): Promise<AdminBuscarBoletosResponse> {
  const qs = new URLSearchParams()
  if (filters.boletoId) qs.set("boletoId", filters.boletoId)
  if (filters.fechaInicio) qs.set("fechaInicio", filters.fechaInicio)
  if (filters.fechaFin) qs.set("fechaFin", filters.fechaFin)
  if (filters.peliculaId) qs.set("peliculaId", String(filters.peliculaId))

  const res = await fetch(`${API_URL}/admin/boletos/buscar?${qs.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.mensaje ?? err?.message ?? "Error al buscar boletos")
  }
  return res.json()
}

export async function forzarValidacionBoletoAdmin(
  boletoId: string,
  token: string,
): Promise<ValidarBoletoResult> {
  const res = await fetch(`${API_URL}/admin/boletos/forzar-validacion`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ boletoId }),
  })
  return res.json()
}
