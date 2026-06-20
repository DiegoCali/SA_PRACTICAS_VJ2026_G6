import * as React from "react"
import { Html5Qrcode } from "html5-qrcode"
import {
  ImageUp,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Ticket,
  Armchair,
  Clapperboard,
  RotateCcw,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { validarBoletoAdmin, type ValidarBoletoResult } from "@/services/api"

const FILE_ELEMENT_ID = "qr-file-reader"

export default function AdminTicketValidationPage() {
  const [loading, setLoading] = React.useState(false)
  const [result, setResult] = React.useState<ValidarBoletoResult | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  async function validar(codigoQR: string) {
    setLoading(true)
    setResult(null)
    try {
      const token = localStorage.getItem("filmstars-token") ?? ""
      const data = await validarBoletoAdmin(codigoQR, token)
      setResult(data)
    } catch (err) {
      setResult({
        success: false,
        codigo: "ERROR",
        mensaje: "No se pudo conectar con el servidor",
        boleto: null,
      })
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleFile(file: File) {
    setLoading(true)
    setResult(null)
    try {
      const scanner = new Html5Qrcode(FILE_ELEMENT_ID)
      const decoded = await scanner.scanFileV2(file, false)
      await validar(decoded.decodedText)
    } catch (err) {
      setResult({
        success: false,
        codigo: "ERROR",
        mensaje: "No se pudo leer un código QR en la imagen",
        boleto: null,
      })
      console.error(err)
      setLoading(false)
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (file) handleFile(file)
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  function resetScan() {
    setResult(null)
  }

  return (
    <div className="space-y-6">
      <div id={FILE_ELEMENT_ID} className="hidden" />
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Validar Boletos
        </h1>
        <p className="text-sm text-muted-foreground">
          Sube la imagen del código QR del boleto para validarlo en taquilla.
        </p>
      </div>

      {!result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Escanear boleto</CardTitle>
            <CardDescription>
              Arrastra la imagen del QR o haz clic para seleccionarla.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleInputChange}
              disabled={loading}
            />
            <div
              role="button"
              tabIndex={0}
              onClick={() => !loading && fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (!loading && (e.key === "Enter" || e.key === " ")) {
                  fileInputRef.current?.click()
                }
              }}
              onDragOver={(e) => {
                e.preventDefault()
                if (!loading) setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed py-16 text-center transition-colors",
                loading
                  ? "cursor-not-allowed border-border bg-muted/30"
                  : "cursor-pointer border-border hover:border-primary/50 hover:bg-muted/30",
                isDragging && "border-primary bg-primary/5",
              )}
            >
              {loading ? (
                <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              ) : (
                <ImageUp className="h-10 w-10 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">
                  {loading
                    ? "Validando boleto..."
                    : "Arrastra la imagen del QR aquí"}
                </p>
                {!loading && (
                  <p className="text-xs text-muted-foreground">
                    o haz clic para elegir un archivo
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Usa la misma imagen QR que se descarga al finalizar la compra.
            </p>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card
          className={
            result.codigo === "OK"
              ? "border-emerald-500/40"
              : "border-destructive/40"
          }
        >
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              {result.codigo === "OK" && (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-500" />
              )}
              {result.codigo === "YA_USADO" && (
                <AlertTriangle className="h-6 w-6 shrink-0 text-amber-500" />
              )}
              {(result.codigo === "NO_ENCONTRADO" || result.codigo === "ERROR") && (
                <XCircle className="h-6 w-6 shrink-0 text-destructive" />
              )}
              <div>
                <p className="font-semibold text-foreground">
                  {result.codigo === "OK" && "Boleto validado exitosamente"}
                  {result.codigo === "YA_USADO" && "Boleto ya fue utilizado"}
                  {result.codigo === "NO_ENCONTRADO" && "Boleto no encontrado"}
                  {result.codigo === "ERROR" && "Error al validar"}
                </p>
                <p className="text-sm text-muted-foreground">{result.mensaje}</p>
              </div>
            </div>

            {result.boleto && (
              <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                <Badge variant="outline" className="gap-1">
                  <Ticket className="h-3 w-3" /> Boleto #{result.boleto.id}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Armchair className="h-3 w-3" /> Asiento {result.boleto.idAsiento}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Clapperboard className="h-3 w-3" /> Función {result.boleto.idFuncion}
                </Badge>
                <Badge variant="secondary">Compra #{result.boleto.idCompra}</Badge>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={resetScan}
            >
              <RotateCcw className="h-4 w-4" /> Escanear otro boleto
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
