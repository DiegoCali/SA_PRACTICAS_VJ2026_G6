import * as React from "react"
import { motion } from "framer-motion"
import { Download, Ticket, AlertCircle } from "lucide-react"
import { QRCodeCanvas } from "qrcode.react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { obtenerMisBoletos } from "@/services/api"
import type { AdminBuscarBoletosItem } from "@/services/api"

interface CompraGroup {
  idCompra: number
  fechaCompra: string
  boletos: AdminBuscarBoletosItem[]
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

function downloadTicketImage(
  boleto: AdminBuscarBoletosItem,
  index: number,
  total: number,
  qrCanvas: HTMLCanvasElement | null,
) {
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
  ctx.fillText(`Boleto ${index + 1} de ${total}`, width / 2, 104)

  ctx.font = "15px sans-serif"
  ctx.fillText(`Compra #${boleto.idCompra}`, width / 2, 132)
  ctx.fillText(`Asiento #${boleto.idAsiento} · Funcion #${boleto.idFuncion}`, width / 2, 158)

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
  link.download = `boleto-${boleto.idCompra}-${index + 1}.png`
  link.click()
}

function BoletoCard({
  boleto,
  index,
  total,
}: {
  boleto: AdminBuscarBoletosItem
  index: number
  total: number
}) {
  const qrCanvasRef = React.useRef<HTMLCanvasElement | null>(null)

  const setQrRef = React.useCallback((node: HTMLCanvasElement | null) => {
    qrCanvasRef.current = node
  }, [])

  const handleDownload = () => {
    downloadTicketImage(boleto, index, total, qrCanvasRef.current)
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex w-full items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">
            Asiento #{boleto.idAsiento}
          </p>
          <p className="text-xs text-muted-foreground">
            ID: {boleto.id.slice(0, 12)}...
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            boleto.usado
              ? "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400"
              : "bg-green-500/15 text-green-600 dark:text-green-400"
          }`}
        >
          {boleto.usado ? "Usado" : "Vigente"}
        </span>
      </div>
      <div className="rounded-xl border border-border bg-white p-2">
        <QRCodeCanvas
          ref={setQrRef}
          value={boleto.codigoQR}
          size={200}
          level="M"
          marginSize={2}
        />
      </div>
      <Button variant="outline" size="sm" onClick={handleDownload}>
        <Download className="h-4 w-4" />
        Descargar boleto
      </Button>
    </div>
  )
}

export default function MisBoletosPage() {
  const { user } = useAuth()
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [grupos, setGrupos] = React.useState<CompraGroup[]>([])

  React.useEffect(() => {
    const token = localStorage.getItem("filmstars-token") ?? ""
    obtenerMisBoletos(token)
      .then((data) => {
        const boletos = data.boletos ?? []
        const map = new Map<number, AdminBuscarBoletosItem[]>()
        for (const b of boletos) {
          const arr = map.get(b.idCompra) ?? []
          arr.push(b)
          map.set(b.idCompra, arr)
        }
        const gruposArr: CompraGroup[] = []
        for (const [idCompra, items] of map) {
          gruposArr.push({
            idCompra,
            fechaCompra: items[0].fechaCompra ?? "",
            boletos: items,
          })
        }
        gruposArr.sort(
          (a, b) =>
            new Date(b.fechaCompra).getTime() - new Date(a.fechaCompra).getTime(),
        )
        setGrupos(gruposArr)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-muted-foreground">
        Cargando boletos...
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  if (grupos.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Ticket className="h-6 w-6 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          No tienes boletos
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Aún no has realizado ninguna compra.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Mis Boletos</h1>
        <p className="text-sm text-muted-foreground">
          {user?.email} — {grupos.reduce((s, g) => s + g.boletos.length, 0)} boletos
        </p>
      </div>

      <div className="space-y-8">
        {grupos.map((grupo) => (
          <motion.div
            key={grupo.idCompra}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-3 flex items-baseline justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Compra #{grupo.idCompra}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {grupo.fechaCompra
                    ? new Date(grupo.fechaCompra).toLocaleDateString("es-GT", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Fecha no disponible"}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                {grupo.boletos.length} boleto{grupo.boletos.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {grupo.boletos.map((boleto, idx) => (
                <BoletoCard
                  key={boleto.id}
                  boleto={boleto}
                  index={idx}
                  total={grupo.boletos.length}
                />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
