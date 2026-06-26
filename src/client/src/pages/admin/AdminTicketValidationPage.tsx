import * as React from "react"
import { Html5Qrcode } from "html5-qrcode"
import {
  Camera,
  ImageUp,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Ticket,
  Armchair,
  Clapperboard,
  RotateCcw,
  Search,
  ShieldCheck,
  CalendarRange,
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
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  buscarBoletosAdmin,
  forzarValidacionBoletoAdmin,
  validarBoletoAdmin,
  type AdminBuscarBoletosItem,
  type ValidarBoletoResult,
} from "@/services/api"

const FILE_ELEMENT_ID = "qr-file-reader"

function formatDateTime(value: string) {
  if (!value) return "--"
  const date = new Date(value)
  return date.toLocaleString("es-GT", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function ResultBanner({ result }: { result: ValidarBoletoResult }) {
  const isValid = result.codigo === "OK"
  const isUsed = result.codigo === "YA_USADO"

  return (
    <Card
      className={cn(
        "overflow-hidden",
        isValid && "border-emerald-500/50 bg-emerald-500/10",
        isUsed && "border-red-500/70 bg-red-500/10 shadow-[0_0_0_1px_rgba(239,68,68,0.25)]",
        !isValid && !isUsed && "border-destructive/40",
      )}
    >
      <CardContent className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          {isValid && (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <CheckCircle2 className="h-7 w-7" />
            </div>
          )}
          {isUsed && (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500 text-white">
              <AlertTriangle className="h-7 w-7" />
            </div>
          )}
          {(result.codigo === "NO_ENCONTRADO" || result.codigo === "ERROR") && (
            <XCircle className="h-8 w-8 shrink-0 text-destructive" />
          )}
          <div className="min-w-0">
            <p className={cn("font-semibold text-foreground", (isValid || isUsed) && "text-xl")}>
              {isValid && "Acceso autorizado"}
              {isUsed && "Ingreso no autorizado"}
              {result.codigo === "NO_ENCONTRADO" && "Boleto no encontrado"}
              {result.codigo === "ERROR" && "Error al validar"}
            </p>
            <p
              className={cn(
                "text-sm",
                isValid && "text-emerald-800 dark:text-emerald-100/90",
                isUsed && "font-medium text-red-800 dark:text-red-100",
                !isValid && !isUsed && "text-muted-foreground",
              )}
            >
              {isValid && "El boleto quedó validado y el asiento ya está marcado como usado."}
              {isUsed && "Este boleto ya fue validado antes. No debe permitir el ingreso con este QR."}
              {!isValid && !isUsed && result.mensaje}
            </p>
          </div>
        </div>

        {isUsed && (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/15 px-4 py-3">
            <p className="text-sm font-bold uppercase tracking-wide text-red-800 dark:text-red-100">
              No permitir ingreso
            </p>
            <p className="text-sm text-red-700 dark:text-red-200">
              Solicita al cliente verificar su compra o presenta el caso a administración.
            </p>
          </div>
        )}

        {result.boleto && (
          <div
            className={cn(
              "flex flex-wrap gap-2 border-t pt-4",
              isValid && "border-emerald-500/30",
              isUsed && "border-red-500/30",
              !isValid && !isUsed && "border-border",
            )}
          >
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
      </CardContent>
    </Card>
  )
}

export default function AdminTicketValidationPage() {
  const [scanLoading, setScanLoading] = React.useState(false)
  const [searchLoading, setSearchLoading] = React.useState(false)
  const [forceLoadingId, setForceLoadingId] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<ValidarBoletoResult | null>(null)
  const [searchError, setSearchError] = React.useState("")
  const [searchResults, setSearchResults] = React.useState<AdminBuscarBoletosItem[]>([])
  const [isDragging, setIsDragging] = React.useState(false)
  const [filters, setFilters] = React.useState({
    boletoId: "",
  })

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [isCameraActive, setIsCameraActive] = React.useState(false)
  const [cameraError, setCameraError] = React.useState("")
  const [scannerReady, setScannerReady] = React.useState(false)
  const html5QrCodeRef = React.useRef<Html5Qrcode | null>(null)
  const showContingencyResults = searchLoading || Boolean(searchError) || searchResults.length > 0

  async function validar(codigoQR: string) {
    setScanLoading(true)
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
      setScanLoading(false)
    }
  }

  async function handleFile(file: File) {
    setScanLoading(true)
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
      setScanLoading(false)
    }
  }

  async function startCamera() {
    setCameraError("")
    try {
      const tempStream = await navigator.mediaDevices.getUserMedia({ video: true })
      tempStream.getTracks().forEach(track => track.stop())

      setScannerReady(true)
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al iniciar la cámara"
      setCameraError(msg)
      console.error("[startCamera/permission]", err)
    }
  }

  React.useEffect(() => {
    if (!scannerReady) return

    let cancelled = false
    setIsCameraActive(true)

    const scanner = new Html5Qrcode("qr-camera-reader")
    html5QrCodeRef.current = scanner

    async function init() {
      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            validar(decodedText)
            stopCamera()
          },
          () => { /* ignore */ },
        )
      } catch {
        if (cancelled) return
        try {
          await scanner.start(
            { facingMode: "user" },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            (decodedText) => {
              validar(decodedText)
              stopCamera()
            },
            () => { /* ignore */ },
          )
        } catch (err) {
          if (!cancelled) {
            const msg = err instanceof Error ? err.message : "Error al iniciar la cámara"
            setIsCameraActive(false)
            setCameraError(msg)
            console.error("[startCamera/init]", err)
          }
        }
      }
    }

    init()

    return () => { cancelled = true }
  }, [scannerReady])

  function stopCamera() {
    const scanner = html5QrCodeRef.current
    if (scanner) {
      try { scanner.stop() } catch { /* ignore */ }
      try { scanner.clear() } catch { /* ignore */ }
    }
    html5QrCodeRef.current = null
    setIsCameraActive(false)
    setCameraError("")
    setScannerReady(false)
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setSearchLoading(true)
    setSearchError("")
    setResult(null)
    setSearchResults([])
    try {
      const token = localStorage.getItem("filmstars-token") ?? ""
      const data = await buscarBoletosAdmin(
        {
          boletoId: filters.boletoId.trim() || undefined,
        },
        token,
      )
      setSearchResults(data.boletos ?? [])
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : "Error al buscar boletos")
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  async function handleManualValidation(boleto: AdminBuscarBoletosItem) {
    setForceLoadingId(boleto.id)
    setResult(null)
    try {
      const token = localStorage.getItem("filmstars-token") ?? ""
      const data = await forzarValidacionBoletoAdmin(boleto.id, token)
      setResult(data)
      if (data.codigo === "OK") {
        setSearchResults((prev) =>
          prev.map((item) =>
            item.id === boleto.id
              ? {
                  ...item,
                  usado: true,
                  fechaUso: data.boleto?.fechaUso ?? new Date().toISOString(),
                }
              : item,
          ),
        )
      }
    } catch (err) {
      setResult({
        success: false,
        codigo: "ERROR",
        mensaje: err instanceof Error ? err.message : "Error al forzar la validación",
        boleto: null,
      })
    } finally {
      setForceLoadingId(null)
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

  React.useEffect(() => {
    const scanner = html5QrCodeRef.current
    return () => {
      if (scanner) {
        try { scanner.stop() } catch { /* ignore */ }
        try { scanner.clear() } catch { /* ignore */ }
      }
    }
  }, [])

  return (
    <div className="space-y-6">
      <div id={FILE_ELEMENT_ID} className="hidden" />
      <div>
        <h1 className="text-2xl font-bold text-foreground">Validar Boletos</h1>
        <p className="text-sm text-muted-foreground">
          Escanea el QR del boleto o usa la búsqueda de contingencia para validar manualmente en taquilla.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Validación automática</CardTitle>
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
              disabled={scanLoading}
            />
            <div
              role="button"
              tabIndex={0}
              onClick={() => !scanLoading && fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (!scanLoading && (e.key === "Enter" || e.key === " ")) {
                  fileInputRef.current?.click()
                }
              }}
              onDragOver={(e) => {
                e.preventDefault()
                if (!scanLoading) setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed py-16 text-center transition-colors",
                scanLoading
                  ? "cursor-not-allowed border-border bg-muted/30"
                  : "cursor-pointer border-border hover:border-primary/50 hover:bg-muted/30",
                isDragging && "border-primary bg-primary/5",
              )}
            >
              {scanLoading ? (
                <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              ) : (
                <ImageUp className="h-10 w-10 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">
                  {scanLoading ? "Validando boleto..." : "Arrastra la imagen del QR aquí"}
                </p>
                {!scanLoading && (
                  <p className="text-xs text-muted-foreground">o haz clic para elegir un archivo</p>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Usa la imagen descargada al finalizar la compra del cliente.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contingencia manual</CardTitle>
            <CardDescription>
              Busca el boleto por ID cuando el lector QR falle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-3" onSubmit={handleSearch}>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">ID del boleto</label>
                <Input
                  type="text"
                  placeholder="Ej. 6f53bf14-41d1-4592-b219-0f5ef1df7f5a"
                  value={filters.boletoId}
                  onChange={(e) => setFilters((prev) => ({ ...prev, boletoId: e.target.value }))}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="gap-2" disabled={searchLoading}>
                  {searchLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  Buscar boleto
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFilters({ boletoId: "" })
                    setSearchResults([])
                    setSearchError("")
                    setResult(null)
                  }}
                >
                  Limpiar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Escáner con cámara</CardTitle>
          <CardDescription>
            Usa la cámara para escanear el código QR desde el celular del cliente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isCameraActive ? (
            <div className="flex flex-col items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={startCamera}
                disabled={scanLoading}
              >
                <Camera className="h-4 w-4" />
                Iniciar cámara
              </Button>
            </div>
          ) : null }
          <div
            id="qr-camera-reader"
            className="overflow-hidden rounded-2xl border border-border"
            style={{ maxWidth: 400, display: isCameraActive ? 'block' : 'none' }}
          />
          {isCameraActive && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Apunta la cámara al código QR del boleto
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={stopCamera}
                >
                  Detener cámara
                </Button>
              </div>
            </div>
          )}
          {cameraError && (
            <p className="text-sm text-destructive">{cameraError}</p>
          )}
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-3">
          <ResultBanner result={result} />
          <Button type="button" variant="outline" className="self-start" onClick={() => setResult(null)}>
            <RotateCcw className="h-4 w-4" /> Limpiar resultado
          </Button>
        </div>
      )}

      {showContingencyResults && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resultado de búsqueda</CardTitle>
            <CardDescription>
              Revisa los datos antes de validar el boleto.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {searchLoading && (
              <div className="flex items-center gap-2 rounded-2xl border border-border p-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Buscando boletos...
              </div>
            )}

            {searchError && <p className="text-sm text-destructive">{searchError}</p>}

            {!searchLoading && !searchError && searchResults.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                No se encontraron boletos con esos filtros.
              </div>
            )}

            {searchResults.map((boleto) => (
              <div key={boleto.id} className="rounded-2xl border border-border p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">Boleto #{boleto.id}</Badge>
                      <Badge variant="outline">Compra #{boleto.idCompra}</Badge>
                      <Badge variant={boleto.usado ? "secondary" : "default"}>
                        {boleto.usado ? "YA USADO" : "DISPONIBLE"}
                      </Badge>
                    </div>

                    <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2 xl:grid-cols-3">
                      <p className="flex items-center gap-2"><Clapperboard className="h-4 w-4" /> {boleto.peliculaTitulo}</p>
                      <p className="flex items-center gap-2"><Armchair className="h-4 w-4" /> {boleto.asientoCodigo || `Asiento ${boleto.idAsiento}`}</p>
                      <p className="flex items-center gap-2"><CalendarRange className="h-4 w-4" /> Compra: {formatDateTime(boleto.fechaCompra)}</p>
                    </div>

                    <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2 xl:grid-cols-3">
                      <p>Función #{boleto.idFuncion}</p>
                      <p>Sala #{boleto.idSala}</p>
                      <p>Horario: {formatDateTime(boleto.horarioFuncion)}</p>
                    </div>

                    {boleto.usado && (
                      <p className="text-sm text-amber-600 dark:text-amber-400">
                        Ya validado el {formatDateTime(boleto.fechaUso)}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    className="gap-2 lg:self-center"
                    disabled={boleto.usado || forceLoadingId === boleto.id}
                    onClick={() => handleManualValidation(boleto)}
                  >
                    {forceLoadingId === boleto.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}
                    {boleto.usado ? "Ya validado" : "Validar boleto"}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
