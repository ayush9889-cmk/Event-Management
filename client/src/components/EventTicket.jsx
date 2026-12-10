import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Calendar,
  Clock,
  MapPin,
  Download,
  Printer,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function EventTicket({ event, confirmation }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const primaryColor = event?.theme?.primaryColor || "#2563eb";

  useEffect(() => {
    if (!confirmation || !event) return;

    const payload = JSON.stringify({
      registrationId: confirmation.registrationId,
      event: event.name,
      attendee: confirmation.participantName,
      ticket: confirmation.ticketCategoryName,
      date: event.date,
    });

    QRCode.toDataURL(payload, {
      width: 260,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("QR generation error:", err));
  }, [confirmation, event]);

  // High-resolution PNG ticket generator using HTML5 Canvas
  const handleDownloadPNG = () => {
    if (!qrDataUrl) return;

    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 420;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer Border
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    // Left Colored Header Strip
    ctx.fillStyle = primaryColor;
    ctx.fillRect(12, 12, 24, canvas.height - 24);

    // Top Event Category Pill
    ctx.fillStyle = primaryColor;
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(
      `${(event.category || "EVENT").toUpperCase()} • OFFICIAL ENTRY PASS`,
      58,
      56,
    );

    // Event Name
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 30px sans-serif";
    const title =
      event.name.length > 34 ? `${event.name.slice(0, 34)}...` : event.name;
    ctx.fillText(title, 58, 102);

    // Hosted By
    ctx.fillStyle = "#64748b";
    ctx.font = "16px sans-serif";
    ctx.fillText(
      `Hosted by ${event.organization?.name || event.organizerDetails || "Event Organizer"}`,
      58,
      132,
    );

    // Divider line
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(58, 155);
    ctx.lineTo(590, 155);
    ctx.stroke();

    // Attendee & Pass Info Grid
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("ATTENDEE NAME", 58, 188);
    ctx.fillText("TICKET CATEGORY", 340, 188);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(confirmation.participantName, 58, 215);

    ctx.fillStyle = primaryColor;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`${confirmation.ticketCategoryName} (FREE)`, 340, 215);

    // Date, Time & Venue
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("DATE & TIME", 58, 260);
    ctx.fillText("VENUE / MODE", 340, 260);

    ctx.fillStyle = "#1e293b";
    ctx.font = "16px sans-serif";
    ctx.fillText(
      `${event.date} | ${event.startTime} - ${event.endTime}`,
      58,
      285,
    );
    const shortVenue =
      event.venue.length > 30 ? `${event.venue.slice(0, 30)}...` : event.venue;
    ctx.fillText(shortVenue, 340, 285);

    // Registration ID Footer Box
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(58, 315, 530, 62);
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("REGISTRATION ID", 76, 338);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px monospace";
    ctx.fillText(confirmation.registrationId, 76, 364);

    // Perforated Vertical Line
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(620, 24);
    ctx.lineTo(620, canvas.height - 24);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw QR Code on Right Stub
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 655, 75, 200, 200);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText(confirmation.registrationId, 755, 305);

      ctx.fillStyle = "#64748b";
      ctx.font = "12px sans-serif";
      ctx.fillText("Scan at Entry Check-in", 755, 330);

      const link = document.createElement("a");
      link.download = `${confirmation.registrationId}-EventPass.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  return (
    <div className="space-y-4">
      {/* Confirmation Banner */}
      <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
        <div>
          <p className="font-semibold">Registration Confirmed!</p>
          <p className="text-xs text-emerald-700">
            Confirmation sent to{" "}
            <strong>{confirmation.participantEmail}</strong>
          </p>
        </div>
      </div>

      {/* Visual Boarding-Pass Style Ticket */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden">
        {/* Colored Top Header */}
        <div
          className="px-5 py-4 text-white relative"
          style={{ backgroundColor: primaryColor }}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider opacity-90">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {event.category} Pass
            </span>
            <span className="px-2 py-0.5 rounded bg-black/20">
              ADMIT ONE • FREE
            </span>
          </div>
          <h3 className="text-lg font-bold mt-1.5 leading-snug">
            {event.name}
          </h3>
          <p className="text-xs text-white/85 mt-0.5">
            {event.organization?.name || event.organizerDetails}
          </p>
        </div>

        {/* Ticket Body */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-400 font-semibold uppercase text-[10px]">
                Attendee
              </p>
              <p className="font-bold text-slate-900 text-sm mt-0.5 truncate">
                {confirmation.participantName}
              </p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold uppercase text-[10px]">
                Ticket Tier
              </p>
              <span
                className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {confirmation.ticketCategoryName}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{event.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {event.startTime} - {event.endTime}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>

        {/* Perforated Tear Divider with Semi-circle Cutouts */}
        <div className="relative flex items-center">
          <div className="w-4 h-8 bg-slate-50 border-r border-t border-b border-slate-200 rounded-r-full -ml-[1px]" />
          <div className="flex-1 border-t-2 border-dashed border-slate-300 mx-2" />
          <div className="w-4 h-8 bg-slate-50 border-l border-t border-b border-slate-200 rounded-l-full -mr-[1px]" />
        </div>

        {/* Bottom QR Code Stub */}
        <div className="p-5 bg-slate-50/70 flex flex-col items-center text-center">
          {qrDataUrl ? (
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm">
              <img
                src={qrDataUrl}
                alt="Event Entry QR Code"
                className="w-36 h-36"
              />
            </div>
          ) : (
            <div className="w-36 h-36 rounded-xl bg-slate-100 animate-pulse" />
          )}

          <p className="mt-3 font-mono text-sm font-bold tracking-wider text-slate-900">
            {confirmation.registrationId}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Present this QR pass at the event check-in desk
          </p>
        </div>
      </div>

      {/* Download & Print Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPNG}
          style={{ backgroundColor: primaryColor }}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-white text-xs font-semibold rounded-xl shadow-sm hover:opacity-95 transition"
        >
          <Download className="w-4 h-4" />
          <span>Download Pass (PNG)</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save PDF</span>
        </button>
      </div>
    </div>
  );
}
