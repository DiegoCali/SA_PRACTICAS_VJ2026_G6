import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"

import "./index.css"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { AuthProvider } from "@/contexts/AuthContext.tsx"
import { BookingProvider } from "@/contexts/BookingContext.tsx"
import { appRouter } from "@/router/app.router.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BookingProvider>
          <RouterProvider router={appRouter} />
        </BookingProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
)
