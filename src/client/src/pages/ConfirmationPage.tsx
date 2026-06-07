import { useLocation, useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/contexts/AuthContext"
import type { Ticket } from "@/types/cinema"

export default function ConfirmationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const ticket = location.state?.ticket as Ticket | undefined

  if (!ticket) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        No hay boleto para mostrar.{" "}
        <Link to="/" className="underline">
          Ir al inicio
        </Link>
      </div>
    )
  }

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
            Tu boleto fue enviado a{" "}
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
              {ticket.movieTitle}
            </p>
          </div>

          {/* Body */}
          <div className="space-y-3 px-6 py-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Cine</p>
                <p className="font-medium text-foreground">
                  {ticket.cinemaName}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Sala</p>
                <p className="font-medium text-foreground">{ticket.roomName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fecha</p>
                <p className="font-medium text-foreground">{ticket.date}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Hora</p>
                <p className="font-medium text-foreground">{ticket.time}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Formato</p>
                <p className="font-medium text-foreground">{ticket.format}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="font-bold text-foreground">
                  Q{ticket.totalPrice}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="mb-1 text-xs text-muted-foreground">Asientos</p>
              <div className="flex flex-wrap gap-1">
                {ticket.seats.map((s) => (
                  <span
                    key={s}
                    className="rounded bg-orange-500/15 px-2.5 py-0.5 text-sm font-semibold text-orange-600 dark:text-orange-400"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <Separator />

            {/* QR Code (simulated) */}
            <div className="flex flex-col items-center py-2">
              <div className="mb-2 grid grid-cols-8 gap-0.5">
                {Array.from({ length: 64 }, (_, i) => (
                  <div
                    key={i}
                    className={`h-3 w-3 rounded-sm ${
                      ticket.code.charCodeAt(i % ticket.code.length) % 3 ===
                        0 ||
                      [0, 7, 56, 63, 1, 6, 8, 14, 48, 54, 57, 62].includes(i)
                        ? "bg-foreground"
                        : "bg-transparent"
                    }`}
                  />
                ))}
              </div>
              <p className="font-mono text-lg font-bold tracking-widest text-foreground">
                {ticket.code}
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
