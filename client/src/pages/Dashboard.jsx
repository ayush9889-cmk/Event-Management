import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  CheckCircle2,
  PlusCircle,
  ExternalLink,
  Edit3,
  Trash2,
  Globe,
  Lock,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { organization } = useAuth();
  const [data, setData] = useState({
    stats: { totalEvents: 0, activeEvents: 0, totalRegistrations: 0 },
    events: [],
    recentRegistrations: [],
  });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/events/dashboard/stats');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      await api.patch(`/events/${eventId}/status`, { status: newStatus });
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (eventId, eventName) => {
    if (!window.confirm(`Delete "${eventName}" and all its registrations?`)) return;
    try {
      await api.delete(`/events/${eventId}`);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete event');
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const filteredEvents = data.events.filter((ev) => {
    if (filter === 'upcoming') return ev.date >= today;
    if (filter === 'past') return ev.date < today;
    return true;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500">
        Loading organization dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{organization?.name} Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your events, customize landing pages, and track participant registrations.
          </p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Event</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Events Created</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{data.stats.totalEvents}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Published / Active Events</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{data.stats.activeEvents}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Registrations</p>
            <p className="text-3xl font-bold text-indigo-600 mt-1">
              {data.stats.totalRegistrations}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Events & Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Events List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-lg font-bold text-slate-900">Your Events</h2>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium">
              {['all', 'upcoming', 'past'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-md capitalize transition ${
                    filter === tab
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-700 font-medium">No events found</p>
              <p className="text-sm text-slate-500 mt-1 mb-4">
                Create your first event to build a landing page and start collecting registrations.
              </p>
              <Link
                to="/events/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Event</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map((ev) => {
                const booked = ev.ticketCategories.reduce((s, t) => s + t.bookedCount, 0);
                return (
                  <div
                    key={ev._id}
                    className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-900">{ev.name}</h3>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${
                            ev.status === 'published'
                              ? 'bg-emerald-100 text-emerald-700'
                              : ev.status === 'closed'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {ev.date} • {ev.startTime} - {ev.endTime} • {ev.venue}
                      </p>
                      <p className="text-xs font-medium text-blue-600">
                        {booked} / {ev.maxCapacity} seats filled
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/events/${ev._id}/participants`}
                        className="px-3 py-1.5 text-xs font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg"
                      >
                        Participants ({booked})
                      </Link>
                      <Link
                        to={`/events/${ev._id}/edit`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Link>
                      {ev.status === 'published' ? (
                        <>
                          <Link
                            to={`/event/${ev.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live Page</span>
                          </Link>
                          <button
                            onClick={() => handleStatusChange(ev._id, 'closed')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50 rounded-lg"
                            title="Close Registrations"
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleStatusChange(ev._id, 'published')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Publish</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(ev._id, ev.name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Registrations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Registrations</h2>
          {data.recentRegistrations.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No participant registrations yet. Publish an event and share its public link.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentRegistrations.map((reg) => (
                <div
                  key={reg._id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">
                      {reg.participantName}
                    </span>
                    <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                      {reg.registrationId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{reg.participantEmail}</p>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-blue-600 font-medium">{reg.event?.name}</span>
                    <span className="text-slate-500">{reg.ticketCategoryName}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
