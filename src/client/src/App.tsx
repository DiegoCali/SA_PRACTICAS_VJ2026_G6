import { Navigate, Outlet, useLocation } from "react-router-dom"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { useAuth } from "@/contexts/AuthContext"

export function App() {
  const { user } = useAuth()
  const location = useLocation()

  if (user?.rol === "admin" && !location.pathname.startsWith("/admin")) {
    return <Navigate to="/admin" replace />
  }

  if (location.pathname.startsWith("/admin")) {
    return <Outlet />
  }

  return (
    <div className="min-h-svh bg-background">
      <Navbar />
      <main className="pt-16">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default App
