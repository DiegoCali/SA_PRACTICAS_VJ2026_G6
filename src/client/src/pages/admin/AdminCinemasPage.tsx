import * as React from "react"
import {
  Building2,
  Plus,
  MapPin,
  Armchair,
  Trash2,
  Eye,
  Pencil,
  ChevronDown,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import SeatMapPreview from "@/components/admin/SeatMapPreview"
import { CITIES, CINEMAS } from "@/data/cinemas"
import { ROOMS } from "@/data/rooms"
import type { Cinema, Room } from "@/types/cinema"

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

function totalSeats(room: Room): number {
  return room.rows.reduce((sum, r) => sum + (room.seatsPerRow[r] ?? 0), 0)
}

export default function AdminCinemasPage() {
  const [cinemas, setCinemas] = React.useState<Cinema[]>(CINEMAS)
  const [rooms, setRooms] = React.useState<Room[]>(ROOMS)
  const [selectedCinemaId, setSelectedCinemaId] = React.useState<number>(
    CINEMAS[0]?.id ?? 0
  )
  const [previewRoom, setPreviewRoom] = React.useState<Room | null>(null)

  // Cinema form (create + edit)
  const [showCinemaForm, setShowCinemaForm] = React.useState(false)
  const [editingCinemaId, setEditingCinemaId] = React.useState<number | null>(
    null
  )
  const [cinemaForm, setCinemaForm] = React.useState({
    name: "",
    cityId: CITIES[0]?.id ?? 1,
    address: "",
  })

  // Room form (create + edit)
  const [showRoomForm, setShowRoomForm] = React.useState(false)
  const [editingRoomId, setEditingRoomId] = React.useState<number | null>(null)
  const [roomForm, setRoomForm] = React.useState({
    name: "",
    rowCount: 8,
    seatsPerRow: 12,
  })

  const selectedCinema = cinemas.find((c) => c.id === selectedCinemaId)
  const cinemaRooms = rooms.filter((r) => r.cinemaId === selectedCinemaId)

  function cityName(cityId: number) {
    return CITIES.find((c) => c.id === cityId)?.name ?? "—"
  }

  function openNewCinema() {
    setEditingCinemaId(null)
    setCinemaForm({ name: "", cityId: CITIES[0]?.id ?? 1, address: "" })
    setShowCinemaForm(true)
  }

  function openEditCinema(cinema: Cinema) {
    setEditingCinemaId(cinema.id)
    setCinemaForm({
      name: cinema.name,
      cityId: cinema.cityId,
      address: cinema.address,
    })
    setShowCinemaForm(true)
  }

  function handleSubmitCinema(e: React.FormEvent) {
    e.preventDefault()
    if (!cinemaForm.name.trim()) return
    if (editingCinemaId !== null) {
      setCinemas((prev) =>
        prev.map((c) =>
          c.id === editingCinemaId
            ? {
                ...c,
                name: cinemaForm.name.trim(),
                cityId: Number(cinemaForm.cityId),
                address: cinemaForm.address.trim(),
              }
            : c
        )
      )
    } else {
      const id = Math.max(0, ...cinemas.map((c) => c.id)) + 1
      setCinemas((prev) => [
        ...prev,
        {
          id,
          name: cinemaForm.name.trim(),
          cityId: Number(cinemaForm.cityId),
          address: cinemaForm.address.trim(),
        },
      ])
      setSelectedCinemaId(id)
    }
    setShowCinemaForm(false)
    setEditingCinemaId(null)
  }

  function handleDeleteCinema(id: number) {
    setCinemas((prev) => prev.filter((c) => c.id !== id))
    setRooms((prev) => prev.filter((r) => r.cinemaId !== id))
    if (selectedCinemaId === id) {
      const next = cinemas.find((c) => c.id !== id)
      setSelectedCinemaId(next?.id ?? 0)
    }
  }

  function openNewRoom() {
    setEditingRoomId(null)
    setRoomForm({ name: "", rowCount: 8, seatsPerRow: 12 })
    setShowRoomForm(true)
  }

  function openEditRoom(room: Room) {
    setEditingRoomId(room.id)
    setRoomForm({
      name: room.name,
      rowCount: room.rows.length,
      seatsPerRow: room.seatsPerRow[room.rows[0]] ?? 12,
    })
    setShowRoomForm(true)
  }

  function handleSubmitRoom(e: React.FormEvent) {
    e.preventDefault()
    if (!roomForm.name.trim() || !selectedCinema) return
    const rowCount = Math.min(Math.max(1, roomForm.rowCount), 26)
    const perRow = Math.min(Math.max(1, roomForm.seatsPerRow), 30)
    const rows = ALPHABET.slice(0, rowCount)
    const seatsPerRow: Record<string, number> = {}
    rows.forEach((r) => (seatsPerRow[r] = perRow))

    if (editingRoomId !== null) {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === editingRoomId
            ? { ...r, name: roomForm.name.trim(), rows, seatsPerRow }
            : r
        )
      )
    } else {
      const id = Math.max(0, ...rooms.map((r) => r.id)) + 1
      setRooms((prev) => [
        ...prev,
        {
          id,
          cinemaId: selectedCinema.id,
          name: roomForm.name.trim(),
          rows,
          seatsPerRow,
          accessibleSeats: [],
        },
      ])
    }
    setRoomForm({ name: "", rowCount: 8, seatsPerRow: 12 })
    setShowRoomForm(false)
    setEditingRoomId(null)
  }

  function handleDeleteRoom(id: number) {
    setRooms((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Gestión de Cines y Salas
          </h1>
          <p className="text-sm text-muted-foreground">
            Configura sedes físicas, salas y su mapa base de asientos.
          </p>
        </div>
        <Button onClick={openNewCinema}>
          <Plus className="h-4 w-4" /> Nuevo cine
        </Button>
      </div>

      {/* Cinema form (create + edit) */}
      {showCinemaForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {editingCinemaId !== null ? "Editar cine" : "Agregar nuevo cine"}
            </CardTitle>
            <CardDescription>
              {editingCinemaId !== null
                ? "Actualiza la información de la sede."
                : "Registra una nueva sede física."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmitCinema}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Nombre del cine
                </label>
                <Input
                  value={cinemaForm.name}
                  onChange={(e) =>
                    setCinemaForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="FilmStars Plaza..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Ciudad
                </label>
                <div className="relative">
                  <select
                    value={cinemaForm.cityId}
                    onChange={(e) =>
                      setCinemaForm((p) => ({
                        ...p,
                        cityId: Number(e.target.value),
                      }))
                    }
                    className="h-9 w-full appearance-none rounded-2xl border border-transparent bg-input/50 pr-9 pl-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 [&>option]:bg-popover [&>option]:text-popover-foreground"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Dirección
                </label>
                <Input
                  value={cinemaForm.address}
                  onChange={(e) =>
                    setCinemaForm((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="Centro Comercial..., Zona..."
                />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit">
                  {editingCinemaId !== null
                    ? "Guardar cambios"
                    : "Guardar cine"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowCinemaForm(false)
                    setEditingCinemaId(null)
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr]">
        {/* Cinemas list */}
        <div className="space-y-2">
          <p className="px-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Sedes ({cinemas.length})
          </p>
          {cinemas.map((cinema) => {
            const isActive = cinema.id === selectedCinemaId
            const roomCount = rooms.filter(
              (r) => r.cinemaId === cinema.id
            ).length
            return (
              <button
                key={cinema.id}
                onClick={() => setSelectedCinemaId(cinema.id)}
                className={`group flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  isActive
                    ? "border-primary bg-muted"
                    : "border-border bg-card hover:bg-muted/60"
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <Building2 className="h-4 w-4 text-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {cinema.name}
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {cityName(cinema.cityId)}
                  </p>
                  <Badge variant="secondary" className="mt-1.5 gap-1">
                    <Armchair className="h-3 w-3" /> {roomCount} salas
                  </Badge>
                </div>
              </button>
            )
          })}
        </div>

        {/* Selected cinema detail */}
        <div className="space-y-4">
          {selectedCinema ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-lg">
                        {selectedCinema.name}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {cityName(selectedCinema.cityId)} ·{" "}
                        {selectedCinema.address || "Sin dirección"}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        onClick={() => openEditCinema(selectedCinema)}
                        aria-label="Editar cine"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon-sm"
                        onClick={() => handleDeleteCinema(selectedCinema.id)}
                        aria-label="Eliminar cine"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Salas ({cinemaRooms.length})
                </h2>
                <Button size="sm" variant="outline" onClick={openNewRoom}>
                  <Plus className="h-4 w-4" /> Agregar sala
                </Button>
              </div>

              {/* Room form (create + edit) */}
              {showRoomForm && (
                <Card size="sm">
                  <CardContent>
                    <p className="mb-3 text-sm font-semibold text-foreground">
                      {editingRoomId !== null ? "Editar sala" : "Nueva sala"}
                    </p>
                    <form
                      onSubmit={handleSubmitRoom}
                      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                    >
                      <div className="space-y-1.5 sm:col-span-3">
                        <label className="text-xs font-medium text-muted-foreground">
                          Nombre de la sala
                        </label>
                        <Input
                          value={roomForm.name}
                          onChange={(e) =>
                            setRoomForm((p) => ({ ...p, name: e.target.value }))
                          }
                          placeholder="Sala 1, Sala IMAX..."
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                          Filas (máx. 26)
                        </label>
                        <Input
                          type="number"
                          min={1}
                          max={26}
                          value={roomForm.rowCount}
                          onChange={(e) =>
                            setRoomForm((p) => ({
                              ...p,
                              rowCount: Number(e.target.value),
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                          Asientos por fila
                        </label>
                        <Input
                          type="number"
                          min={1}
                          max={30}
                          value={roomForm.seatsPerRow}
                          onChange={(e) =>
                            setRoomForm((p) => ({
                              ...p,
                              seatsPerRow: Number(e.target.value),
                            }))
                          }
                        />
                      </div>
                      <div className="flex items-end">
                        <Badge variant="outline" className="h-9 px-3">
                          {Math.min(Math.max(1, roomForm.rowCount), 26) *
                            Math.min(
                              Math.max(1, roomForm.seatsPerRow),
                              30
                            )}{" "}
                          asientos
                        </Badge>
                      </div>
                      <div className="flex gap-2 sm:col-span-3">
                        <Button type="submit" size="sm">
                          {editingRoomId !== null
                            ? "Guardar cambios"
                            : "Crear sala"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setShowRoomForm(false)
                            setEditingRoomId(null)
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {cinemaRooms.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
                  Este cine aún no tiene salas configuradas.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {cinemaRooms.map((room) => (
                    <Card key={room.id} size="sm">
                      <CardContent className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-foreground">
                              {room.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {room.rows.length} filas · {totalSeats(room)}{" "}
                              asientos
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => openEditRoom(room)}
                              aria-label="Editar sala"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDeleteRoom(room.id)}
                              aria-label="Eliminar sala"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>

                        {/* Mini preview */}
                        <div className="rounded-2xl bg-muted/50 p-3">
                          <SeatMapPreview
                            rows={room.rows}
                            seatsPerRow={room.seatsPerRow}
                            compact
                          />
                        </div>

                        <div className="flex items-center justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewRoom(room)}
                          >
                            <Eye className="h-4 w-4" /> Ver mapa
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
              Selecciona o crea un cine para administrar sus salas.
            </div>
          )}
        </div>
      </div>

      {/* Seat map preview dialog (centered) */}
      <Dialog
        open={previewRoom !== null}
        onOpenChange={(open) => !open && setPreviewRoom(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mapa base de asientos</DialogTitle>
            <DialogDescription>
              {previewRoom?.name} · {selectedCinema?.name}
            </DialogDescription>
          </DialogHeader>
          {previewRoom && (
            <div>
              <Separator className="mb-6" />
              <SeatMapPreview
                rows={previewRoom.rows}
                seatsPerRow={previewRoom.seatsPerRow}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
