# EventHub - Event Management & Registration Platform

Hi! This is my full-stack MERN project built for the Addon Shareware hiring assignment. It lets organizations create an account, build custom event landing pages without coding, set up dynamic registration forms, manage free ticket tiers, and export attendee data from a dashboard.

## Important Links

- **Live App (Render):** [Paste your Render Frontend URL here]
- **Backend API (Render):** [Paste your Render Backend URL here]
- **Demo Video (Loom / YouTube):** [Paste your 3-5 min walkthrough link here]

### Test Organization Login

_(I have already created this account and published a sample event so you can test the dashboard directly)_

- **Email:** `events@quantumclub.org`
- **Password:** `EventHub@123`

---

## Tech Stack & Why I Used It

- **Frontend:** React (Vite), React Router, Tailwind CSS, Axios, Lucide Icons
  - _Reason:_ React made it easier to manage state across the multi-step event builder and live landing page preview. Tailwind helped me build clean, responsive screens quickly without writing huge CSS files.
- **Backend:** Node.js & Express.js
  - _Reason:_ Simple and fast to set up REST APIs for authentication, event CRUD, and public registrations.
- **Database:** MongoDB (Mongoose)
  - _Reason:_ Every event has different landing page sections and custom form fields, so participant responses don't follow a fixed column structure. MongoDB documents store nested arrays and dynamic form answers much more cleanly than rigid SQL tables.
- **Auth & File Uploads:** JWT, bcryptjs, Multer
  - _Reason:_ Passwords are hashed with bcrypt, and JWT protects all organization routes. On the server, I also check `event.organization === req.org._id` so one organization can never view or modify another organization's events. Multer handles local logo and banner uploads.
- **Email & QR Tickets:** Nodemailer + `qrcode`
  - _Reason:_ Nodemailer sends confirmation emails on registration, and the `qrcode` library generates a scannable entry pass that participants can download as a PNG right after registering.

---

## What Works (Completed Features)

I focused on making all 9 core modules solid and bug-free end to end:

1. **Organization Auth:** Sign-up (name, email, phone, password, logo, description), login, logout, and backend ownership protection.
2. **Organization Dashboard:** Shows total events, active events, total registrations, upcoming/past event tabs, and recent sign-ups.
3. **Event Creation:** Basic event info, online/offline mode, timings, contact details, plus banner and logo uploads.
4. **Landing Page Builder:** Theme color picker, font selector, custom headline, highlight badges, toggleable/editable sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact), Up/Down section ordering, and a Live Preview toggle.
5. **Dynamic Form Builder:** Add or remove custom registration fields (Short Text, Long Text, Email, Phone, Number, Dropdown, Radio, Checkbox, Date), set custom options, and mark fields mandatory or optional.
6. **Ticket Categories & Capacity:** Multiple free ticket categories per event with individual seat counts, max event capacity, registration start/end dates, live remaining seats display, and automatic cutoff when full.
7. **Public Event Link:** Generates a readable URL like `/event/your-event-name` where anyone can register without logging in. Organizers can publish, unpublish, or close registrations anytime.
8. **Participant Registration & QR Pass:** Saves all custom form answers in MongoDB, creates a unique event-prefixed ID (like `TECH8965655`), sends a confirmation email, and gives the user a downloadable QR ticket pass.
9. **Event Management & CSV Export:** Per-event stats, category-wise seat breakdown, search by name/email/phone/ID, filter by ticket type or date, view full participant responses, and download everything as a `.csv` file.

---

## Database Structure

- **Organization:** `name`, `email`, `phone`, `password`, `logo`, `description`
- **Event:** `organization` (ref), `name`, `slug`, `description`, `category`, `date`, `startTime`, `endTime`, `mode`, `venue`, `contactEmail`, `contactPhone`, `banner`, `logo`, `status`, `registrationStartDate`, `registrationEndDate`, `maxCapacity`, `theme`, `sections[]`, `formFields[]`, `ticketCategories[]`
- **Registration:** `registrationId`, `event` (ref), `organization` (ref), `ticketCategoryId`, `ticketCategoryName`, `participantName`, `participantEmail`, `participantPhone`, `responses`

---

## How to Run Locally

### 1. Clone the repo

```bash
git clone <your-github-repo-link>
cd event-management-platform
```
