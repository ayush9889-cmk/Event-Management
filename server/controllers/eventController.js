const Event = require('../models/Event');
const Registration = require('../models/Registration');

const createSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const getUniqueSlug = async (baseName, excludeId = null) => {
  let slug = createSlug(baseName) || 'event';
  let counter = 1;
  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Event.findOne(query);
    if (!existing) return slug;
    slug = `${createSlug(baseName)}-${counter}`;
    counter++;
  }
};

// GET /api/events/dashboard/stats
const getDashboardStats = async (req, res) => {
  try {
    const events = await Event.find({ organization: req.org._id }).sort({ createdAt: -1 });
    const registrations = await Registration.find({ organization: req.org._id })
      .populate('event', 'name slug')
      .sort({ createdAt: -1 })
      .limit(10);

    const totalEvents = events.length;
    const activeEvents = events.filter((e) => e.status === 'published').length;
    const totalRegistrations = await Registration.countDocuments({ organization: req.org._id });

    res.json({
      stats: { totalEvents, activeEvents, totalRegistrations },
      events,
      recentRegistrations: registrations,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load dashboard' });
  }
};

// GET /api/events/my
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organization: req.org._id }).sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/events/my/:id
const getMyEventById = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or access denied' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/events
const createEvent = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      date,
      startTime,
      endTime,
      mode,
      venue,
      organizerDetails,
      contactEmail,
      contactPhone,
      status,
      registrationStartDate,
      registrationEndDate,
      maxCapacity,
      theme,
      sections,
      formFields,
      ticketCategories,
    } = req.body;

    if (!name || !description || !date || !startTime || !endTime || !venue || !contactEmail) {
      return res.status(400).json({ message: 'Please fill all required event fields' });
    }

    const parsedTheme = typeof theme === 'string' ? JSON.parse(theme) : theme || {};
    const parsedSections = typeof sections === 'string' ? JSON.parse(sections) : sections || [];
    const parsedFormFields = typeof formFields === 'string' ? JSON.parse(formFields) : formFields || [];
    const parsedTickets =
      typeof ticketCategories === 'string' ? JSON.parse(ticketCategories) : ticketCategories || [];

    if (!parsedTickets.length) {
      return res.status(400).json({ message: 'Add at least one free ticket category' });
    }

    const slug = await getUniqueSlug(name);

    const bannerPath =
      req.files && req.files.banner ? `/uploads/${req.files.banner[0].filename}` : req.body.banner || '';
    const logoPath =
      req.files && req.files.logo ? `/uploads/${req.files.logo[0].filename}` : req.body.logo || '';

    const event = await Event.create({
      organization: req.org._id,
      name: name.trim(),
      slug,
      description,
      category: category || 'Conference',
      date,
      startTime,
      endTime,
      mode: mode || 'offline',
      venue,
      organizerDetails: organizerDetails || req.org.name,
      contactEmail,
      contactPhone: contactPhone || req.org.phone,
      banner: bannerPath,
      logo: logoPath,
      status: status || 'draft',
      registrationStartDate: registrationStartDate || '',
      registrationEndDate: registrationEndDate || '',
      maxCapacity: Number(maxCapacity) || 100,
      theme: parsedTheme,
      sections: parsedSections,
      formFields: parsedFormFields,
      ticketCategories: parsedTickets,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create event' });
  }
};

// PUT /api/events/:id
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or access denied' });
    }

    const updates = { ...req.body };

    if (updates.name && updates.name.trim() !== event.name) {
      updates.slug = await getUniqueSlug(updates.name, event._id);
    }

    if (typeof updates.theme === 'string') updates.theme = JSON.parse(updates.theme);
    if (typeof updates.sections === 'string') updates.sections = JSON.parse(updates.sections);
    if (typeof updates.formFields === 'string') updates.formFields = JSON.parse(updates.formFields);
    if (typeof updates.ticketCategories === 'string') {
      updates.ticketCategories = JSON.parse(updates.ticketCategories);
    }

    if (req.files && req.files.banner) {
      updates.banner = `/uploads/${req.files.banner[0].filename}`;
    }
    if (req.files && req.files.logo) {
      updates.logo = `/uploads/${req.files.logo[0].filename}`;
    }

    Object.assign(event, updates);
    await event.save();

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update event' });
  }
};

// PATCH /api/events/:id/status
const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['draft', 'published', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or access denied' });
    }

    event.status = status;
    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found or access denied' });
    }

    await Registration.deleteMany({ event: event._id });
    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/events/public/list (Public list of published events)
const getPublishedEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: { $in: ['published', 'closed'] } })
      .populate('organization', 'name logo')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/events/public/:slug (Public landing page by slug)
const getPublicEventBySlug = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug.toLowerCase(),
      status: { $in: ['published', 'closed'] },
    }).populate('organization', 'name logo email phone description');

    if (!event) {
      return res.status(404).json({ message: 'Event not found or not published yet' });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getMyEvents,
  getMyEventById,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getPublishedEvents,
  getPublicEventBySlug,
};
