import type { Room } from "@/types/cinema"

export const ROOMS: Room[] = [
  // -- Cine 1: FilmStars Miraflores ----------------------------------------
  {
    id: 1,
    cinemaId: 1,
    name: "Sala 1",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
    seatsPerRow: {
      A: 10,
      B: 14,
      C: 15,
      D: 15,
      E: 16,
      F: 16,
      G: 16,
      H: 16,
      I: 15,
      J: 14,
      K: 12,
      L: 18,
    },
    accessibleSeats: ["A4", "A5"],
  },
  {
    id: 2,
    cinemaId: 1,
    name: "Sala 2 Premium",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H"],
    seatsPerRow: { A: 8, B: 10, C: 10, D: 10, E: 10, F: 10, G: 10, H: 10 },
    accessibleSeats: ["A1", "A8"],
  },
  {
    id: 3,
    cinemaId: 1,
    name: "Sala 3 IMAX",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
    seatsPerRow: {
      A: 12,
      B: 16,
      C: 17,
      D: 17,
      E: 18,
      F: 18,
      G: 18,
      H: 18,
      I: 17,
      J: 16,
      K: 14,
      L: 20,
    },
    accessibleSeats: ["A6", "A7"],
  },

  // -- Cine 2: FilmStars Oakland Mall -------------------------------------
  {
    id: 4,
    cinemaId: 2,
    name: "Sala 1",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    seatsPerRow: {
      A: 10,
      B: 14,
      C: 14,
      D: 15,
      E: 15,
      F: 15,
      G: 15,
      H: 14,
      I: 14,
      J: 16,
    },
    accessibleSeats: ["A4", "A5"],
  },
  {
    id: 5,
    cinemaId: 2,
    name: "Sala 2",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    seatsPerRow: {
      A: 10,
      B: 12,
      C: 12,
      D: 13,
      E: 13,
      F: 13,
      G: 13,
      H: 12,
      I: 12,
      J: 14,
    },
    accessibleSeats: ["A3", "A4"],
  },

  // -- Cine 3: FilmStars Pradera Xela -------------------------------------
  {
    id: 6,
    cinemaId: 3,
    name: "Sala 1",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I"],
    seatsPerRow: {
      A: 8,
      B: 12,
      C: 12,
      D: 13,
      E: 13,
      F: 13,
      G: 12,
      H: 12,
      I: 14,
    },
    accessibleSeats: ["A3", "A4"],
  },

  // -- Cine 4: FilmStars Las Américas -------------------------------------
  {
    id: 7,
    cinemaId: 4,
    name: "Sala 1",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H"],
    seatsPerRow: { A: 8, B: 10, C: 12, D: 12, E: 12, F: 12, G: 10, H: 12 },
    accessibleSeats: ["A3", "A4"],
  },

  // -- Cine 5: FilmStars Antigua ------------------------------------------
  {
    id: 8,
    cinemaId: 5,
    name: "Sala 1",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H"],
    seatsPerRow: { A: 8, B: 10, C: 12, D: 12, E: 12, F: 12, G: 10, H: 12 },
    accessibleSeats: ["A2", "A3"],
  },
]

export function getRoomById(roomId: number): Room | undefined {
  return ROOMS.find((r) => r.id === roomId)
}

export function getRoomsByCinema(cinemaId: number): Room[] {
  return ROOMS.filter((r) => r.cinemaId === cinemaId)
}
