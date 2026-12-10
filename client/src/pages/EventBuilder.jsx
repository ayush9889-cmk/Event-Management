import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Eye,
  Save,
  Globe,
  Check,
  Palette,
  FileText,
  Ticket,
  Info,
} from 'lucide-react';
import api, { getImageUrl } from '../api/axios';

const DEFAULT_SECTIONS = [
  {
    id: 'sec-about',
    type: 'about',
    title: 'About the Event',
    enabled: true,
    content: { text: '' },
  },
  {
    id: 'sec-schedule',
    type: 'schedule',
    title: 'Event Schedule',
    enabled: true,
    content: { items: [{ time: '10:00 AM', title: 'Opening Keynote', speaker: '' }] },
  },
  {
    id: 'sec-speakers',
    type: 'speakers',
    title: 'Speakers & Guests',
    enabled: true,
    content: { items: [{ name: '', role: '', topic: '' }] },
  },
  {
    id: 'sec-sponsors',
    type: 'sponsors',
    title: 'Sponsors & Partners',
    enabled: false,
    content: { items: [{ name: '', tier: 'Gold Sponsor' }] },
  },
  {
    id: 'sec-venue',
    type: 'venue',
    title: 'Venue Details',
    enabled: true,
    content: { address: '', instructions: '' },
  },
  {
    id: 'sec-faqs',
    type: 'faqs',
    title: 'Frequently Asked Questions',
    enabled: true,
    content: { items: [{ question: 'Is registration free?', answer: 'Yes, all tickets are free.' }] },
  },
  {
    id: 'sec-contact',
    type: 'contact',
    title: 'Contact Information',
    enabled: true,
    content: { note: 'Reach out to our organizing team for any queries.' },
  },
];

const DEFAULT_FORM_FIELDS = [
  { id: 'field_name', label: 'Full Name', type: 'short_text', required: true, placeholder: 'Enter your full name', options: [] },
  { id: 'field_email', label: 'Email Address', type: 'email', required: true, placeholder: 'you@example.com', options: [] },
  { id: 'field_phone', label: 'Phone Number', type: 'phone', required: true, placeholder: '+91 9876543210', options: [] },
];

export default function EventBuilder() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [basic, setBasic] = useState({
    name: '',
    description: '',
    category: 'Conference',
    date: '',
    startTime: '10:00',
    endTime: '17:00',
    mode: 'offline',
    venue: '',
    organizerDetails: '',
    contactEmail: '',
    contactPhone: '',
    registrationStartDate: '',
    registrationEndDate: '',
    maxCapacity: 100,
    status: 'draft',
  });

  const [bannerFile, setBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [existingBanner, setExistingBanner] = useState('');
  const [existingLogo, setExistingLogo] = useState('');

  const [theme, setTheme] = useState({
    primaryColor: '#2563eb',
    fontFamily: 'Inter, sans-serif',
    headline: '',
    highlights: ['Free Entry', 'Certificate of Participation'],
  });
  const [newHighlight, setNewHighlight] = useState('');

  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [formFields, setFormFields] = useState(DEFAULT_FORM_FIELDS);
  const [ticketCategories, setTicketCategories] = useState([
    { name: 'General Pass', description: 'Standard free entry pass', quantity: 100, bookedCount: 0 },
  ]);

  useEffect(() => {
    if (!isEdit) return;
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/my/${id}`);
        const ev = res.data;
        setBasic({
          name: ev.name || '',
          description: ev.description || '',
          category: ev.category || 'Conference',
          date: ev.date || '',
          startTime: ev.startTime || '10:00',
          endTime: ev.endTime || '17:00',
          mode: ev.mode || 'offline',
          venue: ev.venue || '',
          organizerDetails: ev.organizerDetails || '',
          contactEmail: ev.contactEmail || '',
          contactPhone: ev.contactPhone || '',
          registrationStartDate: ev.registrationStartDate || '',
          registrationEndDate: ev.registrationEndDate || '',
          maxCapacity: ev.maxCapacity || 100,
          status: ev.status || 'draft',
        });
        setExistingBanner(ev.banner || '');
        setExistingLogo(ev.logo || '');
        if (ev.theme) setTheme(ev.theme);
        if (ev.sections?.length) setSections(ev.sections);
        if (ev.formFields?.length) setFormFields(ev.formFields);
        if (ev.ticketCategories?.length) setTicketCategories(ev.ticketCategories);
      } catch (err) {
        setError('Unable to load event details');
      }
    };
    fetchEvent();
  }, [id, isEdit]);

  // Section helpers
  const moveSection = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const updated = [...sections];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    setSections(updated);
  };

  const toggleSection = (index) => {
    const updated = [...sections];
    updated[index].enabled = !updated[index].enabled;
    setSections(updated);
  };

  const updateSectionContent = (index, newContent) => {
    const updated = [...sections];
    updated[index].content = newContent;
    setSections(updated);
  };

  // Dynamic form field helpers
  const addFormField = () => {
    setFormFields([
      ...formFields,
      {
        id: `field_${Date.now()}`,
        label: 'New Question',
        type: 'short_text',
        required: false,
        placeholder: '',
        options: ['Option 1', 'Option 2'],
      },
    ]);
  };

  const updateFormField = (index, key, value) => {
    const updated = [...formFields];
    updated[index][key] = value;
    setFormFields(updated);
  };

  const removeFormField = (index) => {
    setFormFields(formFields.filter((_, idx) => idx !== index));
  };

  // Ticket helpers
  const addTicketCategory = () => {
    setTicketCategories([
      ...ticketCategories,
      { name: 'Student Pass', description: '', quantity: 50, bookedCount: 0 },
    ]);
  };

  const updateTicket = (index, key, value) => {
    const updated = [...ticketCategories];
    updated[index][key] = key === 'quantity' ? Number(value) : value;
    setTicketCategories(updated);
  };

  const removeTicket = (index) => {
    if (ticketCategories.length <= 1) return;
    setTicketCategories(ticketCategories.filter((_, idx) => idx !== index));
  };

  const handleSave = async (publishStatus) => {
    setError('');
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(basic).forEach(([k, v]) => {
        if (k === 'status') {
          formData.append('status', publishStatus || v);
        } else {
          formData.append(k, v);
        }
      });

      formData.append('theme', JSON.stringify(theme));
      formData.append('sections', JSON.stringify(sections));
      formData.append('formFields', JSON.stringify(formFields));
      formData.append('ticketCategories', JSON.stringify(ticketCategories));

      if (bannerFile) formData.append('banner', bannerFile);
      if (logoFile) formData.append('logo', logoFile);

      if (isEdit) {
        await api.put(`/events/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/events', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving event');
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    { num: 1, label: 'Basic Details', icon: Info },
    { num: 2, label: 'Landing Page Builder', icon: Palette },
    { num: 3, label: 'Registration Form', icon: FileText },
    { num: 4, label: 'Tickets & Capacity', icon: Ticket },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Event & Builder' : 'Create New Event'}
          </h1>
          <p className="text-sm text-slate-500">
            Configure event details, customize your landing page, and set up free tickets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-300 bg-white hover:bg-slate-50 rounded-xl"
          >
            <Eye className="w-4 h-4" />
            <span>{previewMode ? 'Back to Editor' : 'Preview Page'}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-900 text-white rounded-xl"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
          >
            <Globe className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Publish Event'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Live Preview Modal/View */}
      {previewMode ? (
        <div
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
          style={{ fontFamily: theme.fontFamily }}
        >
          <div
            className="p-8 sm:p-12 text-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/20 mb-3">
              {basic.category} • {basic.mode.toUpperCase()}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold">
              {theme.headline || basic.name || 'Untitled Event'}
            </h2>
            <p className="mt-3 text-white/90 max-w-2xl">{basic.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {theme.highlights.map((h, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-black/20 text-xs font-medium"
                >
                  {h}
                </span>
              ))}
            </div>
            <div className="mt-6 text-sm text-white/90">
              {basic.date} | {basic.startTime} - {basic.endTime} | {basic.venue}
            </div>
          </div>

          <div className="p-8 space-y-8">
            {sections
              .filter((s) => s.enabled)
              .map((sec) => (
                <div key={sec.id} className="border-b border-slate-100 pb-6">
                  <h3
                    className="text-xl font-bold mb-3"
                    style={{ color: theme.primaryColor }}
                  >
                    {sec.title}
                  </h3>
                  {sec.type === 'about' && (
                    <p className="text-slate-600">{sec.content.text || basic.description}</p>
                  )}
                  {sec.type === 'schedule' && (
                    <div className="space-y-2">
                      {(sec.content.items || []).map((item, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-lg text-sm">
                          <strong>{item.time}</strong> — {item.title}{' '}
                          {item.speaker && <span className="text-slate-500">({item.speaker})</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {sec.type === 'speakers' && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {(sec.content.items || []).map((sp, idx) => (
                        <div key={idx} className="p-3 border rounded-lg">
                          <p className="font-semibold">{sp.name || 'Speaker Name'}</p>
                          <p className="text-xs text-slate-500">{sp.role}</p>
                          <p className="text-xs text-slate-600 mt-1">{sp.topic}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {sec.type === 'sponsors' && (
                    <div className="flex flex-wrap gap-3">
                      {(sec.content.items || []).map((sp, idx) => (
                        <span key={idx} className="px-4 py-2 bg-slate-100 rounded-lg text-sm font-medium">
                          {sp.name || 'Sponsor'} ({sp.tier})
                        </span>
                      ))}
                    </div>
                  )}
                  {sec.type === 'venue' && (
                    <p className="text-slate-600 text-sm">
                      {sec.content.address || basic.venue} — {sec.content.instructions}
                    </p>
                  )}
                  {sec.type === 'faqs' && (
                    <div className="space-y-2">
                      {(sec.content.items || []).map((faq, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-lg text-sm">
                          <p className="font-semibold">{faq.question}</p>
                          <p className="text-slate-600 mt-1">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {sec.type === 'contact' && (
                    <p className="text-slate-600 text-sm">
                      {sec.content.note} | {basic.contactEmail} | {basic.contactPhone}
                    </p>
                  )}
                </div>
              ))}
          </div>
        </div>
      ) : (
        <>
          {/* Stepper Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
            {steps.map((s) => {
              const Icon = s.icon;
              const active = step === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`flex items-center gap-2 p-3.5 rounded-xl border text-left transition ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-medium truncate">
                    {s.num}. {s.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* STEP 1: BASIC DETAILS */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <h2 className="text-lg font-bold text-slate-900">1. Basic Event Details & Media</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Event Name *
                  </label>
                  <input
                    type="text"
                    value={basic.name}
                    onChange={(e) => setBasic({ ...basic, name: e.target.value })}
                    placeholder="e.g. Annual Tech Summit 2027"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={basic.category}
                    onChange={(e) => setBasic({ ...basic, category: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option>Conference</option>
                    <option>Workshop</option>
                    <option>Hackathon</option>
                    <option>Seminar</option>
                    <option>Cultural Fest</option>
                    <option>Meetup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Event Description *
                </label>
                <textarea
                  rows={3}
                  value={basic.description}
                  onChange={(e) => setBasic({ ...basic, description: e.target.value })}
                  placeholder="Describe what participants will learn or experience..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    value={basic.date}
                    onChange={(e) => setBasic({ ...basic, date: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    value={basic.startTime}
                    onChange={(e) => setBasic({ ...basic, startTime: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    End Time *
                  </label>
                  <input
                    type="time"
                    value={basic.endTime}
                    onChange={(e) => setBasic({ ...basic, endTime: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Event Mode</label>
                  <select
                    value={basic.mode}
                    onChange={(e) => setBasic({ ...basic, mode: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="offline">Offline (In-Person)</option>
                    <option value="online">Online (Virtual)</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {basic.mode === 'online' ? 'Meeting / Stream Link *' : 'Venue Address *'}
                  </label>
                  <input
                    type="text"
                    value={basic.venue}
                    onChange={(e) => setBasic({ ...basic, venue: e.target.value })}
                    placeholder={
                      basic.mode === 'online'
                        ? 'https://meet.google.com/...'
                        : 'Main Auditorium, Campus Block A'
                    }
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Organizer Name / Team
                  </label>
                  <input
                    type="text"
                    value={basic.organizerDetails}
                    onChange={(e) => setBasic({ ...basic, organizerDetails: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    value={basic.contactEmail}
                    onChange={(e) => setBasic({ ...basic, contactEmail: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={basic.contactPhone}
                    onChange={(e) => setBasic({ ...basic, contactPhone: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Event Banner Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBannerFile(e.target.files[0])}
                    className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
                  />
                  {existingBanner && !bannerFile && (
                    <img
                      src={getImageUrl(existingBanner)}
                      alt="Banner"
                      className="mt-2 h-20 rounded-lg object-cover"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Event Logo Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files[0])}
                    className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
                  />
                  {existingLogo && !logoFile && (
                    <img
                      src={getImageUrl(existingLogo)}
                      alt="Logo"
                      className="mt-2 h-20 w-20 rounded-lg object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700"
                >
                  Next: Landing Page Builder
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: LANDING PAGE BUILDER */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
              <h2 className="text-lg font-bold text-slate-900">2. No-Code Landing Page Builder</h2>

              {/* Appearance & Hero */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Primary Theme Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.primaryColor}
                      onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                      className="h-9 w-12 rounded cursor-pointer border border-slate-300"
                    />
                    <span className="text-xs font-mono text-slate-600">{theme.primaryColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Page Font Family
                  </label>
                  <select
                    value={theme.fontFamily}
                    onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="Inter, sans-serif">Modern Sans (Inter)</option>
                    <option value="Georgia, serif">Classic Editorial (Georgia)</option>
                    <option value="ui-monospace, monospace">Developer Mono</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Custom Hero Headline
                  </label>
                  <input
                    type="text"
                    value={theme.headline}
                    onChange={(e) => setTheme({ ...theme, headline: e.target.value })}
                    placeholder={basic.name || 'Override event title on page'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              {/* Highlights */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Event Highlights Badges
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {theme.highlights.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() =>
                          setTheme({
                            ...theme,
                            highlights: theme.highlights.filter((_, i) => i !== idx),
                          })
                        }
                        className="hover:text-red-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="Add highlight (e.g. Live Q&A)"
                    className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newHighlight.trim()) return;
                      setTheme({
                        ...theme,
                        highlights: [...theme.highlights, newHighlight.trim()],
                      });
                      setNewHighlight('');
                    }}
                    className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Sections Reorder & Content */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Page Sections (Toggle visibility, edit content, or reorder)
                </h3>

                {sections.map((sec, index) => (
                  <div
                    key={sec.id}
                    className={`border rounded-xl p-4 transition ${
                      sec.enabled ? 'border-slate-300 bg-white' : 'border-slate-200 bg-slate-50 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={sec.enabled}
                          onChange={() => toggleSection(index)}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) => {
                            const updated = [...sections];
                            updated[index].title = e.target.value;
                            setSections(updated);
                          }}
                          className="font-semibold text-slate-900 text-sm border-b border-transparent focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(index, -1)}
                          disabled={index === 0}
                          className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(index, 1)}
                          disabled={index === sections.length - 1}
                          className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {sec.enabled && (
                      <div className="pl-6 space-y-2">
                        {sec.type === 'about' && (
                          <textarea
                            rows={2}
                            value={sec.content.text || ''}
                            onChange={(e) =>
                              updateSectionContent(index, { text: e.target.value })
                            }
                            placeholder="Detailed overview of your event..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        )}

                        {sec.type === 'schedule' && (
                          <div className="space-y-2">
                            {(sec.content.items || []).map((item, itemIdx) => (
                              <div key={itemIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  value={item.time}
                                  placeholder="10:00 AM"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[itemIdx].time = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="px-2.5 py-1.5 border rounded text-xs"
                                />
                                <input
                                  type="text"
                                  value={item.title}
                                  placeholder="Session Title"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[itemIdx].title = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="px-2.5 py-1.5 border rounded text-xs"
                                />
                                <div className="flex gap-1">
                                  <input
                                    type="text"
                                    value={item.speaker}
                                    placeholder="Speaker (optional)"
                                    onChange={(e) => {
                                      const items = [...sec.content.items];
                                      items[itemIdx].speaker = e.target.value;
                                      updateSectionContent(index, { items });
                                    }}
                                    className="flex-1 px-2.5 py-1.5 border rounded text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const items = sec.content.items.filter((_, i) => i !== itemIdx);
                                      updateSectionContent(index, { items });
                                    }}
                                    className="text-red-500 px-2 text-xs"
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateSectionContent(index, {
                                  items: [
                                    ...(sec.content.items || []),
                                    { time: '', title: '', speaker: '' },
                                  ],
                                })
                              }
                              className="text-xs text-blue-600 font-medium"
                            >
                              + Add Schedule Slot
                            </button>
                          </div>
                        )}

                        {sec.type === 'speakers' && (
                          <div className="space-y-2">
                            {(sec.content.items || []).map((sp, spIdx) => (
                              <div key={spIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  value={sp.name}
                                  placeholder="Speaker Name"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[spIdx].name = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="px-2.5 py-1.5 border rounded text-xs"
                                />
                                <input
                                  type="text"
                                  value={sp.role}
                                  placeholder="Designation / Company"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[spIdx].role = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="px-2.5 py-1.5 border rounded text-xs"
                                />
                                <div className="flex gap-1">
                                  <input
                                    type="text"
                                    value={sp.topic}
                                    placeholder="Talk Topic"
                                    onChange={(e) => {
                                      const items = [...sec.content.items];
                                      items[spIdx].topic = e.target.value;
                                      updateSectionContent(index, { items });
                                    }}
                                    className="flex-1 px-2.5 py-1.5 border rounded text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const items = sec.content.items.filter((_, i) => i !== spIdx);
                                      updateSectionContent(index, { items });
                                    }}
                                    className="text-red-500 px-2 text-xs"
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateSectionContent(index, {
                                  items: [
                                    ...(sec.content.items || []),
                                    { name: '', role: '', topic: '' },
                                  ],
                                })
                              }
                              className="text-xs text-blue-600 font-medium"
                            >
                              + Add Speaker
                            </button>
                          </div>
                        )}

                        {sec.type === 'sponsors' && (
                          <div className="space-y-2">
                            {(sec.content.items || []).map((sp, spIdx) => (
                              <div key={spIdx} className="flex gap-2">
                                <input
                                  type="text"
                                  value={sp.name}
                                  placeholder="Sponsor Name"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[spIdx].name = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="flex-1 px-2.5 py-1.5 border rounded text-xs"
                                />
                                <input
                                  type="text"
                                  value={sp.tier}
                                  placeholder="Tier (e.g. Title Sponsor)"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[spIdx].tier = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="w-40 px-2.5 py-1.5 border rounded text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const items = sec.content.items.filter((_, i) => i !== spIdx);
                                    updateSectionContent(index, { items });
                                  }}
                                  className="text-red-500 px-2 text-xs"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateSectionContent(index, {
                                  items: [...(sec.content.items || []), { name: '', tier: 'Partner' }],
                                })
                              }
                              className="text-xs text-blue-600 font-medium"
                            >
                              + Add Sponsor
                            </button>
                          </div>
                        )}

                        {sec.type === 'venue' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={sec.content.address || ''}
                              placeholder="Detailed address / landmark"
                              onChange={(e) =>
                                updateSectionContent(index, {
                                  ...sec.content,
                                  address: e.target.value,
                                })
                              }
                              className="px-3 py-1.5 border rounded text-xs"
                            />
                            <input
                              type="text"
                              value={sec.content.instructions || ''}
                              placeholder="Entry / parking instructions"
                              onChange={(e) =>
                                updateSectionContent(index, {
                                  ...sec.content,
                                  instructions: e.target.value,
                                })
                              }
                              className="px-3 py-1.5 border rounded text-xs"
                            />
                          </div>
                        )}

                        {sec.type === 'faqs' && (
                          <div className="space-y-2">
                            {(sec.content.items || []).map((faq, fIdx) => (
                              <div key={fIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={faq.question}
                                  placeholder="Question"
                                  onChange={(e) => {
                                    const items = [...sec.content.items];
                                    items[fIdx].question = e.target.value;
                                    updateSectionContent(index, { items });
                                  }}
                                  className="px-2.5 py-1.5 border rounded text-xs"
                                />
                                <div className="flex gap-1">
                                  <input
                                    type="text"
                                    value={faq.answer}
                                    placeholder="Answer"
                                    onChange={(e) => {
                                      const items = [...sec.content.items];
                                      items[fIdx].answer = e.target.value;
                                      updateSectionContent(index, { items });
                                    }}
                                    className="flex-1 px-2.5 py-1.5 border rounded text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const items = sec.content.items.filter((_, i) => i !== fIdx);
                                      updateSectionContent(index, { items });
                                    }}
                                    className="text-red-500 px-2 text-xs"
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateSectionContent(index, {
                                  items: [...(sec.content.items || []), { question: '', answer: '' }],
                                })
                              }
                              className="text-xs text-blue-600 font-medium"
                            >
                              + Add FAQ
                            </button>
                          </div>
                        )}

                        {sec.type === 'contact' && (
                          <input
                            type="text"
                            value={sec.content.note || ''}
                            placeholder="Support note for attendees"
                            onChange={(e) => updateSectionContent(index, { note: e.target.value })}
                            className="w-full px-3 py-1.5 border rounded text-xs"
                          />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-xl"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700"
                >
                  Next: Registration Form Builder
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DYNAMIC FORM BUILDER */}
          {step === 3 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    3. Dynamic Registration Form Builder
                  </h2>
                  <p className="text-xs text-slate-500">
                    Customize the fields participants fill out on your public event page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addFormField}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Field</span>
                </button>
              </div>

              <div className="space-y-3">
                {formFields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Field Label
                        </label>
                        <input
                          type="text"
                          value={field.label}
                          onChange={(e) => updateFormField(idx, 'label', e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Field Type
                        </label>
                        <select
                          value={field.type}
                          onChange={(e) => updateFormField(idx, 'type', e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="short_text">Short Text</option>
                          <option value="long_text">Long Text</option>
                          <option value="email">Email</option>
                          <option value="phone">Phone</option>
                          <option value="number">Number</option>
                          <option value="dropdown">Dropdown</option>
                          <option value="radio">Radio Buttons</option>
                          <option value="checkbox">Checkboxes</option>
                          <option value="date">Date</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2 flex items-center gap-2 pt-4">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateFormField(idx, 'required', e.target.checked)}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-xs font-medium text-slate-700">Mandatory</span>
                      </div>

                      <div className="sm:col-span-1 flex justify-end pt-4">
                        <button
                          type="button"
                          onClick={() => removeFormField(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                          title="Remove Field"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {['dropdown', 'radio', 'checkbox'].includes(field.type) ? (
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Options (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={(field.options || []).join(', ')}
                          onChange={(e) =>
                            updateFormField(
                              idx,
                              'options',
                              e.target.value.split(',').map((o) => o.trim()).filter(Boolean)
                            )
                          }
                          placeholder="Option A, Option B, Option C"
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Placeholder Hint
                        </label>
                        <input
                          type="text"
                          value={field.placeholder || ''}
                          onChange={(e) => updateFormField(idx, 'placeholder', e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-xl"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700"
                >
                  Next: Ticket Categories & Capacity
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: TICKETS & CAPACITY */}
          {step === 4 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  4. Free Ticket Categories & Capacity Rules
                </h2>
                <p className="text-xs text-slate-500">
                  All tickets are free. Control seat allocation and registration dates.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Max Event Capacity *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={basic.maxCapacity}
                    onChange={(e) => setBasic({ ...basic, maxCapacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Registration Start Date
                  </label>
                  <input
                    type="date"
                    value={basic.registrationStartDate}
                    onChange={(e) =>
                      setBasic({ ...basic, registrationStartDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Registration End Date
                  </label>
                  <input
                    type="date"
                    value={basic.registrationEndDate}
                    onChange={(e) => setBasic({ ...basic, registrationEndDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Ticket Categories</h3>
                  <button
                    type="button"
                    onClick={addTicketCategory}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Ticket Tier</span>
                  </button>
                </div>

                {ticketCategories.map((ticket, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 border border-slate-200 rounded-xl items-center"
                  >
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Category Name (e.g. General, VIP)
                      </label>
                      <input
                        type="text"
                        value={ticket.name}
                        onChange={(e) => updateTicket(idx, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        value={ticket.description}
                        onChange={(e) => updateTicket(idx, 'description', e.target.value)}
                        placeholder="Who is this pass for?"
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Seat Limit
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={ticket.quantity}
                        onChange={(e) => updateTicket(idx, 'quantity', e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end pt-4">
                      <button
                        type="button"
                        onClick={() => removeTicket(idx)}
                        disabled={ticketCategories.length <= 1}
                        className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-xl"
                >
                  Previous
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('draft')}
                    className="px-4 py-2.5 bg-slate-800 text-white text-sm font-medium rounded-xl hover:bg-slate-900"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('published')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save & Publish Event</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
