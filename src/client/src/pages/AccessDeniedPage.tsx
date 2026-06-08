import { ShieldAlert, ArrowLeft, Home } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
          <ShieldAlert className="h-10 w-10 text-destructive" />
        </div>

        <p className="mb-2 text-6xl font-bold text-destructive">403</p>
        <h1 className="mb-3 text-2xl font-bold text-foreground">
          Acceso Denegado
        </h1>
        <p className="mb-8 text-muted-foreground">
          No tienes permisos para acceder a esta sección. Inicia sesión con una
          cuenta autorizada o regresa al inicio.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button variant="outline" asChild>
            <Link to="/" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver atrás
            </Link>
          </Button>
          <Button asChild>
            <Link to="/" className="gap-2">
              <Home className="h-4 w-4" />
              Ir al inicio
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
