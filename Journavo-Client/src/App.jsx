import "./App.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./Components/Layout/Layout";
import Home from "./Components/Home/Home";
import Wishlist from "./Components/Wishlist/Wishlist";
import Services from "./Components/Services/Services";
import Loading from "./Components/Loading/loading";
import Login from "./Components/Login/Login";
import Notfound from "./Components/Notfound/Notfound";
import BookingSuccess from "./Components/BookingSuccess/BookingSuccess";
import Register from "./Components/Register/Register";
import CounterContextProvider from "./Context/CounterContext";
import UserContextprovider from "./Context/UserContext";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import About from "./Components/About/About";
import Booking from "./Components/Booking/Booking";
import Hotels from "./Components/Holtels/Hotels";
import Trips from "./Components/Trips/Trips";
import Transports from "./Components/Transports/Transports";
import Admin from "./Components/Admin/Admin";
import AdminHotels from "./Components/Admin/AdminHotels";
import AdminTrips from "./Components/Admin/AdminTrips";
import AdminTransports from "./Components/Admin/AdminTransports";
import AdminUsers from "./Components/Admin/AdminUsers";
import AdminBookings from "./Components/Admin/AdminBookings";
import AdminRevenue from "./Components/Admin/AdminRevenue";
import AdminListedItems from "./Components/Admin/AdminListedItems";
import UserProfile from "./Components/UserProfile/UserProfile";
import RecBooking from "./Components/RecBooking/RecBooking";
import MyBookings from "./Components/MyBookings/MyBookings";

let query = new QueryClient();

let x = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "About", element: <About /> },
      { path: "Services", element: <Services /> },
      { path: "Trips", element: <Trips /> },
      { path: "Hotels", element: <Hotels /> },
      { path: "Transports", element: <Transports /> },
      {
        path: "Wishlist",
        element: (
          <ProtectedRoute>
            <Wishlist />
          </ProtectedRoute>
        ),
      },
      {
        path: "Booking",
        element: (
          <ProtectedRoute>
            <Booking />
          </ProtectedRoute>
        ),
      },
      { path: "booking-success", element: <BookingSuccess /> },
      {
        path: "RecBooking",
        element: (
          <ProtectedRoute>
            <RecBooking />
          </ProtectedRoute>
        ),
      },
      {
        path: "MyBookings",
        element: (
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        ),
      },
      {
        path: "Admin",
        element: (
          <ProtectedRoute adminOnly>
            <Admin />
          </ProtectedRoute>
        ),
      },
      {
        path: "AdminHotels",
        element: (
          <ProtectedRoute adminOnly>
            <AdminHotels />
          </ProtectedRoute>
        ),
      },
      {
        path: "AdminTrips",
        element: (
          <ProtectedRoute adminOnly>
            <AdminTrips />
          </ProtectedRoute>
        ),
      },
      {
        path: "AdminTransports",
        element: (
          <ProtectedRoute adminOnly>
            <AdminTransports />
          </ProtectedRoute>
        ),
      },
      // ─── New Admin Sub-Pages ───────────────────────────────────────────────
      {
        path: "AdminUsers",
        element: (
          <ProtectedRoute adminOnly>
            <AdminUsers />
          </ProtectedRoute>
        ),
      },
      {
        path: "AdminBookings",
        element: (
          <ProtectedRoute adminOnly>
            <AdminBookings />
          </ProtectedRoute>
        ),
      },
      {
        path: "AdminRevenue",
        element: (
          <ProtectedRoute adminOnly>
            <AdminRevenue />
          </ProtectedRoute>
        ),
      },
      {
        path: "AdminListedItems",
        element: (
          <ProtectedRoute adminOnly>
            <AdminListedItems />
          </ProtectedRoute>
        ),
      },
      // ──────────────────────────────────────────────────────────────────────
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "*", element: <Notfound /> },
    ],
  },
]);

export default function App() {
  return (
    <section id="App" className="relative">
      <UserContextprovider>
        <CounterContextProvider>
          <QueryClientProvider client={query}>
            <RouterProvider router={x} />
            <Loading />
          </QueryClientProvider>
        </CounterContextProvider>
      </UserContextprovider>
    </section>
  );
}
