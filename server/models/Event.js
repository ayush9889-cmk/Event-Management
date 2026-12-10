const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'],
      required: true,
    },
    title: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const formFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'short_text',
        'long_text',
        'email',
        'phone',
        'number',
        'dropdown',
        'radio',
        'checkbox',
        'date',
      ],
      required: true,
    },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    options: [{ type: String }],
  },
  { _id: false }
);

const ticketCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  bookedCount: { type: Number, default: 0, min: 0 },
});

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    category: {
      type: String,
      default: 'Conference',
    },
    date: {
      type: String,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    mode: {
      type: String,
      enum: ['offline', 'online'],
      default: 'offline',
    },
    venue: {
      type: String,
      required: [true, 'Venue or meeting link is required'],
    },
    organizerDetails: {
      type: String,
      default: '',
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
    },
    contactPhone: {
      type: String,
      default: '',
    },
    banner: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed'],
      default: 'draft',
    },
    registrationStartDate: {
      type: String,
      default: '',
    },
    registrationEndDate: {
      type: String,
      default: '',
    },
    maxCapacity: {
      type: Number,
      default: 100,
      min: 1,
    },
    theme: {
      primaryColor: { type: String, default: '#2563eb' },
      fontFamily: { type: String, default: 'Inter, sans-serif' },
      headline: { type: String, default: '' },
      highlights: [{ type: String }],
    },
    sections: [sectionSchema],
    formFields: [formFieldSchema],
    ticketCategories: [ticketCategorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
