import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Ticket, AlertCircle } from "lucide-react";
import api, { getImageUrl } from "../api/axios";
import EventTicket from "../components/EventTicket";

export default function PublicEventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicketId, setSelectedTicketId] = useState("");
  const [responses, setResponses] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/events/public/${slug}`);
      const ev = res.data;
      setEvent(ev);
      const available = ev.ticketCategories.find(
        (t) => t.quantity - t.bookedCount > 0,
      );
      if (available) setSelectedTicketId(available._id);
    } catch (err) {
      setError(err.response?.data?.message || "Event not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [slug]);

  const handleFieldChange = (fieldId, value) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleCheckboxToggle = (fieldId, option) => {
    const current = Array.isArray(responses[fieldId]) ? responses[fieldId] : [];
    const updated = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    handleFieldChange(fieldId, updated);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!selectedTicketId) {
      setSubmitError("Please select a ticket category");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/registrations/public/${slug}`, {
        ticketCategoryId: selectedTicketId,
        responses,
      });
      setConfirmation(res.data.registration);
      loadEvent();
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500">
        Loading event page...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-lg mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h1 className="text-xl font-bold text-slate-900">Event Unavailable</h1>
        <p className="text-sm text-slate-500 mt-1 mb-5">{error}</p>
        <Link
          to="/"
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  const primaryColor = event.theme?.primaryColor || "#2563eb";
  const totalBooked = event.ticketCategories.reduce(
    (s, t) => s + t.bookedCount,
    0,
  );
  const totalRemaining = Math.max(0, event.maxCapacity - totalBooked);
  const today = new Date().toISOString().split("T")[0];

  const isClosed =
    event.status !== "published" ||
    totalRemaining <= 0 ||
    (event.registrationEndDate && today > event.registrationEndDate) ||
    (event.registrationStartDate && today < event.registrationStartDate);

  return (
    <div style={{ fontFamily: event.theme?.fontFamily || "Inter, sans-serif" }}>
      {/* Hero Banner */}
      <div className="text-white" style={{ backgroundColor: primaryColor }}>
        {event.banner && (
          <div className="max-h-80 overflow-hidden">
            <img
              src={getImageUrl(event.banner)}
              alt={event.name}
              className="w-full h-80 object-cover opacity-90"
            />
          </div>
        )}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex items-center gap-3 mb-4">
            {event.logo && (
              <img
                src={getImageUrl(event.logo)}
                alt="Event Logo"
                className="w-12 h-12 rounded-xl object-cover bg-white p-1"
              />
            )}
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wide">
              {event.category} • {event.mode}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
            {event.theme?.headline || event.name}
          </h1>
          <p className="mt-4 text-white/90 max-w-3xl text-base sm:text-lg">
            {event.description}
          </p>

          {event.theme?.highlights?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {event.theme.highlights.map((h, i) => (
                <span
                  key={i}
                  className="px-3.5 py-1 rounded-full bg-black/20 text-xs font-medium"
                >
                  {h}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/20 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>{event.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 shrink-0" />
              <span>
                {event.startTime} - {event.endTime}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{event.venue}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Registration Form */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Landing Page Sections */}
        <div className="lg:col-span-2 space-y-8">
          {(event.sections || [])
            .filter((sec) => sec.enabled)
            .map((sec) => (
              <section
                key={sec.id}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm"
              >
                <h2
                  className="text-xl font-bold mb-4"
                  style={{ color: primaryColor }}
                >
                  {sec.title}
                </h2>

                {sec.type === "about" && (
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {sec.content?.text || event.description}
                  </p>
                )}

                {sec.type === "schedule" && (
                  <div className="space-y-3">
                    {(sec.content?.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">
                            {item.title}
                          </p>
                          {item.speaker && (
                            <p className="text-xs text-slate-500">
                              Speaker: {item.speaker}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 w-fit">
                          {item.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {sec.type === "speakers" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(sec.content?.items || []).map((sp, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <p className="font-bold text-slate-900">{sp.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {sp.role}
                        </p>
                        {sp.topic && (
                          <p className="text-xs text-slate-700 mt-2 font-medium">
                            Topic: {sp.topic}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {sec.type === "sponsors" && (
                  <div className="flex flex-wrap gap-3">
                    {(sec.content?.items || []).map((sp, idx) => (
                      <div
                        key={idx}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                      >
                        <span className="font-bold text-slate-900">
                          {sp.name}
                        </span>
                        <span className="text-xs text-slate-500 ml-2">
                          ({sp.tier})
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {sec.type === "venue" && (
                  <div className="space-y-1 text-sm text-slate-600">
                    <p className="font-semibold text-slate-900">
                      {sec.content?.address || event.venue}
                    </p>
                    {sec.content?.instructions && (
                      <p>{sec.content.instructions}</p>
                    )}
                  </div>
                )}

                {sec.type === "faqs" && (
                  <div className="space-y-3">
                    {(sec.content?.items || []).map((faq, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-50">
                        <p className="font-semibold text-slate-900 text-sm">
                          {faq.question}
                        </p>
                        <p className="text-sm text-slate-600 mt-1">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {sec.type === "contact" && (
                  <div className="text-sm text-slate-600 space-y-1">
                    {sec.content?.note && <p>{sec.content.note}</p>}
                    <p>
                      <strong>Organizer:</strong>{" "}
                      {event.organization?.name || event.organizerDetails}
                    </p>
                    <p>
                      <strong>Email:</strong> {event.contactEmail}
                    </p>
                    {event.contactPhone && (
                      <p>
                        <strong>Phone:</strong> {event.contactPhone}
                      </p>
                    )}
                  </div>
                )}
              </section>
            ))}
        </div>

        {/* Right: Ticket Selection & Registration Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-20">
            {confirmation ? (
              <div className="space-y-4">
                <EventTicket event={event} confirmation={confirmation} />
                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setResponses({});
                  }}
                  className="w-full py-2.5 border border-slate-300 text-xs font-medium text-slate-700 rounded-xl hover:bg-slate-50"
                >
                  Register Another Participant
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Ticket
                      className="w-5 h-5"
                      style={{ color: primaryColor }}
                    />
                    <span>Event Registration</span>
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {totalRemaining} seats left
                  </span>
                </div>

                {isClosed ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
                    Registrations for this event are currently closed or all
                    seats are filled.
                  </div>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    {/* Ticket Category Selection */}
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                        1. Select Free Ticket Category *
                      </label>
                      <div className="space-y-2">
                        {event.ticketCategories.map((ticket) => {
                          const left = Math.max(
                            0,
                            ticket.quantity - ticket.bookedCount,
                          );
                          const soldOut = left === 0;
                          return (
                            <label
                              key={ticket._id}
                              className={`block p-3 rounded-xl border cursor-pointer transition ${
                                soldOut
                                  ? "opacity-50 cursor-not-allowed bg-slate-50"
                                  : selectedTicketId === ticket._id
                                    ? "border-blue-600 bg-blue-50/40"
                                    : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="ticketCategory"
                                    disabled={soldOut}
                                    checked={selectedTicketId === ticket._id}
                                    onChange={() =>
                                      setSelectedTicketId(ticket._id)
                                    }
                                  />
                                  <span className="font-semibold text-sm text-slate-900">
                                    {ticket.name}
                                  </span>
                                </div>
                                <span className="text-xs font-semibold text-emerald-600">
                                  {soldOut ? "Sold Out" : `FREE (${left} left)`}
                                </span>
                              </div>
                              {ticket.description && (
                                <p className="text-xs text-slate-500 mt-1 pl-5">
                                  {ticket.description}
                                </p>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dynamic Registration Form Fields */}
                    <div className="space-y-3 pt-2 border-t border-slate-100">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        2. Participant Details
                      </p>

                      {(event.formFields || []).map((field) => (
                        <div key={field.id}>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            {field.label}{" "}
                            {field.required && (
                              <span className="text-red-500">*</span>
                            )}
                          </label>

                          {field.type === "long_text" ? (
                            <textarea
                              rows={3}
                              required={field.required}
                              placeholder={field.placeholder}
                              value={responses[field.id] || ""}
                              onChange={(e) =>
                                handleFieldChange(field.id, e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                            />
                          ) : field.type === "dropdown" ? (
                            <select
                              required={field.required}
                              value={responses[field.id] || ""}
                              onChange={(e) =>
                                handleFieldChange(field.id, e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                            >
                              <option value="">Select an option</option>
                              {(field.options || []).map((opt, idx) => (
                                <option key={idx} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : field.type === "radio" ? (
                            <div className="space-y-1.5">
                              {(field.options || []).map((opt, idx) => (
                                <label
                                  key={idx}
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <input
                                    type="radio"
                                    name={field.id}
                                    required={field.required}
                                    checked={responses[field.id] === opt}
                                    onChange={() =>
                                      handleFieldChange(field.id, opt)
                                    }
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                            </div>
                          ) : field.type === "checkbox" ? (
                            <div className="space-y-1.5">
                              {(field.options || []).map((opt, idx) => (
                                <label
                                  key={idx}
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <input
                                    type="checkbox"
                                    checked={(
                                      responses[field.id] || []
                                    ).includes(opt)}
                                    onChange={() =>
                                      handleCheckboxToggle(field.id, opt)
                                    }
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                            </div>
                          ) : (
                            <input
                              type={
                                field.type === "short_text"
                                  ? "text"
                                  : field.type === "phone"
                                    ? "tel"
                                    : field.type
                              }
                              required={field.required}
                              placeholder={field.placeholder}
                              value={responses[field.id] || ""}
                              onChange={(e) =>
                                handleFieldChange(field.id, e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      style={{ backgroundColor: primaryColor }}
                      className="w-full py-3 text-white font-semibold rounded-xl text-sm shadow-sm hover:opacity-95 disabled:opacity-60 transition"
                    >
                      {submitting
                        ? "Completing Registration..."
                        : "Complete Free Registration"}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
