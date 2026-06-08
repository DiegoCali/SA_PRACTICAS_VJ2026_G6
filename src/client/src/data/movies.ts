import type { Movie } from "@/types/cinema"

export const ALL_MOVIES: Movie[] = [
  // -- ESTRENOS --------------------------------------------------------------
  {
    id: 1,
    title: "Thunderbolts*",
    genres: ["Acción", "Superhéroes"],
    synopsis:
      "Un grupo de antihéroes reclutados por el gobierno debe unirse para enfrentar una amenaza que podría destruir el mundo tal como lo conocemos.",
    duration: 126,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1200&h=600&fit=crop",
    category: "estreno",
    releaseDate: "2026-06-01",
    director: "Jake Schreier",
    cast: ["Florence Pugh", "Sebastian Stan", "David Harbour"],
    score: 7.8,
    featured: true,
  },
  {
    id: 2,
    title: "Misión Imposible: Sentencia Final",
    genres: ["Acción", "Espionaje", "Thriller"],
    synopsis:
      "Ethan Hunt y su equipo se enfrentan a su misión más peligrosa hasta la fecha: rastrear una nueva y aterradora arma antes de que caiga en las manos equivocadas.",
    duration: 169,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=1200&h=600&fit=crop",
    category: "estreno",
    releaseDate: "2026-05-23",
    director: "Christopher McQuarrie",
    cast: ["Tom Cruise", "Hayley Atwell", "Ving Rhames"],
    score: 9.1,
    featured: true,
  },
  {
    id: 3,
    title: "Lilo & Stitch",
    genres: ["Animación", "Aventura", "Familiar"],
    synopsis:
      "Una nueva versión en live-action del clásico animado sobre una niña hawaiana y el extraterrestre que se convierte en su mejor amigo.",
    duration: 108,
    ageRating: "PG",
    poster:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=600&fit=crop",
    category: "estreno",
    releaseDate: "2026-05-23",
    director: "Dean Fleischer Camp",
    cast: ["Maia Kealoha", "Sydney Agudong", "Zach Galifianakis"],
    score: 7.2,
    featured: true,
  },
  {
    id: 4,
    title: "Karate Kid: Legends",
    genres: ["Drama", "Artes Marciales", "Familiar"],
    synopsis:
      "Li Fong viaja a Nueva York y junto al legendario maestro Daniel LaRusso enfrentará un torneo que pondrá a prueba sus habilidades y valores.",
    duration: 105,
    ageRating: "PG",
    poster:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=600&fit=crop",
    category: "estreno",
    releaseDate: "2026-05-30",
    director: "Jonathan Entwistle",
    cast: ["Ben Wang", "Ralph Macchio", "Jackie Chan"],
    score: 6.9,
    featured: false,
  },

  // -- PREVENTAS -------------------------------------------------------------
  {
    id: 5,
    title: "Superman (2025)",
    genres: ["Acción", "Superhéroes", "Sci-Fi"],
    synopsis:
      "El reinicio del Universo DC narra los primeros pasos de Clark Kent como Superman mientras enfrenta una amenaza global y descubre su identidad.",
    duration: 135,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1608889175123-8ee362201f81?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&h=600&fit=crop",
    category: "preventa",
    releaseDate: "2026-07-11",
    director: "James Gunn",
    cast: ["David Corenswet", "Rachel Brosnahan", "Nicholas Hoult"],
    score: 8.4,
    featured: true,
  },
  {
    id: 6,
    title: "Fantastic Four: First Steps",
    genres: ["Acción", "Aventura", "Sci-Fi"],
    synopsis:
      "Los Cuatro Fantásticos hacen su debut en el UCM ambientado en una versión retro-futurista de los años 60 que pronto verá llegar una amenaza cósmica.",
    duration: 130,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=400&h=600&fit=crop&sat=-100",
    backdrop:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=600&fit=crop",
    category: "preventa",
    releaseDate: "2026-07-25",
    director: "Matt Shakman",
    cast: ["Pedro Pascal", "Vanessa Kirby", "Joseph Quinn"],
    score: 8.0,
    featured: true,
  },
  {
    id: 7,
    title: "Avatar: Fire and Ash",
    genres: ["Aventura", "Sci-Fi", "Acción"],
    synopsis:
      "Jake Sully y Neytiri enfrentan una nueva amenaza en Pandora mientras exploran territorios desconocidos y un clan enemigo de Na'vi emerge de las cenizas.",
    duration: 180,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&h=600&fit=crop",
    category: "preventa",
    releaseDate: "2026-12-19",
    director: "James Cameron",
    cast: ["Sam Worthington", "Zoe Saldana", "Sigourney Weaver"],
    score: 8.7,
    featured: false,
  },
  {
    id: 8,
    title: "Jurassic World: Rebirth",
    genres: ["Aventura", "Thriller", "Sci-Fi"],
    synopsis:
      "Cinco años después de los eventos del parque, una misión secreta a una isla tropical revelará que los dinosaurios evolucionaron de formas inesperadas.",
    duration: 119,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=1200&h=600&fit=crop",
    category: "preventa",
    releaseDate: "2026-07-02",
    director: "Gareth Edwards",
    cast: ["Scarlett Johansson", "Jonathan Bailey", "Mahershala Ali"],
    score: 7.5,
    featured: false,
  },

  // -- REESTRENOS ------------------------------------------------------------
  {
    id: 9,
    title: "El Señor de los Anillos: La Comunidad",
    genres: ["Fantasía", "Aventura", "Épica"],
    synopsis:
      "Celebrando su 25 aniversario, la trilogía épica de Tolkien regresa en versión remasterizada 4K al cine. Un hobbit emprende un viaje que cambiará el destino de la Tierra Media.",
    duration: 228,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&h=600&fit=crop",
    category: "reestreno",
    releaseDate: "2026-06-06",
    director: "Peter Jackson",
    cast: ["Elijah Wood", "Ian McKellen", "Viggo Mortensen"],
    score: 9.4,
    featured: false,
  },
  {
    id: 10,
    title: "Interstellar",
    genres: ["Sci-Fi", "Drama", "Aventura"],
    synopsis:
      "Vuelve al cine la obra maestra de Christopher Nolan. Un grupo de exploradores viaja más allá de nuestra galaxia para descubrir si la humanidad tiene futuro entre las estrellas.",
    duration: 169,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1446776858070-70c3d5ed6758?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=1200&h=600&fit=crop",
    category: "reestreno",
    releaseDate: "2026-06-13",
    director: "Christopher Nolan",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    score: 9.2,
    featured: true,
  },
  {
    id: 11,
    title: "El Rey León (1994)",
    genres: ["Animación", "Musical", "Familiar"],
    synopsis:
      "El clásico de Disney regresa en versión restaurada 4K. Simba, el joven príncipe leone, debe reclamar su trono tras la traición de su tío Scar.",
    duration: 88,
    ageRating: "G",
    poster:
      "https://images.unsplash.com/photo-1574169208507-84376144848b?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=1200&h=600&fit=crop",
    category: "reestreno",
    releaseDate: "2026-06-20",
    director: "Roger Allers & Rob Minkoff",
    cast: ["Matthew Broderick", "Jeremy Irons", "James Earl Jones"],
    score: 9.0,
    featured: false,
  },
  {
    id: 12,
    title: "Inception",
    genres: ["Thriller", "Sci-Fi", "Acción"],
    synopsis:
      "Regresa al cine el thriller de Christopher Nolan sobre un ladrón que roba secretos a través del subconsciente. Una experiencia que desafía la percepción de la realidad.",
    duration: 148,
    ageRating: "PG-13",
    poster:
      "https://images.unsplash.com/photo-1533488765986-dfa2a9939acd?w=400&h=600&fit=crop",
    backdrop:
      "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=1200&h=600&fit=crop",
    category: "reestreno",
    releaseDate: "2026-06-27",
    director: "Christopher Nolan",
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    score: 9.3,
    featured: false,
  },
]

export const FEATURED_MOVIES = ALL_MOVIES.filter((m) => m.featured)
