import React, { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom"; 
import "./index.css"; 

import vidyaIcon from "../../assets/vidya_icon.png"; 
import vidyaText from "../../assets/vidya_text.png"; 

export default function Login({ onLogin }) { 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate(); 

  const handleSubmit = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !password) { setError("Please enter your credentials."); return; }
    if (!emailRegex.test(email)) { setError("Please enter a valid email format."); return; }
    if (password.length < 4) { setError("Password too short."); return; }
    setError("");

    try {
      localStorage.setItem("token", "YOUR_ACCESS_TOKEN_FROM_BACKEND"); 
      onLogin(email.split("@")[0] || "Student"); 
      navigate("/home"); 
    } catch (err) {
      setError("Login failed. Please try again.");
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      localStorage.setItem("token", tokenResponse.access_token);
      onLogin("Google User"); 
      navigate("/home"); 
    },
    onError: () => setError("Google Login failed."),
  });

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
        <h1 className="login-headline">Master Every<br /><em>Exam</em> with<br />Confidence.</h1>

        {/* Added: Floating Sponsored Partners Slider */}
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
            <input className="form-input" type="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={password}
              onChange={e => setPassword(e.target.value)} />
          </div>
          
          <button className="btn-primary" onClick={handleSubmit}>Sign In</button>
          
          <div className="divider">or continue with</div>
          
          <button className="btn-secondary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => googleLogin()}>
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
            </svg>
            Sign in with Google
          </button>
          
          <div className="signup-row">
            New to Vidhya? <button onClick={() => navigate("/signup")}>Create free account</button>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button 
              onClick={() => navigate("/admin")} 
              style={{ background: 'none', border: 'none', color: '#8892a4', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Admin Login
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}