const nodemailer = require("nodemailer");
const QRCode = require("qrcode");
const PDFDocument = require("pdfkit");

// Helper: Generate a clean, printable PDF Ticket with embedded QR Code
const generateTicketPDF = ({
  participantName,
  participantEmail,
  eventName,
  eventDate,
  eventTime,
  venue,
  ticketCategoryName,
  registrationId,
  qrBuffer,
}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 45 });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Outer Ticket Card Container
      doc
        .roundedRect(45, 45, 505, 360, 14)
        .lineWidth(1.5)
        .strokeColor("#cbd5e1")
        .stroke();

      // Top Navy/Blue Header Banner
      doc.save();
      doc.roundedRect(45, 45, 505, 95, 14).clip();
      doc.rect(45, 45, 505, 95).fill("#1e3a8a");
      doc.restore();

      doc
        .fillColor("#93c5fd")
        .font("Helvetica-Bold")
        .fontSize(9)
        .text("OFFICIAL EVENT ENTRY PASS  •  ADMIT ONE", 70, 65, {
          characterSpacing: 1.2,
        });

      doc
        .fillColor("#ffffff")
        .font("Helvetica-Bold")
        .fontSize(20)
        .text(eventName, 70, 84, { width: 455, ellipsis: true });

      // Left Column: Attendee & Event Details
      doc
        .fillColor("#64748b")
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .text("ATTENDEE NAME", 70, 165);
      doc
        .fillColor("#0f172a")
        .font("Helvetica-Bold")
        .fontSize(13)
        .text(participantName, 70, 178, {
          width: 260,
        });

      doc
        .fillColor("#64748b")
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .text("REGISTERED EMAIL", 70, 208);
      doc
        .fillColor("#334155")
        .font("Helvetica")
        .fontSize(10.5)
        .text(participantEmail, 70, 221, {
          width: 260,
        });

      doc
        .fillColor("#64748b")
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .text("DATE & TIME", 70, 250);
      doc
        .fillColor("#0f172a")
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .text(`${eventDate}  |  ${eventTime}`, 70, 263, { width: 260 });

      doc
        .fillColor("#64748b")
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .text("VENUE / LOCATION", 70, 292);
      doc
        .fillColor("#334155")
        .font("Helvetica")
        .fontSize(10.5)
        .text(venue, 70, 305, {
          width: 260,
        });

      // Ticket Tier Badge
      doc.roundedRect(70, 345, 230, 34, 6).fill("#eff6ff");
      doc
        .fillColor("#1d4ed8")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(`PASS: ${ticketCategoryName.toUpperCase()} (FREE)`, 82, 357);

      // Vertical Perforated Tear Line
      doc
        .moveTo(355, 155)
        .lineTo(355, 390)
        .dash(5, { space: 4 })
        .lineWidth(1)
        .strokeColor("#94a3b8")
        .stroke()
        .undash();

      // Right Column: QR Code & Registration ID
      doc.image(qrBuffer, 385, 168, { width: 135, height: 135 });

      doc
        .fillColor("#64748b")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("REGISTRATION ID", 365, 315, { width: 175, align: "center" });

      doc
        .fillColor("#0f172a")
        .font("Courier-Bold")
        .fontSize(13)
        .text(registrationId, 365, 329, { width: 175, align: "center" });

      doc
        .fillColor("#64748b")
        .font("Helvetica")
        .fontSize(8.5)
        .text("Present this QR pass at entry", 365, 352, {
          width: 175,
          align: "center",
        });

      // Footer Note below Ticket
      doc
        .fillColor("#94a3b8")
        .font("Helvetica")
        .fontSize(9)
        .text(
          "This is an electronically generated entry pass. Please carry a valid ID along with this ticket if required by the organizer.",
          45,
          425,
          { width: 505, align: "center" },
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

const sendRegistrationEmail = async ({
  to,
  participantName,
  eventName,
  eventDate,
  eventTime,
  venue,
  ticketCategoryName,
  registrationId,
}) => {
  // 1. Generate high-res QR Code PNG buffer
  const qrPayload = JSON.stringify({
    registrationId,
    event: eventName,
    attendee: participantName,
    ticket: ticketCategoryName,
    date: eventDate,
  });

  const qrBuffer = await QRCode.toBuffer(qrPayload, {
    width: 300,
    margin: 2,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  // 2. Generate downloadable PDF Ticket
  const pdfBuffer = await generateTicketPDF({
    participantName,
    participantEmail: to,
    eventName,
    eventDate,
    eventTime,
    venue,
    ticketCategoryName,
    registrationId,
    qrBuffer,
  });

  // 3. Professional HTML Email Template
  const subject = `Confirmed: Your Entry Pass for ${eventName} (${registrationId})`;
  const html = `
    <div style="background-color: #f1f5f9; padding: 32px 16px; font-family: 'Segoe UI', Arial, sans-serif;">
      <div style="max-width: 580px; margin: auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1e3a8a, #2563eb); padding: 28px 32px; color: #ffffff;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #bfdbfe; font-weight: bold;">
            Registration Confirmed • Official E-Ticket
          </p>
          <h1 style="margin: 8px 0 0; font-size: 24px; line-height: 1.3;">${eventName}</h1>
        </div>

        <!-- Greeting -->
        <div style="padding: 28px 32px;">
          <p style="margin: 0 0 12px; font-size: 15px; color: #1e293b;">
            Hello <strong>${participantName}</strong>,
          </p>
          <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #475569;">
            Thank you for registering! Your spot has been reserved. Your printable <strong>PDF Entry Ticket</strong> is attached to this email, and you can also scan the QR code below at check-in.
          </p>

          <!-- Ticket Summary Card -->
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #f8fafc;">
            <div style="padding: 18px 20px; border-bottom: 2px dashed #cbd5e1;">
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px; color: #334155;">
                <tr>
                  <td style="padding: 6px 0; color: #64748b; width: 38%;">Registration ID</td>
                  <td style="padding: 6px 0; font-family: monospace; font-size: 15px; font-weight: bold; color: #0f172a;">${registrationId}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;">Ticket Category</td>
                  <td style="padding: 6px 0; font-weight: bold; color: #2563eb;">${ticketCategoryName} (FREE)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;">Date &amp; Time</td>
                  <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${eventDate} • ${eventTime}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;">Venue / Link</td>
                  <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${venue}</td>
                </tr>
              </table>
            </div>

            <!-- Inline QR Stub -->
            <div style="padding: 22px; text-align: center; background: #ffffff;">
              <img src="cid:event_qr_ticket" alt="Event Entry QR Code" style="width: 175px; height: 175px; display: block; margin: auto; border: 1px solid #e2e8f0; padding: 8px; border-radius: 10px;" />
              <p style="margin: 12px 0 2px; font-family: monospace; font-size: 15px; font-weight: bold; letter-spacing: 1px; color: #0f172a;">
                ${registrationId}
              </p>
              <p style="margin: 0; font-size: 12px; color: #64748b;">
                Show this QR code or the attached PDF pass at the entrance
              </p>
            </div>
          </div>

          <p style="margin: 22px 0 0; font-size: 12px; color: #94a3b8; text-align: center;">
            Need help? Reply directly to the event organizer listed on the event page.
          </p>
        </div>
      </div>
    </div>
  `;

  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    console.log(
      `[Email Log] PDF Ticket & Email prepared for ${to} | ID: ${registrationId}`,
    );
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to,
      subject,
      html,
      attachments: [
        {
          filename: `${registrationId}-Ticket.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
        {
          filename: `${registrationId}-QR.png`,
          content: qrBuffer,
          cid: "event_qr_ticket",
        },
      ],
    });
  } catch (err) {
    console.error("Email delivery warning:", err.message);
  }
};

module.exports = { sendRegistrationEmail };
