import { useLocation, useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/contexts/AuthContext"
import type { ApiRealizarCompraResponse } from "@/services/api"

interface ConfirmationState {
  compra: ApiRealizarCompraResponse
  bookingMeta?: {
    movieTitle: string
    cinemaName: string
    salaName: string
  } | null
}

export default function ConfirmationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const state = location.state as ConfirmationState | null
  const compra = state?.compra
  const bookingMeta = state?.bookingMeta

  if (!compra || !compra.success) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        No hay boleto para mostrar.{" "}
        <Link to="/" className="underline">
          Ir al inicio
        </Link>
      </div>
    )
  }

  const codigoVerificacion = compra.boletos
    .map((b) => b.codigoQR)
    .join("")
    .slice(0, 8)

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Success header */}
        <div className="mb-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15"
          >
            <CheckCircle className="h-9 w-9 text-green-500" />
          </motion.div>
          <h1 className="mt-3 text-2xl font-bold text-foreground">
            ¡Compra Exitosa!
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Compra #{compra.compraId} — boleto generado correctamente
            <span className="font-medium text-foreground">{user?.email}</span>
          </p>
        </div>

        {/* Ticket card */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {/* Header */}
          <div className="bg-primary px-6 py-4">
            <p className="text-xs font-semibold tracking-widest text-primary-foreground/70 uppercase">
              FilmStars · Boleto Digital
            </p>
            <p className="text-xl font-bold text-primary-foreground">
              {bookingMeta?.movieTitle ?? `Función #${compra.compraId}`}
            </p>
          </div>

          {/* Body */}
          <div className="space-y-3 px-6 py-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Cine</p>
                <p className="font-medium text-foreground">
                  {bookingMeta?.cinemaName ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Sala</p>
                <p className="font-medium text-foreground">
                  {bookingMeta?.salaName ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Compra</p>
                <p className="font-medium text-foreground">
                  #{compra.compraId}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Boletos</p>
                <p className="font-medium text-foreground">
                  {compra.boletos.length}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="mb-1 text-xs text-muted-foreground">Asientos</p>
              <div className="flex flex-wrap gap-1">
                {compra.boletos.map((boleto) => (
                  <span
                    key={boleto.id}
                    className="rounded bg-orange-500/15 px-2.5 py-0.5 text-sm font-semibold text-orange-600 dark:text-orange-400"
                  >
                    Asiento #{boleto.idAsiento}
                  </span>
                ))}
              </div>
            </div>

            <Separator />

            {/* QR code from server */}
            <div className="flex flex-col items-center py-2">
              {compra.boletos.map((boleto) => (
                <div key={boleto.id} className="mb-2 text-center">
                  <p className="text-xs text-muted-foreground mb-1">
                    Boleto #{boleto.id} — QR
                  </p>
                  <p className="font-mono text-sm tracking-widest text-foreground break-all">
                    {boleto.codigoQR}
                  </p>
                </div>
              ))}
              <Separator className="my-2" />
              <p className="font-mono text-lg font-bold tracking-widest text-foreground">
                {codigoVerificacion}
              </p>
              <p className="text-xs text-muted-foreground">
                Código de verificación
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2">
          <Button onClick={() => navigate("/")}>Volver al inicio</Button>
          <Button variant="outline" asChild>
            <Link to="/peliculas">Ver más películas</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
