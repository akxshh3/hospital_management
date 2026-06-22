import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { bookAppointment } from "../api.js";

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

const TIME_SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

export default function BookingModal({ doctor, onClose, onBooked }) {
  const { user } = useAuth();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!date || !time) {
      setError("Pick a date and time to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const appointmentTime = time.length === 5 ? `${time}:00` : time;
      const response = await bookAppointment({
        patient: user.id,
        doctor: doctor.id,
        appointment_date: date,
        appointment_time: appointmentTime,
      });
      setReceipt(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2 style={{color: "green"}}>✅ Booking Confirmed</h2>
            <button className="modal-close" onClick={() => { onClose(); onBooked(); }}>&times;</button>
          </div>
          <div className="receipt-details" style={{ margin: "1.5rem 0", lineHeight: "1.6" }}>
            <p><strong>Booking ID:</strong> #{receipt.id}</p>
            <p><strong>Queue Number:</strong> <span style={{fontSize:"1.2rem", fontWeight:"bold", color:"#007bff"}}>{receipt.queue_number}</span></p>
            <p><strong>Doctor:</strong> Dr. {doctor.name}</p>
            <p><strong>Date:</strong> {receipt.appointment_date}</p>
            <p><strong>Time:</strong> {receipt.appointment_time}</p>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={() => { onClose(); onBooked(); }}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Book appointment</h2>
            <p className="modal-doctor-sub">
              with Dr. {doctor.name} &middot; {doctor.specialization}
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field">
              <label htmlFor="appt-date">Date</label>
              <input
                id="appt-date"
                type="date"
                min={todayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Select Time</label>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                {TIME_SLOTS.map(slot => (
                  <button 
                    key={slot} 
                    type="button" 
                    onClick={() => setTime(slot)}
                    style={{ 
                      padding: "0.5rem", 
                      border: "1px solid #ccc", 
                      borderRadius: "4px",
                      background: time === slot ? "#007bff" : "white",
                      color: time === slot ? "white" : "black",
                      cursor: "pointer"
                    }}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Booking..." : "Confirm booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
