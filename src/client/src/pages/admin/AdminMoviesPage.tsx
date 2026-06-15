import * as React from "react"
import {
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  FileSpreadsheet,
  FileText,
  Loader2,
  Upload,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getAllPeliculasAdmin, importPeliculasAdmin } from "@/services/api"

interface AdminMovie {
  id: number
  titulo: string
  categoria: string
  genero?: string
  duracion?: number
  fecha_estreno?: string
  activa: boolean
}

type CsvMovieRow = Record<string, unknown>

const EXPECTED_HEADERS = [
  "titulo",
  "sinopsis",
  "categoria",
  "genero",
  "duracion",
  "poster_url",
  "fecha_estreno",
  "activa",
]

const HEADER_ALIASES: Record<string, string> = {
  titulo: "titulo",
  title: "titulo",
  sinopsis: "sinopsis",
  synopsis: "sinopsis",
  categoria: "categoria",
  category: "categoria",
  genero: "genero",
  genre: "genero",
  duracion: "duracion",
  duration: "duracion",
  poster_url: "poster_url",
  posterurl: "poster_url",
  fecha_estreno: "fecha_estreno",
  fechaestreno: "fecha_estreno",
  release_date: "fecha_estreno",
  activa: "activa",
  active: "activa",
}

function splitCsvLine(line: string) {
  const values: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    const next = line[i + 1]

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim())
      current = ""
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function normalizeHeader(header: string) {
  return HEADER_ALIASES[header.trim().toLowerCase()] ?? ""
}

function parseBoolean(value: string) {
  const normalized = value.trim().toLowerCase()
  if (!normalized) return true
  if (["true", "1", "si", "sí", "yes"].includes(normalized)) return true
  if (["false", "0", "no"].includes(normalized)) return false
  return true
}

function parseCsvContent(content: string): CsvMovieRow[] {
  const lines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    throw new Error("El CSV debe incluir encabezados y al menos una fila de datos")
  }

  const rawHeaders = splitCsvLine(lines[0])
  const headers = rawHeaders.map(normalizeHeader)

  if (!headers.includes("titulo") || !headers.includes("categoria")) {
    throw new Error("El CSV debe incluir al menos las columnas titulo y categoria")
  }

  return lines.slice(1).map((line, index) => {
    const values = splitCsvLine(line)
    const row: CsvMovieRow = {}

    headers.forEach((header, headerIndex) => {
      if (!header) return
      const value = values[headerIndex] ?? ""
      if (header === "duracion") {
        row[header] = value ? Number(value) : 0
        return
      }
      if (header === "activa") {
        row[header] = parseBoolean(value)
        return
      }
      row[header] = value
    })

    if (!String(row.titulo ?? "").trim()) {
      throw new Error(`La fila ${index + 2} no incluye un titulo valido`)
    }

    if (!String(row.categoria ?? "").trim()) {
      throw new Error(`La fila ${index + 2} no incluye una categoria valida`)
    }

    if (!Number.isFinite(Number(row.duracion ?? 0))) {
      throw new Error(`La fila ${index + 2} incluye una duracion invalida`)
    }

    return row
  })
}

function readFileAsText(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ""))
    reader.onerror = () => reject(new Error("No se pudo leer el archivo CSV"))
    reader.readAsText(file)
  })
}

const STEP_ICONS = [Upload, FileText, CheckCircle2]
const STEP_LABELS = ["Seleccionar CSV", "Revisar datos", "Importar"]

export default function AdminMoviesPage() {
  const [movies, setMovies] = React.useState<AdminMovie[]>([])
  const [previewRows, setPreviewRows] = React.useState<CsvMovieRow[]>([])
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [importing, setImporting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [inputKey, setInputKey] = React.useState(0)
  const [dragOver, setDragOver] = React.useState(false)

  const loadMovies = React.useCallback(async () => {
    const token = localStorage.getItem("filmstars-token") ?? ""
    const result = await getAllPeliculasAdmin(token)
    setMovies(Array.isArray(result.peliculas) ? result.peliculas : [])
  }, [])

  React.useEffect(() => {
    async function run() {
      try {
        await loadMovies()
      } catch {
        setError("Error al cargar películas")
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [loadMovies])

  function resetUpload() {
    setSelectedFile(null)
    setPreviewRows([])
    setError("")
    setSuccess("")
    setInputKey((c) => c + 1)
    setDragOver(false)
  }

  async function processFile(file: File) {
    setError("")
    setSuccess("")
    setSelectedFile(file)
    setPreviewRows([])

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Solo se aceptan archivos .csv")
      setSelectedFile(null)
      return
    }

    try {
      const content = await readFileAsText(file)
      setPreviewRows(parseCsvContent(content))
    } catch (err: any) {
      setError(err.message ?? "No se pudo procesar el archivo")
      setSelectedFile(null)
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) return
    processFile(file)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0] ?? null
    if (!file) return
    processFile(file)
  }

  async function handleImport() {
    if (!selectedFile || previewRows.length === 0) {
      setError("Selecciona un archivo CSV válido antes de importar")
      return
    }

    try {
      setImporting(true)
      setError("")
      setSuccess("")
      const token = localStorage.getItem("filmstars-token") ?? ""
      const result = await importPeliculasAdmin(previewRows, token)
      await loadMovies()
      resetUpload()
      setSuccess(`Se importaron ${result.created_count ?? previewRows.length} películas correctamente`)
    } catch (err: any) {
      setError(err.message ?? "Error al importar películas")
    } finally {
      setImporting(false)
    }
  }

  const currentStep = selectedFile && previewRows.length > 0 ? 2 : selectedFile ? 1 : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Películas</h1>
        <p className="text-sm text-muted-foreground">
          Importa películas masivamente desde un archivo CSV para poblar el catálogo.
        </p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {STEP_ICONS.map((Icon, idx) => (
          <React.Fragment key={STEP_LABELS[idx]}>
            {idx > 0 && (
              <ArrowRight
                className={`h-4 w-4 shrink-0 ${currentStep >= idx ? "text-primary" : "text-muted-foreground/40"}`}
              />
            )}
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                currentStep >= idx
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {STEP_LABELS[idx]}
            </div>
          </React.Fragment>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Upload Card */}
        <Card className="border-primary/20">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
              <Upload className="h-5 w-5 text-primary" />
            </div>
            <CardTitle>Importar Películas</CardTitle>
            <CardDescription>
              Arrastra un archivo CSV o haz clic para seleccionarlo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Drop zone */}
            <label
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-muted-foreground/50"
              } ${selectedFile ? "border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/10" : ""}`}
            >
              {selectedFile ? (
                <>
                  <FileSpreadsheet className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024).toFixed(1)} KB · {previewRows.length} registros detectados
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      resetUpload()
                    }}
                    className="text-xs text-muted-foreground underline hover:text-foreground"
                  >
                    Cambiar archivo
                  </button>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Soltar archivo CSV aquí
                    </p>
                    <p className="text-xs text-muted-foreground">o haz clic para buscarlo</p>
                  </div>
                </>
              )}
              <Input
                key={inputKey}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {/* Example template - collapsible */}
            <details className="rounded-2xl border border-border bg-muted/30 px-4 py-3 text-sm">
              <summary className="cursor-pointer font-medium text-foreground">
                Ver formato esperado del CSV
              </summary>
              <div className="mt-3 space-y-2">
                <p className="text-xs text-muted-foreground">
                  El archivo debe incluir una fila de encabezados seguida de los datos.
                  También acepta nombres en inglés (title, synopsis, category, etc).
                </p>
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-muted px-3 py-2 text-xs leading-relaxed">
                  {EXPECTED_HEADERS.join(",")}
                  {"\n"}
                  Avatar 3,"Aventura épica en Pandora",ESTRENO,"Ciencia ficción",192,https://ejemplo.com/poster.jpg,2026-12-18,true
                </pre>
                <p className="text-xs text-muted-foreground">
                  Campos obligatorios: <strong>titulo</strong> y <strong>categoria</strong>.
                  El resto son opcionales.
                </p>
              </div>
            </details>

            {/* Preview */}
            {previewRows.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Vista previa de la importación
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {previewRows.length} registro{previewRows.length !== 1 ? "s" : ""} listo{previewRows.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <FileSpreadsheet className="h-3 w-3" /> Confirmar datos
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  {previewRows.slice(0, 5).map((row, index) => (
                    <div
                      key={`${String(row.titulo)}-${index}`}
                      className="rounded-lg bg-muted/50 px-3 py-2 text-sm"
                    >
                      <p className="truncate font-medium text-foreground">{String(row.titulo)}</p>
                      <p className="text-xs text-muted-foreground">
                        {String(row.categoria)} · {Number(row.duracion ?? 0)} min
                        {row.fecha_estreno ? ` · Estreno: ${String(row.fecha_estreno)}` : ""}
                      </p>
                    </div>
                  ))}
                  {previewRows.length > 5 && (
                    <p className="text-center text-xs text-muted-foreground">
                      ... y {previewRows.length - 5} registros más
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Messages */}
            {error && (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {success}
              </div>
            )}

            <Button
              onClick={handleImport}
              disabled={importing || previewRows.length === 0}
              className="w-full"
              size="lg"
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Importando...
                </>
              ) : (
                <>
                  Importar {previewRows.length > 0 ? `${previewRows.length} películas` : "películas"}
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Catalog Card */}
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              <Clapperboard className="h-5 w-5 text-foreground" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Catálogo Actual</CardTitle>
                <CardDescription>
                  {loading ? "Cargando..." : `${movies.length} película${movies.length !== 1 ? "s" : ""} registrada${movies.length !== 1 ? "s" : ""}`}
                </CardDescription>
              </div>
              {!loading && movies.length > 0 && (
                <Button size="sm" variant="outline" onClick={loadMovies}>
                  Refrescar
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : movies.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-4 py-12 text-center">
                <Clapperboard className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No hay películas registradas todavía.
                </p>
                <p className="text-xs text-muted-foreground">
                  Usa el formulario de importación para agregar películas.
                </p>
              </div>
            ) : (
              <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">
                {movies.map((movie) => (
                  <div
                    key={movie.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-muted/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{movie.titulo}</p>
                      <p className="text-xs text-muted-foreground">
                        {movie.genero || "Sin género"} · {movie.duracion ?? 0} min
                        {movie.fecha_estreno ? ` · ${movie.fecha_estreno}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="secondary" className="text-[10px]">{movie.categoria}</Badge>
                      <Badge
                        variant={movie.activa ? "default" : "outline"}
                        className="text-[10px]"
                      >
                        {movie.activa ? "Activa" : "Inactiva"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
