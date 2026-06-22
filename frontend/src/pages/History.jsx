import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAppointments } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function formatDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(":");
  const d = new Date();
  d.setHours(Number(h), Number(m), 0);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export default function History() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAppointments(user.id);
      setAppointments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const { upcoming, past } = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const up = [];
    const pa = [];
    for (const appt of appointments) {
      if (appt.appointment_date >= todayStr) up.push(appt);
      else pa.push(appt);
    }
    up.sort((a, b) => `${a.appointment_date}${a.appointment_time}`.localeCompare(`${b.appointment_date}${b.appointment_time}`));
    pa.sort((a, b) => `${b.appointment_date}${b.appointment_time}`.localeCompare(`${a.appointment_date}${a.appointment_time}`));
    return { upcoming: up, past: pa };
  }, [appointments]);

  function renderAppointment(appt) {
    return (
      <div className="tab-card appointment-card" key={appt.id}>
        <div>
          <h3>Dr. {appt.doctor_name}</h3>
          <p className="appointment-when">
            {formatDate(appt.appointment_date)} &middot; {formatTime(appt.appointment_time)}
          </p>
          {appt.queue_number && (
            <p className="appointment-when" style={{ marginTop: "4px", fontSize: "12px", color: "var(--muted)", display: "flex", gap: "12px" }}>
              <span><strong>Booking ID:</strong> #{appt.id}</span>
              <span><strong>Queue Number:</strong> <span style={{ color: "var(--primary)", fontWeight: "bold" }}>{appt.queue_number}</span></span>
            </p>
          )}
        </div>
        <div className="appointment-meta">
          <StatusBadge status={appt.status} />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <p className="page-eyebrow">Step 2 of 2</p>
        <h1>My appointments</h1>
        <p>Everything you've booked, upcoming and past, in one place.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-state">Loading your appointments&hellip;</div>}

      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">
          <h3>No appointments yet</h3>
          <p>Book a consultation with one of our doctors to get started.</p>
          <Link to="/doctors" className="btn btn-primary">
            Browse doctors
          </Link>
        </div>
      )}

      {!loading && upcoming.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 16, marginBottom: 12 }}>Upcoming</h2>
          {upcoming.map(renderAppointment)}
        </div>
      )}

      {!loading && past.length > 0 && (
        <div>
          <h2 style={{ fontSize: 16, marginBottom: 12 }}>Past</h2>
          {past.map(renderAppointment)}
        </div>
      )}
    </div>
  );
}
