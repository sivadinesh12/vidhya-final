import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; 
import "./index.css"; 
import { auth, saveSession } from "../../services/api";

import vidyaIcon from "../../assets/vidya_icon.png"; 
import vidyaText from "../../assets/vidya_text.png"; 

export default function AdminLogin({ onLogin }) { 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); 

  const handleSubmit = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !password) { setError("Please enter your admin credentials."); return; }
    if (!emailRegex.test(email)) { setError("Please enter a valid email format."); return; }

    setError("");
    setLoading(true);
    try {
      const result = await auth.login({ email, password });
      if (!result.success) {
        setError(result.message || "Login failed.");
        return;
      }
      if (result.data.user.role !== "admin") {
        setError("This account does not have admin access.");
        return;
      }
      saveSession(result.data.token, result.data.user);
      onLogin("Admin");
      navigate("/admin-dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-wrap">
      <div className="admin-left">
        <div className="admin-brand">
          <img src={vidyaIcon} alt="Vidhya Icon" className="admin-icon" />
          <img src={vidyaText} alt="Vidhya Text" className="admin-text" />
        </div>
        <h1 className="admin-headline">Platform<br /><em>Management</em><br />Portal.</h1>
      </div>
      
      <div className="admin-right">
        <div className="admin-card">
          <h2>Admin Access 🔐</h2>
          <p>Strictly for authorized personnel.</p>
          
          {error && <div className="admin-error">{error}</div>}
          
          <div className="admin-form-group">
            <label className="admin-label">Admin Email</label>
            <input className="admin-input" type="email" placeholder="admin@vidhya.com" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </div>
          
          <div className="admin-form-group">
            <label className="admin-label">Security Key / Password</label>
            <input className="admin-input" type="password" value={password}
              onChange={e => setPassword(e.target.value)} />
          </div>
          
          {/* Fixed: Arrow symbol removed from the button text below */}
          <button className="admin-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "Authenticating…" : "Authenticate"}
          </button>
          
          <div className="admin-footer">
            Student instead? <button onClick={() => navigate("/login")}>Return to Student Portal</button>
          </div>
        </div>
      </div>
    </div>
  );
}