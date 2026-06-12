export type MovieCategory = "estreno" | "preventa" | "reestreno"
export type SeatStatus = "available" | "reserved" | "selected" | "accessible"
export type ShowtimeFormat = "2D" | "3D" | "IMAX" | "4DX"
export type ShowtimeLanguage = "ESP" | "SUB"

export interface Movie {
  id: number
  title: string
  genres: string[]
  synopsis: string
  duration: number
  ageRating: string
  poster: string
  backdrop?: string
  category: MovieCategory
  releaseDate: string
  director: string
  cast: string[]
  score: number
  featured?: boolean
}

export interface City {
  id: number
  name: string
}

export interface Cinema {
  id: number
  name: string
  cityId: number
  address: string
}

export interface Room {
  id: number
  cinemaId: number
  name: string
  rows: string[]
  seatsPerRow: Record<string, number>
  accessibleSeats: string[]
}

export interface Showtime {
  id: number
  movieId: number
  cinemaId: number
  roomId: number
  date: string
  time: string
  format: ShowtimeFormat
  language: ShowtimeLanguage
  price: number
  reservedSeats: string[]
  filas?: number
  asientosPorFila?: number
}

export interface Seat {
  id: string
  row: string
  number: number
  status: SeatStatus
}

export interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  rol?: string
}

export interface Ticket {
  id: string
  userId: string
  userEmail: string
  movieTitle: string
  cinemaName: string
  roomName: string
  date: string
  time: string
  format: ShowtimeFormat
  seats: string[]
  totalPrice: number
  purchasedAt: string
  code: string
}

export interface Boleto {
  id: number
  idCompra: number
  idAsiento: number
  idSala: number
  idFuncion: number
  codigoQR: string
}

export interface Compra {
  id: number
  nitCliente: string
  nombreCliente: string
  direccion: string
  estado: string
  total: number
  fechaCompra: string
  boletos: Boleto[]
}

export interface Reserva {
  id: string
  usuarioId: string
  funcionId: string
  asientos: string[]
  fechaCreacion: string
  fechaExpiracion: string
  estado: string
}
