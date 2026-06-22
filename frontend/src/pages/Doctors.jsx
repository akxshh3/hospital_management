import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { fetchDoctors } from "../api.js";
import BookingModal from "../components/BookingModal.jsx";
import { SYMPTOMS } from "./Dashboard.jsx"; 

export default function Doctors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const concernQuery = searchParams.get("concern") || "";
  
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    loadDoctors();
  }, []);

  async function loadDoctors() {
    setLoading(true);
    try {
      const data = await fetchDoctors();
      setDoctors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleBooked() {
    setBookingDoctor(null);
    setConfirmation("Appointment booked. You'll find it under My appointments.");
    window.setTimeout(() => setConfirmation(""), 5000);
  }

  // Filter logic based on the Dashboard selection with Dentist/Dental normalization
  const requiredSpecialization = concernQuery ? SYMPTOMS[concernQuery] : null;
  const filteredDoctors = requiredSpecialization 
    ? doctors.filter(doc => {
        const docSpec = doc.specialization.toLowerCase();
        const reqSpec = requiredSpecialization.toLowerCase();
        if (reqSpec === "dental" || reqSpec === "dentist") {
          return docSpec === "dental" || docSpec === "dentist";
        }
        return docSpec === reqSpec;
      })
    : doctors;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Our Specialists</h1>
        <p>Choose a doctor below to book a consultation.</p>
        
        <div style={{ marginTop: "1.2rem", display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
          <label htmlFor="concern-select-filter" style={{ fontWeight: 500, fontSize: "14px", color: "var(--ink)" }}>
            What is your concern?
          </label>
          <select 
            id="concern-select-filter" 
            value={concernQuery} 
            onChange={(e) => {
              const val = e.target.value;
              if (val) {
                setSearchParams({ concern: val });
              } else {
                setSearchParams({});
              }
            }}
            style={{ 
              padding: "0.5rem 0.8rem", 
              borderRadius: "var(--radius-sm)", 
              border: "1px solid var(--line)",
              fontFamily: "var(--font-body)",
              fontSize: "14px",
              background: "var(--surface)",
              color: "var(--ink)"
            }}
          >
            <option value="">View All Specializations</option>
            {Object.keys(SYMPTOMS).map(sym => (
              <option key={sym} value={sym}>{sym}</option>
            ))}
          </select>
        </div>
      </div>

      {confirmation && <div className="alert alert-success">{confirmation}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-state">Loading doctors&hellip;</div>}

      {!loading && !error && filteredDoctors.length === 0 && (
        <div className="empty-state">
          <h3>No doctors found</h3>
          <p>We couldn't find any {requiredSpecialization || "doctors"} available right now.</p>
        </div>
      )}

      {!loading && filteredDoctors.length > 0 && (
        <div className="doctor-grid">
          {filteredDoctors.map((doctor) => (
            <div className="tab-card doctor-card" key={doctor.id}>
              <div className="doctor-info">
                <span className="doctor-specialization">{doctor.specialization}</span>
                <h3>Dr. {doctor.name}</h3>
                <div className="doctor-contact">
                  <span>{doctor.email}</span>
                  <span>{doctor.phone}</span>
                </div>
              </div>
              <div className="doctor-actions">
                <button className="btn btn-primary" onClick={() => setBookingDoctor(doctor)}>
                  Book appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {bookingDoctor && (
        <BookingModal
          doctor={bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}