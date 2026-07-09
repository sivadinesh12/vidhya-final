import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import "./index.css";
import { auth, saveSession } from "../../services/api";

import vidyaIcon from "../../assets/vidya_icon.png";
import vidyaText from "../../assets/vidya_text.png";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !password) {
      setError("Please enter your credentials.");
      return;
    }
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email format.");
      return;
    }
    if (password.length < 4) {
      setError("Password too short.");
      return;
    }
    setError("");

    try {
      const result = await auth.login({ email, password });
      if (result.success) {
        saveSession(result.data.token, result.data.user);
        onLogin(result.data.user.name);
        navigate("/home");
      } else {
        setError(result.message || "Login failed. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const result = await auth.google({ credential: credentialResponse.credential });

      if (result.success) {
        saveSession(result.data.token, result.data.user);
        onLogin(result.data.user.name);
        navigate("/home");
      } else {
        setError(result.message || "Google Login failed.");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Google Login failed.");
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-left">
        {/* Logo Container separated from headline */}
        <div className="brand-badge-container">
          <div className="brand-badge">
            <img src={vidyaIcon} alt="Vidhya Icon" className="brand-icon" />
            <img src={vidyaText} alt="Vidhya Text" className="brand-text" />
          </div>
        </div>

        {/* Headline */}
        <h1 className="login-headline">
          Master Every
          <br />
          <em>Exam</em> with
          <br />
          Confidence.
        </h1>

        {/* Floating Sponsored Partners Slider */}
        <div className="partner-slider-wrap">
          <p className="partner-label">Our Sponsored Partners</p>
          <div className="partner-track">
            {/* Group 1 (Visible Scroll) */}
            <div className="partner-group">
              <span className="partner-logo">PartnerOne</span>
              <span className="partner-logo">PartnerTwo</span>
              <span className="partner-logo">PartnerThree</span>
              <span className="partner-logo">PartnerFour</span>
            </div>
            {/* Group 2 (Duplicate for Seamless Infinite Loop) */}
            <div className="partner-group" aria-hidden="true">
              <span className="partner-logo">PartnerOne</span>
              <span className="partner-logo">PartnerTwo</span>
              <span className="partner-logo">PartnerThree</span>
              <span className="partner-logo">PartnerFour</span>
            </div>
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-card fade-up">
          <h2>Welcome back 👋</h2>
          <p>Sign in to continue your study journey.</p>
          {error && <div className="error-banner">{error}</div>}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button className="btn-primary" onClick={handleSubmit}>
            Sign In
          </button>

          <div className="divider">or continue with</div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "10px",
            }}
          >
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => setError("Google Login failed.")}
              useOneTap
            />
          </div>

          <div className="signup-row">
            New to Vidhya?{" "}
            <button onClick={() => navigate("/signup")}>
              Create free account
            </button>
          </div>

          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <button
              onClick={() => navigate("/admin")}
              style={{
                background: "none",
                border: "none",
                color: "#8892a4",
                fontSize: "12px",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
