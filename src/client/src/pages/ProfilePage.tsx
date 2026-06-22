import * as React from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Ticket } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()

  const [name, setName] = React.useState(user?.name ?? "")
  const [email, setEmail] = React.useState(user?.email ?? "")
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")

  const [infoMsg, setInfoMsg] = React.useState<{
    ok: boolean
    text: string
  } | null>(null)
  const [passMsg, setPassMsg] = React.useState<{
    ok: boolean
    text: string
  } | null>(null)
  const [loadingInfo, setLoadingInfo] = React.useState(false)
  const [loadingPass, setLoadingPass] = React.useState(false)

  async function handleInfoSubmit(e: React.FormEvent) {
    e.preventDefault()
    setInfoMsg(null)
    setLoadingInfo(true)
    const result = await updateProfile({ name: name.trim(), email })
    setLoadingInfo(false)
    setInfoMsg({
      ok: result.ok,
      text: result.ok
        ? "Datos actualizados correctamente."
        : (result.error ?? "Error al actualizar."),
    })
  }

  async function handlePassSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPassMsg(null)
    if (newPassword.length < 6) {
      setPassMsg({
        ok: false,
        text: "La nueva contraseña debe tener al menos 6 caracteres.",
      })
      return
    }
    if (newPassword !== confirmPassword) {
      setPassMsg({ ok: false, text: "Las contraseñas no coinciden." })
      return
    }
    setLoadingPass(true)
    const result = await updateProfile({
      password: newPassword,
      currentPassword,
    })
    setLoadingPass(false)
    if (result.ok) {
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setPassMsg({ ok: true, text: "Contraseña actualizada correctamente." })
    } else {
      setPassMsg({ ok: false, text: result.error ?? "Error al actualizar." })
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="mb-1 text-2xl font-bold text-foreground">Mi Perfil</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Gestiona tu información de cuenta
        </p>

        {/* Personal info */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-base font-semibold text-foreground">
            Información personal
          </h2>
          <form onSubmit={handleInfoSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Nombre completo
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Correo electrónico
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {infoMsg && (
              <p
                className={`rounded-lg px-3 py-2 text-sm ${
                  infoMsg.ok
                    ? "bg-green-500/10 text-green-700 dark:text-green-400"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {infoMsg.text}
              </p>
            )}
            <Button type="submit" disabled={loadingInfo}>
              {loadingInfo ? "Guardando..." : "Guardar cambios"}
            </Button>
          </form>
        </div>

        <Separator className="my-6" />

        {/* Change password */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-base font-semibold text-foreground">
            Cambiar contraseña
          </h2>
          <form onSubmit={handlePassSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Contraseña actual
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Nueva contraseña
              </label>
              <Input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Confirmar nueva contraseña
              </label>
              <Input
                type="password"
                placeholder="Repite la nueva contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
            {passMsg && (
              <p
                className={`rounded-lg px-3 py-2 text-sm ${
                  passMsg.ok
                    ? "bg-green-500/10 text-green-700 dark:text-green-400"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {passMsg.text}
              </p>
            )}
            <Button type="submit" variant="outline" disabled={loadingPass}>
              {loadingPass ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </form>
        </div>
        <Separator className="my-6" />

        {/* Mis boletos */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-2 text-base font-semibold text-foreground">
            Boletos comprados
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Revisa tus boletos anteriores y descárgalos nuevamente.
          </p>
          <Button variant="outline" asChild className="w-full">
            <Link to="/mis-boletos">
              <Ticket className="mr-2 h-4 w-4" />
              Ver mis boletos
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
