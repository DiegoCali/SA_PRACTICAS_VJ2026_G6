import type { City, Cinema } from "@/types/cinema"

export const CITIES: City[] = [
  { id: 1, name: "Ciudad de Guatemala" },
  { id: 2, name: "Quetzaltenango" },
  { id: 3, name: "Antigua Guatemala" },
]

export const CINEMAS: Cinema[] = [
  // Ciudad de Guatemala
  {
    id: 1,
    name: "FilmStars Miraflores",
    cityId: 1,
    address: "Centro Comercial Miraflores, Zona 11",
  },
  {
    id: 2,
    name: "FilmStars Oakland Mall",
    cityId: 1,
    address: "Oakland Mall, Diagonal 6, Zona 10",
  },
  // Quetzaltenango
  {
    id: 3,
    name: "FilmStars Pradera Xela",
    cityId: 2,
    address: "Centro Comercial Pradera, Xela",
  },
  {
    id: 4,
    name: "FilmStars Las Américas",
    cityId: 2,
    address: "Av. Las Américas, Quetzaltenango",
  },
  // Antigua Guatemala
  {
    id: 5,
    name: "FilmStars Antigua",
    cityId: 3,
    address: "Calle del Arco, Antigua Guatemala",
  },
]

export function getCinemasByCity(cityId: number): Cinema[] {
  return CINEMAS.filter((c) => c.cityId === cityId)
}
