import * as React from "react"
import { useLocation, useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { CheckCircle, Download } from "lucide-react"
import { QRCodeCanvas } from "qrcode.react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/contexts/AuthContext"
import type { ApiBoletoResponse, ApiRealizarCompraResponse } from "@/services/api"

function TicketsQRCodeBundle({
  compraId,
  boletos,
}: {
  compraId: number
  boletos: ApiBoletoResponse[]
}) {
  const canvasRefs = React.useRef<Record<string, HTMLCanvasElement | null>>({})

  function setCanvasRef(id: string | number) {
    return (node: HTMLCanvasElement | null) => {
      canvasRefs.current[String(id)] = node
    }
  }

  function drawWrappedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number,
  ) {
    let line = ""
    let lineNumber = 0

    for (const char of text) {
      const testLine = `${line}${char}`
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y + lineNumber * lineHeight)
        line = char
        lineNumber += 1
        if (lineNumber >= maxLines) return
      } else {
        line = testLine
      }
    }

    if (line && lineNumber < maxLines) {
      ctx.fillText(line, x, y + lineNumber * lineHeight)
    }
  }

  function downloadTicketImage(boleto: ApiBoletoResponse, index: number) {
    const qrSize = 270
    const width = 440
    const height = 560
    const output = document.createElement("canvas")
    output.width = width
    output.height = height

    const ctx = output.getContext("2d")
    if (!ctx) return

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, width, height)

    ctx.strokeStyle = "#e5e7eb"
    ctx.lineWidth = 1
    ctx.strokeRect(28, 28, width - 56, height - 56)

    ctx.fillStyle = "#111827"
    ctx.textAlign = "center"
    ctx.font = "bold 30px sans-serif"
    ctx.fillText("FilmStars", width / 2, 68)

    ctx.font = "bold 20px sans-serif"
    ctx.fillText(`Boleto ${index + 1} de ${boletos.length}`, width / 2, 104)

    ctx.font = "15px sans-serif"
    ctx.fillText(`Compra #${compraId}`, width / 2, 132)
    ctx.fillText(`Asiento #${boleto.idAsiento} · Funcion #${boleto.idFuncion}`, width / 2, 158)

    const qrCanvas = canvasRefs.current[String(boleto.id)]
    if (qrCanvas) {
      ctx.drawImage(qrCanvas, (width - qrSize) / 2, 190, qrSize, qrSize)
    }

    ctx.fillStyle = "#374151"
    ctx.font = "bold 12px sans-serif"
    ctx.fillText("ID verificable", width / 2, 494)
    ctx.font = "12px monospace"
    drawWrappedText(ctx, String(boleto.id), width / 2, 514, width - 76, 15, 2)

    const url = output.toDataURL("image/png")
    const link = document.createElement("a")
    link.href = url
    link.download = `boleto-${compraId}-${index + 1}.png`
    link.click()
  }

  function handleDownloadAll() {
    boletos.forEach((boleto, index) => {
      const qrCanvas = canvasRefs.current[String(boleto.id)]
      if (!qrCanvas) return
      downloadTicketImage(boleto, index)
    })
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 text-center">
      <Button variant="outline" size="sm" onClick={handleDownloadAll}>
        <Download className="h-4 w-4" />
        {boletos.length === 1 ? "Descargar boleto" : "Descargar boletos"}
      </Button>
      <div className="grid w-full gap-5">
        {boletos.map((boleto) => (
          <div key={boleto.id} className="flex flex-col items-center gap-2">
            <p className="text-xs text-muted-foreground">Boleto #{boleto.id}</p>
            <div className="rounded-xl border border-border bg-white p-2">
              <QRCodeCanvas
                ref={setCanvasRef(boleto.id)}
                value={boleto.codigoQR}
                size={260}
                level="M"
                marginSize={2}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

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

            {/* QR codes descargables como imagenes separadas */}
            <div className="flex flex-col items-center py-2">
              <TicketsQRCodeBundle
                compraId={compra.compraId}
                boletos={compra.boletos}
              />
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
