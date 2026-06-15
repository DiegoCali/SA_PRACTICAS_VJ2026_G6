import * as React from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  User,
  LogOut,
  Settings,
  Clapperboard,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTheme } from "@/components/theme-provider"
import { useAuth } from "@/contexts/AuthContext"

export default function Navbar() {
  const [searchValue, setSearchValue] = React.useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [userMenuOpen, setUserMenuOpen] = React.useState(false)
  const { theme, setTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const toggleTheme = () => {
    if (theme === "dark") setTheme("light")
    else if (theme === "light") setTheme("dark")
    else {
      const isDark = document.documentElement.classList.contains("dark")
      setTheme(isDark ? "light" : "dark")
    }
  }

  const isDark =
    theme === "dark" ||
    (theme === "system" && document.documentElement.classList.contains("dark"))

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchValue.trim()) {
      navigate(`/peliculas?q=${encodeURIComponent(searchValue.trim())}`)
      setSearchValue("")
    }
  }

  function handleLogout() {
    logout()
    setUserMenuOpen(false)
    window.location.href = "/"
  }

  // Close user menu on outside click
  React.useEffect(() => {
    if (!userMenuOpen) return
    function close(e: MouseEvent) {
      const el = document.getElementById("user-menu-wrapper")
      if (el && !el.contains(e.target as Node)) setUserMenuOpen(false)
    }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [userMenuOpen])

  return (
    <nav className="fixed top-0 right-0 left-0 z-50 h-16 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        {/* LEFT — Logo + mobile menu */}
        <div className="flex items-center gap-3">
          <button
            className="p-1.5 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-foreground" />
            ) : (
              <Menu className="h-5 w-5 text-foreground" />
            )}
          </button>

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary">
              <Clapperboard className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="hidden text-xl font-bold text-foreground sm:inline">
              FilmStars
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="ml-4 hidden items-center md:flex">
            <Link
              to="/peliculas"
              className="rounded-lg px-5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Cartelera
            </Link>
            {user?.rol === "admin" && (
              <Link
                to="/admin"
                className="rounded-lg px-5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Panel Admin
              </Link>
            )}
          </div>
        </div>

        {/* CENTER — Search */}
        <form
          className="mx-auto hidden max-w-sm flex-1 sm:flex"
          onSubmit={handleSearch}
        >
          <div className="relative w-full">
            <Input
              type="text"
              placeholder="Buscar película..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="h-9 rounded-full pr-10 pl-4"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary transition-colors hover:bg-primary/80"
            >
              <Search className="h-3.5 w-3.5 text-primary-foreground" />
            </button>
          </div>
        </form>

        {/* RIGHT — Theme + Auth */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 transition-colors hover:bg-muted"
            aria-label="Cambiar tema"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-foreground" />
            ) : (
              <Moon className="h-4 w-4 text-foreground" />
            )}
          </button>

          {isAuthenticated && user ? (
            <div id="user-menu-wrapper" className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/80"
              >
                <User className="h-4 w-4" />
                <span className="hidden max-w-[100px] truncate sm:inline">
                  {user.name}
                </span>
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full right-0 mt-2 w-48 overflow-hidden rounded-xl border border-border bg-card shadow-lg"
                  >
                    <div className="border-b border-border px-4 py-3">
                      <p className="truncate text-sm font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    {user.rol === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-muted"
                      >
                        <Shield className="h-4 w-4" /> Panel Admin
                      </Link>
                    )}
                    <Link
                      to="/perfil"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-muted"
                    >
                      <Settings className="h-4 w-4" /> Mi Perfil
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive transition-colors hover:bg-muted"
                    >
                      <LogOut className="h-4 w-4" /> Cerrar Sesión
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">Iniciar Sesión</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/registro">Registrarse</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-border bg-card md:hidden"
          >
            <div className="space-y-2 p-4">
              {/* Mobile search */}
              <form onSubmit={handleSearch} className="relative sm:hidden">
                <Input
                  placeholder="Buscar película..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="h-9 rounded-full pr-10 pl-4"
                />
                <button
                  type="submit"
                  className="absolute top-1/2 right-1 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-primary"
                >
                  <Search className="h-3.5 w-3.5 text-primary-foreground" />
                </button>
              </form>

              {/* Nav links */}
              {[
                { label: "Cartelera", to: "/peliculas" },
                ...(user?.rol === "admin" ? [{ label: "Panel Admin", to: "/admin" }] : []),
              ].map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}

              {!isAuthenticated && (
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    asChild
                  >
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                      Iniciar Sesión
                    </Link>
                  </Button>
                  <Button size="sm" className="flex-1" asChild>
                    <Link
                      to="/registro"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Registrarse
                    </Link>
                  </Button>
                </div>
              )}

              {isAuthenticated && (
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    asChild
                  >
                    <Link to="/perfil" onClick={() => setMobileMenuOpen(false)}>
                      Mi Perfil
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-destructive"
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                  >
                    Cerrar Sesión
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
