import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EventBuilder from './pages/EventBuilder';
import PublicEventsDirectory from './pages/PublicEventsDirectory';
import PublicEventPage from './pages/PublicEventPage';
import EventParticipants from './pages/EventParticipants';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes (No Login Required) */}
              <Route path="/" element={<PublicEventsDirectory />} />
              <Route path="/event/:slug" element={<PublicEventPage />} />

              {/* Organization Authentication */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Organization Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/new"
                element={
                  <ProtectedRoute>
                    <EventBuilder />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:id/edit"
                element={
                  <ProtectedRoute>
                    <EventBuilder />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:id/participants"
                element={
                  <ProtectedRoute>
                    <EventParticipants />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
