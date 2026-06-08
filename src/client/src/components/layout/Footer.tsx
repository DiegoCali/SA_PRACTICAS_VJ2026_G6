import { Link } from "react-router-dom"
import { Separator } from "@/components/ui/separator"
import { Mail, MapPin, Phone, Clapperboard } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary">
                <Clapperboard className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">
                FilmStars
              </span>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Tu plataforma de confianza para comprar boletos de cine en línea.
              Estrenos, preventas y clásicos en un solo lugar.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 font-semibold text-foreground">Cartelera</h4>
            <ul className="space-y-2">
              {[
                { label: "Estrenos", to: "/peliculas?categoria=estreno" },
                { label: "Pre-ventas", to: "/peliculas?categoria=preventa" },
                { label: "Re-estrenos", to: "/peliculas?categoria=reestreno" },
                { label: "Todas las películas", to: "/peliculas" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="mb-4 font-semibold text-foreground">Mi Cuenta</h4>
            <ul className="space-y-2">
              {[
                { label: "Iniciar Sesión", to: "/login" },
                { label: "Registrarse", to: "/registro" },
                { label: "Mi Perfil", to: "/perfil" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 font-semibold text-foreground">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                Ciudad de Guatemala, Guatemala
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                +502 1234-5678
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                info@filmstars.gt
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
          <p>© 2026 FilmStars. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <a href="#" className="transition-colors hover:text-foreground">
              Privacidad
            </a>
            <a href="#" className="transition-colors hover:text-foreground">
              Términos
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
