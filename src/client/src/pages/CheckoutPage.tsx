import * as React from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Lock } from "lucide-react"
import { useBooking } from "@/contexts/BookingContext"
import { useAuth } from "@/contexts/AuthContext"
import { ALL_MOVIES } from "@/data/movies"
import { CINEMAS } from "@/data/cinemas"
import { getRoomById } from "@/data/rooms"

const TICKETS_KEY = "filmstars-tickets"

export default function CheckoutPage() {
  const navigate = useNavigate()
  const {
    selectedShowtime,
    selectedSeats,
    totalPrice,
    generateTicket,
    clearBooking,
  } = useBooking()
  const { user } = useAuth()

  const [cardName, setCardName] = React.useState("")
  const [cardNumber, setCardNumber] = React.useState("")
  const [expiry, setExpiry] = React.useState("")
  const [cvv, setCvv] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const movie = selectedShowtime
    ? ALL_MOVIES.find((m) => m.id === selectedShowtime.movieId)
    : null
  const cinema = selectedShowtime
    ? CINEMAS.find((c) => c.id === selectedShowtime.cinemaId)
    : null
  const room = selectedShowtime ? getRoomById(selectedShowtime.roomId) : null

  if (!selectedShowtime || selectedSeats.length === 0) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        No hay una reserva activa.{" "}
        <Link to="/peliculas" className="underline">
          Ver cartelera
        </Link>
      </div>
    )
  }

  function formatCardNumber(value: string) {
    return value
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim()
  }

  function formatExpiry(value: string) {
    const clean = value.replace(/\D/g, "").slice(0, 4)
    if (clean.length >= 3) return clean.slice(0, 2) + "/" + clean.slice(2)
    return clean
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!cardName.trim()) e.cardName = "Requerido"
    if (cardNumber.replace(/\s/g, "").length !== 16)
      e.cardNumber = "Número inválido (16 dígitos)"
    if (!/^\d{2}\/\d{2}$/.test(expiry)) e.expiry = "Formato MM/AA"
    if (!/^\d{3,4}$/.test(cvv)) e.cvv = "CVV inválido"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 1500))
    const ticket = generateTicket(user!.id, user!.email)
    // Persist ticket
    try {
      const stored = localStorage.getItem(TICKETS_KEY)
      const tickets = stored ? JSON.parse(stored) : []
      localStorage.setItem(TICKETS_KEY, JSON.stringify([...tickets, ticket]))
    } catch {
      /* empty */
    }
    setLoading(false)
    clearBooking()
    navigate("/confirmacion", { state: { ticket } })
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <h1 className="mb-6 text-xl font-bold text-foreground">
        Finalizar Compra
      </h1>

      <div className="flex flex-col gap-6 md:flex-row-reverse">
        {/* Order summary */}
        <div className="w-full shrink-0 md:w-72">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              Resumen del pedido
            </h2>
            <p className="font-medium text-foreground">{movie?.title}</p>
            <p className="text-sm text-muted-foreground">{cinema?.name}</p>
            <p className="text-sm text-muted-foreground">
              {selectedShowtime.date} · {selectedShowtime.time}
            </p>
            <p className="text-sm text-muted-foreground">
              {room?.name} · {selectedShowtime.format}
            </p>
            <Separator className="my-3" />
            <div className="mb-1 flex flex-wrap gap-1">
              {selectedSeats.map((s) => (
                <span
                  key={s}
                  className="rounded bg-orange-500/15 px-2 py-0.5 text-xs font-medium text-orange-600 dark:text-orange-400"
                >
                  {s}
                </span>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-xl font-bold text-foreground">
                Q{totalPrice}
              </span>
            </div>
          </div>
        </div>

        {/* Payment form */}
        <motion.div
          className="flex-1"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-border bg-card p-6"
          >
            <h2 className="text-base font-semibold text-foreground">
              Datos de pago
            </h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Nombre en tarjeta
              </label>
              <Input
                placeholder="Como aparece en la tarjeta"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
              />
              {errors.cardName && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.cardName}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Número de tarjeta
              </label>
              <Input
                placeholder="0000 0000 0000 0000"
                value={cardNumber}
                onChange={(e) =>
                  setCardNumber(formatCardNumber(e.target.value))
                }
                inputMode="numeric"
              />
              {errors.cardNumber && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.cardNumber}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Vencimiento
                </label>
                <Input
                  placeholder="MM/AA"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  inputMode="numeric"
                />
                {errors.expiry && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.expiry}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  CVV
                </label>
                <Input
                  placeholder="123"
                  value={cvv}
                  onChange={(e) =>
                    setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  inputMode="numeric"
                />
                {errors.cvv && (
                  <p className="mt-1 text-xs text-destructive">{errors.cvv}</p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading}
            >
              {loading ? "Procesando pago..." : `Pagar Q${totalPrice}`}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <Lock className="h-3 w-3" /> Pago simulado — no se realizará
              ningún cargo real
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
