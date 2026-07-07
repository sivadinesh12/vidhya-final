import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./SideNav.css"; // We will rewrite this CSS file below to handle the horizontal layout

const NAV = [
  {
    label: "Main",
    items: [
      { icon: "🏠", label: "Home",         path: "/home" },
    ],
  },
  {
    label: "Practice",
    items: [
      { icon: "📝", label: "Mock Tests",   path: "/mock-tests" },
      { icon: "🗂️", label: "Flashcards",  path: "/flashcards" },
      { icon: "🎯", label: "Planner",      path: "/study-planner" },
    ],
  },
  {
    label: "Insights",
    items: [
      { icon: "📊", label: "Analytics",    path: "/analytics" },
      { icon: "📈", label: "Progress",     path: "/progress" },
    ],
  },
  {
    label: "AI Tutor",
    items: [
      { icon: "🤖", label: "VIDYA AI",     path: "/vidya" },
    ],
  },
];

export default function TopNav({ userName, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="topnav">
      
      {/* LEFT: Logo Branding Group */}
      <div className="topnav-brand-group">
        {/* 1. The Icon */}
        <img 
          src={require("../../assets/vidya_icon.png")} 
          alt="Vidya Icon" 
          className="topnav-icon-img"
        />
        
        {/* 2. The Text Logo */}
        <img 
          src={require("../../assets/vidya_text.png")} 
          alt="Vidya Text Logo" 
          className="topnav-text-img" 
        />
      </div>

      {/* MIDDLE: Horizontal Navigation Items */}
      <div className="topnav-menu-wrapper">
        {NAV.map((section, idx) => (
          <React.Fragment key={section.label}>
            <div className="topnav-section">
              {section.items.map(item => (
                <button
                  key={item.path}
                  className={`topnav-item ${location.pathname === item.path ? "active" : ""}`}
                  onClick={() => navigate(item.path)}
                >
                  <span className="topnav-item-icon">{item.icon}</span>
                  <span className="topnav-item-label">{item.label}</span>
                </button>
              ))}
            </div>
            {/* Renders a divider bar between sections, but skips the last one */}
            {idx < NAV.length - 1 && <div className="topnav-section-divider"></div>}
          </React.Fragment>
        ))}
      </div>

      {/* RIGHT: User Profile and Logout */}
      <div className="topnav-profile-group">
        <div className="topnav-user-card">
          <div className="topnav-avatar">{userName?.[0]?.toUpperCase() || "S"}</div>
          <div className="topnav-user-info">
            <div className="topnav-user-name">{userName || "ssuresh96153"}</div>
            <div className="topnav-user-role">Student</div>
          </div>
        </div>
        <button className="topnav-logout-btn" onClick={onLogout}>
          Sign Out
        </button>
      </div>

    </nav>
  );
}