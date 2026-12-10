import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Search, Download, Eye, X, Users } from 'lucide-react';
import api from '../api/axios';

export default function EventParticipants() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState('');
  const [ticketFilter, setTicketFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  const loadParticipants = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (ticketFilter !== 'all') params.ticketCategory = ticketFilter;
      if (dateFilter) params.date = dateFilter;

      const res = await api.get(`/registrations/event/${id}`, { params });
      setEvent(res.data.event);
      setParticipants(res.data.participants);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParticipants();
  }, [id, ticketFilter, dateFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadParticipants();
  };

  const exportToCSV = () => {
    if (!event || participants.length === 0) return;

    const dynamicFields = event.formFields || [];
    const headers = [
      'Registration ID',
      'Participant Name',
      'Email',
      'Phone',
      'Ticket Category',
      'Registered At',
      ...dynamicFields.map((f) => f.label),
    ];

    const rows = participants.map((p) => {
      const base = [
        p.registrationId,
        p.participantName,
        p.participantEmail,
        p.participantPhone,
        p.ticketCategoryName,
        new Date(p.createdAt).toLocaleString(),
      ];
      const extra = dynamicFields.map((f) => {
        const val = p.responses?.[f.id];
        if (Array.isArray(val)) return val.join('; ');
        return val !== undefined && val !== null ? String(val) : '';
      });
      return [...base, ...extra]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.slug}-participants.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && !event) {
    return <div className="py-12 text-center text-slate-500">Loading participants...</div>;
  }

  const totalBooked = event?.ticketCategories?.reduce((s, t) => s + t.bookedCount, 0) || 0;
  const remainingSeats = Math.max(0, (event?.maxCapacity || 0) - totalBooked);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{event?.name} — Participants</h1>
        </div>

        <button
          type="button"
          onClick={exportToCSV}
          disabled={participants.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV ({participants.length})</span>
        </button>
      </div>

      {/* Per-event Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Total Registrations</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalBooked}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Seats Remaining</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{remainingSeats}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-1">Breakdown by Ticket Category</p>
          <div className="space-y-1">
            {event?.ticketCategories?.map((t) => (
              <div key={t._id} className="flex justify-between text-xs">
                <span className="text-slate-700 font-medium">{t.name}</span>
                <span className="text-slate-500">
                  {t.bookedCount} / {t.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone, or Registration ID..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg"
          >
            Search
          </button>
        </form>

        <select
          value={ticketFilter}
          onChange={(e) => setTicketFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="all">All Ticket Categories</option>
          {event?.ticketCategories?.map((t) => (
            <option key={t._id} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
      </div>

      {/* Participants Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {participants.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <Users className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm">No matching participants found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3.5 px-4">Reg ID</th>
                  <th className="py-3.5 px-4">Participant</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Ticket Pass</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {participants.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700">
                      {p.registrationId}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">{p.participantName}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div>{p.participantEmail}</div>
                      <div>{p.participantPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        {p.ticketCategoryName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedParticipant(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Participant Details Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900">
                  {selectedParticipant.participantName}
                </h3>
                <p className="text-xs font-mono text-slate-500">
                  {selectedParticipant.registrationId}
                </p>
              </div>
              <button
                onClick={() => setSelectedParticipant(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm max-h-80 overflow-y-auto">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Ticket Category</span>
                <span className="font-semibold text-blue-600">
                  {selectedParticipant.ticketCategoryName}
                </span>
              </div>
              {(event?.formFields || []).map((field) => {
                const val = selectedParticipant.responses?.[field.id];
                const displayVal = Array.isArray(val) ? val.join(', ') : val || '—';
                return (
                  <div key={field.id} className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">{field.label}</span>
                    <span className="font-medium text-slate-900 text-right max-w-[60%]">
                      {displayVal}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
