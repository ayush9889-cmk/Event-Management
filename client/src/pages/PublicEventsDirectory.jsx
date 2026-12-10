import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import api, { getImageUrl } from '../api/axios';

export default function PublicEventsDirectory() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await api.get('/events/public');
        setEvents(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Free Event Registrations • Instant Confirmation</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold max-w-2xl">
          Discover & Register for Upcoming Events
        </h1>
        <p className="text-slate-300 mt-3 max-w-xl text-sm sm:text-base">
          Browse published events below or open any direct event link to reserve your free pass—no
          account required.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading published events...</div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No Published Events Yet</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Organizations can sign up and publish their first event to make it appear here.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700"
          >
            <span>Register Your Organization</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => {
            const totalBooked = ev.ticketCategories.reduce((sum, t) => sum + t.bookedCount, 0);
            const remaining = Math.max(0, ev.maxCapacity - totalBooked);
            return (
              <div
                key={ev._id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                {ev.banner ? (
                  <img
                    src={getImageUrl(ev.banner)}
                    alt={ev.name}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-44 w-full flex items-center justify-center text-white font-bold text-xl px-6 text-center"
                    style={{ backgroundColor: ev.theme?.primaryColor || '#2563eb' }}
                  >
                    {ev.name}
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                        {ev.category}
                      </span>
                      <span className="text-slate-500 font-medium">
                        {ev.status === 'closed' || remaining === 0
                          ? 'Registrations Closed'
                          : `${remaining} seats left`}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{ev.name}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Hosted by {ev.organization?.name || ev.organizerDetails}
                    </p>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">{ev.description}</p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {ev.date} • {ev.startTime} - {ev.endTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{ev.venue}</span>
                      </div>
                    </div>

                    <Link
                      to={`/event/${ev.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-xl transition"
                    >
                      <span>View Event & Register</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
