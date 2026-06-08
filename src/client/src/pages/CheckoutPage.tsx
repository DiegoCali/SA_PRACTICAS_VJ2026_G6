import * as React from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Lock } from "lucide-react"
import { useBooking } from "@/contexts/BookingContext"
import { useAuth } from "@/contexts/AuthContext"
import { ROOMS } from "@/data/rooms"
import { realizarCompra } from "@/services/api"

export default function CheckoutPage() {
  const navigate = useNavigate()
  const {
    selectedShowtime,
    selectedSeats,
    totalPrice,
    reservaId,
    bookingMeta,
    clearBooking,
    setCompraResult,
  } = useBooking()
  const { user } = useAuth()

  const [nit, setNit] = React.useState("CF")
  const [nombreCliente, setNombreCliente] = React.useState("")
  const [direccion, setDireccion] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const room = selectedShowtime
    ? ROOMS.find((r) => r.id === selectedShowtime.roomId)
    : null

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

  function validate() {
    const e: Record<string, string> = {}
    if (!nit.trim()) e.nit = "Requerido"
    if (!nombreCliente.trim()) e.nombreCliente = "Requerido"
    if (!direccion.trim()) e.direccion = "Requerida"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    if (!reservaId || !user || !selectedShowtime) return
    setLoading(true)
    try {
      // Simulate payment processing
      await new Promise((r) => setTimeout(r, 1500))

      const token = localStorage.getItem("filmstars-token") ?? ""
      const result = await realizarCompra(
        {
          nitCliente: nit,
          nombreCliente: nombreCliente,
          direccion: direccion,
          reservaId,
          funcionId: String(selectedShowtime.id),
          salaId: String(selectedShowtime.roomId),
          asientosIds: selectedSeats,
        },
        token,
      )

      setCompraResult(result)
      clearBooking()
      navigate("/confirmacion", { state: { compra: result, bookingMeta } })
    } catch (err) {
      setErrors({
        submit:
          err instanceof Error ? err.message : "Error al procesar la compra",
      })
    } finally {
      setLoading(false)
    }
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
            <p className="font-medium text-foreground">
              {bookingMeta?.movieTitle ?? `Función #${selectedShowtime.id}`}
            </p>
            <p className="text-sm text-muted-foreground">
              {bookingMeta?.cinemaName ?? ""}
            </p>
            <p className="text-sm text-muted-foreground">
              {selectedShowtime.date} · {selectedShowtime.time}
            </p>
            <p className="text-sm text-muted-foreground">
              {room?.name ?? bookingMeta?.salaName ?? ""} ·{" "}
              {selectedShowtime.format}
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
              Datos de facturación
            </h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Nombre completo
              </label>
              <Input
                placeholder="Tu nombre"
                value={nombreCliente}
                onChange={(e) => setNombreCliente(e.target.value)}
              />
              {errors.nombreCliente && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.nombreCliente}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                NIT
              </label>
              <Input
                placeholder="CF"
                value={nit}
                onChange={(e) => setNit(e.target.value)}
              />
              {errors.nit && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.nit}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Dirección
              </label>
              <Input
                placeholder="Tu dirección"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
              />
              {errors.direccion && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.direccion}
                </p>
              )}
            </div>

            <Separator />

            <p className="text-xs text-muted-foreground">
              Pago simulado — no se realizará ningún cargo real
            </p>

            {errors.submit && (
              <p className="text-sm text-destructive">{errors.submit}</p>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading || !reservaId}
            >
              {loading
                ? "Procesando..."
                : `Confirmar compra Q${totalPrice}`}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <Lock className="h-3 w-3" /> Pago simulado
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
