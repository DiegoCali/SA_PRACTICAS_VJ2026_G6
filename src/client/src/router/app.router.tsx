import { createBrowserRouter } from "react-router-dom"
import App from "@/App"
import PrivateRoute from "@/router/PrivateRoute"
import AdminRoute from "@/router/AdminRoute"
import HomePage from "@/pages/HomePage"
import MoviesPage from "@/pages/MoviesPage"
import MovieDetailPage from "@/pages/MovieDetailPage"
import SeatSelectionPage from "@/pages/SeatSelectionPage"
import CheckoutPage from "@/pages/CheckoutPage"
import ConfirmationPage from "@/pages/ConfirmationPage"
import MisBoletosPage from "@/pages/MisBoletosPage"
import LoginPage from "@/pages/LoginPage"
import RegisterPage from "@/pages/RegisterPage"
import ProfilePage from "@/pages/ProfilePage"
import AccessDeniedPage from "@/pages/AccessDeniedPage"
import ErrorPage from "@/pages/ErrorPage"
import AdminLayout from "@/components/admin/AdminLayout"
import AdminOverviewPage from "@/pages/admin/AdminOverviewPage"
import AdminCinemasPage from "@/pages/admin/AdminCinemasPage"
import AdminMoviesPage from "@/pages/admin/AdminMoviesPage"
import AdminShowtimesPage from "@/pages/admin/AdminShowtimesPage"
import AdminTicketValidationPage from "@/pages/admin/AdminTicketValidationPage"

export const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "peliculas", element: <MoviesPage /> },
      { path: "pelicula/:id", element: <MovieDetailPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "registro", element: <RegisterPage /> },
      { path: "acceso-denegado", element: <AccessDeniedPage /> },
      {
        element: <PrivateRoute />,
        children: [
          { path: "seleccion/:showtimeId", element: <SeatSelectionPage /> },
          { path: "checkout", element: <CheckoutPage /> },
          { path: "confirmacion", element: <ConfirmationPage /> },
          { path: "perfil", element: <ProfilePage /> },
          { path: "mis-boletos", element: <MisBoletosPage /> },
        ],
      },
      {
        path: "admin",
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <AdminOverviewPage /> },
              { path: "cines", element: <AdminCinemasPage /> },
              { path: "peliculas", element: <AdminMoviesPage /> },
              { path: "funciones", element: <AdminShowtimesPage /> },
              { path: "validar-boleto", element: <AdminTicketValidationPage /> },
            ],
          },
        ],
      },
    ],
  },
])
