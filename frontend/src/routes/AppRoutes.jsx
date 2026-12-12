import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import Events from '../pages/Events'
import Login from '../pages/Login'
import Register from '../pages/Register'
import EventDetails from '../pages/EventDetails'
import AdminCreateEvent from '../pages/AdminCreateEvent'
import AdminEditEvent from '../pages/AdminEditEvent'
import AdminDashboard from '../pages/AdminDashboard'
import ManageEvents from '../pages/ManageEvents'
import MyBookings from '../pages/MyBookings'
import BookingDetails from '../pages/BookingDetails'
import PlaceholderPage from '../pages/PlaceholderPage'
import ProtectedRoute from '../components/ProtectedRoute'
import GuestRoute from '../components/GuestRoute'
import AdminRoute from '../components/AdminRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events" element={<Events />} />
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/about" element={<PlaceholderPage title="About Us" description="Learn more about Event Booking." />} />
      <Route path="/contact" element={<PlaceholderPage title="Contact Us" description="Get in touch with our support team." />} />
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
        path="/profile"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="My Profile" description="Manage your account details." />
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
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/events"
        element={
          <AdminRoute>
            <ManageEvents />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/bookings"
        element={
          <AdminRoute>
            <PlaceholderPage title="Manage Bookings" description="Review and manage bookings." />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <PlaceholderPage title="Users" description="Manage user accounts." />
          </AdminRoute>
        }
      />
      <Route path="*" element={<div className="rounded-lg bg-white p-6 shadow">Not Found</div>} />
    </Routes>
  )
}