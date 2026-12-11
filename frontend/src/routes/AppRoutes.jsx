import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import EventDetails from '../pages/EventDetails'
import AdminCreateEvent from '../pages/AdminCreateEvent'
import AdminEditEvent from '../pages/AdminEditEvent'
import MyBookings from '../pages/MyBookings'
import BookingDetails from '../pages/BookingDetails'
import ProtectedRoute from '../components/ProtectedRoute'
import AdminRoute from '../components/AdminRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/events/:id" element={<EventDetails />} />
      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings/:id"
        element={
          <ProtectedRoute>
            <BookingDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/events/new"
        element={
          <AdminRoute>
            <AdminCreateEvent />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/events/:id/edit"
        element={
          <AdminRoute>
            <AdminEditEvent />
          </AdminRoute>
        }
      />
      <Route path="*" element={<div className="rounded-lg bg-white p-6 shadow">Not Found</div>} />
    </Routes>
  )
}