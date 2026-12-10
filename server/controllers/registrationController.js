const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { sendRegistrationEmail } = require("../utils/sendEmail");

// Clean Registration ID Generator (e.g., TECH8965655)
const generateRegistrationId = (eventName = "EVENT") => {
  const prefix =
    eventName
      .replace(/[^a-zA-Z]/g, "")
      .toUpperCase()
      .slice(0, 4)
      .padEnd(4, "X") || "EVNT";

  const randomNumbers = Math.floor(1000000 + Math.random() * 9000000);
  return `${prefix}${randomNumbers}`;
};

// POST /api/registrations/public/:slug
const registerParticipant = async (req, res) => {
  try {
    const { ticketCategoryId, responses } = req.body;

    const event = await Event.findOne({ slug: req.params.slug.toLowerCase() });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.status !== "published") {
      return res
        .status(400)
        .json({ message: "Registrations are currently closed for this event" });
    }

    // Check registration window dates
    const today = new Date().toISOString().split("T")[0];
    if (event.registrationStartDate && today < event.registrationStartDate) {
      return res
        .status(400)
        .json({
          message: `Registrations open on ${event.registrationStartDate}`,
        });
    }
    if (event.registrationEndDate && today > event.registrationEndDate) {
      return res
        .status(400)
        .json({ message: "Registration deadline has passed" });
    }

    // Check overall event capacity
    const totalBooked = event.ticketCategories.reduce(
      (sum, t) => sum + t.bookedCount,
      0,
    );
    if (totalBooked >= event.maxCapacity) {
      return res
        .status(400)
        .json({ message: "Event has reached maximum registration capacity" });
    }

    // Check ticket category
    const ticket = event.ticketCategories.id(ticketCategoryId);
    if (!ticket) {
      return res
        .status(400)
        .json({ message: "Please select a valid ticket category" });
    }
    if (ticket.bookedCount >= ticket.quantity) {
      return res
        .status(400)
        .json({ message: `${ticket.name} tickets are sold out` });
    }

    // Server-side validation of dynamic form fields
    const submitted = responses || {};
    for (const field of event.formFields) {
      const value = submitted[field.id];
      const isEmpty =
        value === undefined ||
        value === null ||
        (typeof value === "string" && value.trim() === "") ||
        (Array.isArray(value) && value.length === 0);

      if (field.required && isEmpty) {
        return res.status(400).json({ message: `${field.label} is required` });
      }

      if (!isEmpty && field.type === "email") {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(value).trim())) {
          return res
            .status(400)
            .json({ message: `Please enter a valid email for ${field.label}` });
        }
      }

      if (!isEmpty && field.type === "phone") {
        const phoneRegex = /^[0-9+\-\s()]{7,15}$/;
        if (!phoneRegex.test(String(value).trim())) {
          return res
            .status(400)
            .json({
              message: `Please enter a valid phone number for ${field.label}`,
            });
        }
      }
    }

    // Extract standard participant summary fields
    const nameField = event.formFields.find((f) =>
      f.label.toLowerCase().includes("name"),
    );
    const emailField = event.formFields.find((f) => f.type === "email");
    const phoneField = event.formFields.find((f) => f.type === "phone");

    const participantName =
      (nameField && submitted[nameField.id]) ||
      submitted.fullName ||
      "Participant";
    const participantEmail =
      (emailField && submitted[emailField.id]) || submitted.email || "";
    const participantPhone =
      (phoneField && submitted[phoneField.id]) || submitted.phone || "";

    if (!participantEmail) {
      return res.status(400).json({ message: "Participant email is required" });
    }

    let regId = generateRegistrationId();
    while (await Registration.findOne({ registrationId: regId })) {
      regId = generateRegistrationId();
    }

    const registration = await Registration.create({
      registrationId: regId,
      event: event._id,
      organization: event.organization,
      ticketCategoryId: ticket._id,
      ticketCategoryName: ticket.name,
      participantName: String(participantName).trim(),
      participantEmail: String(participantEmail).trim().toLowerCase(),
      participantPhone: String(participantPhone).trim(),
      responses: submitted,
    });

    // Increment bookedCount
    ticket.bookedCount += 1;
    await event.save();

    await sendRegistrationEmail({
      to: registration.participantEmail,
      participantName: registration.participantName,
      eventName: event.name,
      eventDate: event.date,
      eventTime: `${event.startTime} - ${event.endTime}`,
      venue: event.venue,
      ticketCategoryName: ticket.name,
      registrationId: registration.registrationId,
    });

    res.status(201).json({
      message: "Registration successful",
      registration,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Registration failed" });
  }
};

// GET /api/registrations/event/:eventId (Organizer protected)
const getEventParticipants = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      organization: req.org._id,
    });

    if (!event) {
      return res
        .status(404)
        .json({ message: "Event not found or access denied" });
    }

    const { search, ticketCategory, date } = req.query;
    const query = { event: event._id };

    if (ticketCategory && ticketCategory !== "all") {
      query.ticketCategoryName = ticketCategory;
    }

    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      query.createdAt = { $gte: start, $lte: end };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { participantName: regex },
        { participantEmail: regex },
        { participantPhone: regex },
        { registrationId: regex },
      ];
    }

    const participants = await Registration.find(query).sort({ createdAt: -1 });
    res.json({ event, participants });
  } catch (error) {
    res
      .status(500)
      .json({ message: error.message || "Failed to fetch participants" });
  }
};

module.exports = { registerParticipant, getEventParticipants };
