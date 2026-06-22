import { useState } from "react";
import { useNavigate } from "react-router-dom";

// We export this so the Doctors page can use the same mapping!
export const SYMPTOMS = {
  "Kidney Issues / Stones": "Kidney Surgeon",
  "Severe Injury / Accident": "Emergency Dept",
  "Toothache / Cavity": "Dental",
  "Body Pain / Post-surgery": "Physiotherapy",
  "Mental Health / Anxiety": "Psychiatrist",
  "Heart Pain": "Cardiologist",
  "Fever / Cold": "General Physician",
};

export default function Dashboard() {
  const [concern, setConcern] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    if (concern) {
      // Pass the selected concern into the URL as a query parameter
      navigate(`/doctors?concern=${encodeURIComponent(concern)}`);
    } else {
      navigate(`/doctors`);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Welcome to the Clinic</h1>
        <p>Let's find the right doctor for you.</p>
      </div>
      
      <div className="tab-card" style={{ maxWidth: "500px", margin: "2rem auto", padding: "2rem" }}>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="concern-select" style={{ fontSize: "1.2rem", marginBottom: "1rem", display: "block" }}>
              What is your primary concern today?
            </label>
            <select 
              id="concern-select" 
              value={concern} 
              onChange={(e) => setConcern(e.target.value)}
              style={{ padding: "0.8rem", width: "100%", borderRadius: "4px", border: "1px solid #ccc", marginBottom: "1.5rem" }}
              required
            >
              <option value="" disabled>Select your concern...</option>
              {Object.keys(SYMPTOMS).map(sym => (
                <option key={sym} value={sym}>{sym}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "1rem" }}>
            Find Available Doctors
          </button>
        </form>
      </div>
    </div>
  );
}