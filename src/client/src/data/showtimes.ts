import type { Showtime } from "@/types/cinema"

export const SHOWTIMES: Showtime[] = [
  // -- FilmStars Miraflores (cinemaId: 1) ----------------------------------
  // Thunderbolts* (movieId: 1)
  {
    id: 1,
    movieId: 1,
    cinemaId: 1,
    roomId: 1,
    date: "2026-06-07",
    time: "14:00",
    format: "2D",
    language: "ESP",
    price: 55,
    reservedSeats: ["B3", "B4", "C7", "C8", "D1", "D2", "E5", "F6", "G3"],
  },
  {
    id: 2,
    movieId: 1,
    cinemaId: 1,
    roomId: 3,
    date: "2026-06-07",
    time: "17:30",
    format: "IMAX",
    language: "SUB",
    price: 90,
    reservedSeats: ["D5", "D6", "D7", "E8", "E9", "F4", "F5", "G10"],
  },
  {
    id: 3,
    movieId: 1,
    cinemaId: 1,
    roomId: 1,
    date: "2026-06-07",
    time: "21:00",
    format: "2D",
    language: "SUB",
    price: 55,
    reservedSeats: ["C2", "C3", "D4", "E6"],
  },
  // Misión Imposible (movieId: 2)
  {
    id: 4,
    movieId: 2,
    cinemaId: 1,
    roomId: 2,
    date: "2026-06-07",
    time: "15:00",
    format: "2D",
    language: "ESP",
    price: 70,
    reservedSeats: ["B2", "B3", "C4", "C5", "D1", "E3", "E4"],
  },
  {
    id: 5,
    movieId: 2,
    cinemaId: 1,
    roomId: 3,
    date: "2026-06-07",
    time: "19:45",
    format: "IMAX",
    language: "SUB",
    price: 90,
    reservedSeats: ["C6", "C7", "D8", "D9", "E5", "E6", "F3"],
  },
  {
    id: 6,
    movieId: 2,
    cinemaId: 1,
    roomId: 1,
    date: "2026-06-08",
    time: "16:00",
    format: "2D",
    language: "ESP",
    price: 55,
    reservedSeats: ["B5", "B6", "C3", "D7"],
  },
  // Lilo & Stitch (movieId: 3)
  {
    id: 7,
    movieId: 3,
    cinemaId: 1,
    roomId: 1,
    date: "2026-06-07",
    time: "11:00",
    format: "2D",
    language: "ESP",
    price: 50,
    reservedSeats: ["A3", "A4", "B2", "B3", "C1", "C2"],
  },
  {
    id: 8,
    movieId: 3,
    cinemaId: 1,
    roomId: 1,
    date: "2026-06-07",
    time: "13:30",
    format: "3D",
    language: "ESP",
    price: 65,
    reservedSeats: ["B4", "B5", "C6", "D3"],
  },

  // -- FilmStars Oakland Mall (cinemaId: 2) ---------------------------------
  // Thunderbolts* (movieId: 1)
  {
    id: 9,
    movieId: 1,
    cinemaId: 2,
    roomId: 4,
    date: "2026-06-07",
    time: "15:30",
    format: "2D",
    language: "ESP",
    price: 55,
    reservedSeats: ["C3", "C4", "D5", "D6", "E2"],
  },
  {
    id: 10,
    movieId: 1,
    cinemaId: 2,
    roomId: 5,
    date: "2026-06-07",
    time: "18:00",
    format: "3D",
    language: "SUB",
    price: 70,
    reservedSeats: ["B2", "C4", "C5", "D3", "E6"],
  },
  // Interstellar reestreno (movieId: 10)
  {
    id: 11,
    movieId: 10,
    cinemaId: 2,
    roomId: 4,
    date: "2026-06-07",
    time: "16:00",
    format: "2D",
    language: "SUB",
    price: 55,
    reservedSeats: ["D4", "D5", "E6", "E7", "F3", "F4", "G2"],
  },
  {
    id: 12,
    movieId: 10,
    cinemaId: 2,
    roomId: 5,
    date: "2026-06-08",
    time: "19:00",
    format: "2D",
    language: "SUB",
    price: 55,
    reservedSeats: ["C3", "D4", "E5"],
  },
  // Superman preventa (movieId: 5)
  {
    id: 13,
    movieId: 5,
    cinemaId: 2,
    roomId: 4,
    date: "2026-07-11",
    time: "20:00",
    format: "3D",
    language: "ESP",
    price: 75,
    reservedSeats: [],
  },

  // -- FilmStars Pradera Xela (cinemaId: 3) ----------------------------------
  // Misión Imposible (movieId: 2)
  {
    id: 14,
    movieId: 2,
    cinemaId: 3,
    roomId: 6,
    date: "2026-06-07",
    time: "14:30",
    format: "2D",
    language: "ESP",
    price: 50,
    reservedSeats: ["B3", "C4", "D5"],
  },
  // Lilo & Stitch (movieId: 3)
  {
    id: 15,
    movieId: 3,
    cinemaId: 3,
    roomId: 6,
    date: "2026-06-07",
    time: "12:00",
    format: "2D",
    language: "ESP",
    price: 45,
    reservedSeats: ["A2", "B3", "C4"],
  },

  // -- FilmStars Las Américas (cinemaId: 4) ---------------------------------
  // Thunderbolts* (movieId: 1)
  {
    id: 16,
    movieId: 1,
    cinemaId: 4,
    roomId: 7,
    date: "2026-06-07",
    time: "17:00",
    format: "2D",
    language: "ESP",
    price: 50,
    reservedSeats: ["C2", "C3", "D4"],
  },

  // -- FilmStars Antigua (cinemaId: 5) --------------------------------------
  // El Rey León (movieId: 11)
  {
    id: 17,
    movieId: 11,
    cinemaId: 5,
    roomId: 8,
    date: "2026-06-07",
    time: "11:00",
    format: "2D",
    language: "ESP",
    price: 45,
    reservedSeats: ["B2", "B3", "C4", "C5"],
  },
  // Inception (movieId: 12)
  {
    id: 18,
    movieId: 12,
    cinemaId: 5,
    roomId: 8,
    date: "2026-06-07",
    time: "20:00",
    format: "2D",
    language: "SUB",
    price: 45,
    reservedSeats: ["D3", "D4", "E5"],
  },
  // Karate Kid (movieId: 4)
  {
    id: 19,
    movieId: 4,
    cinemaId: 5,
    roomId: 8,
    date: "2026-06-07",
    time: "15:00",
    format: "2D",
    language: "ESP",
    price: 45,
    reservedSeats: ["C3", "D4"],
  },
]

export function getShowtimesByMovie(movieId: number): Showtime[] {
  return SHOWTIMES.filter((s) => s.movieId === movieId)
}

export function getShowtimesByMovieAndCinema(
  movieId: number,
  cinemaId: number
): Showtime[] {
  return SHOWTIMES.filter(
    (s) => s.movieId === movieId && s.cinemaId === cinemaId
  )
}

export function getShowtimeById(id: number): Showtime | undefined {
  return SHOWTIMES.find((s) => s.id === id)
}
