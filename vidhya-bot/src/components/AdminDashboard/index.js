import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import icon from "../../assets/vidya_icon.png"
import text from "../../assets/vidya_text.png"
import "./index.css";
import { admin, clearSession, getUser } from "../../services/api";

export default function AdminDashboard({ userName, onLogout }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("users");
  
  const [users, setUsers] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const currentUser = getUser();
    if (!currentUser || currentUser.role !== "admin") {
      onLogout();
      navigate("/admin");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    clearSession();
    onLogout();
    navigate("/admin");
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const result = await admin.listUsers({ limit: 100 });
      setUsers(result.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    setLoading(true);
    try {
      const result = await admin.allAttempts();
      setTests(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setError(""); 
    if (activeTab === "tests") {
      fetchTests();
    } else {
      fetchUsers();
    }
  }, [activeTab]);

  const toggleUserStatus = async (userId, currentStatus) => {
    const wasActive = currentStatus === "Active";
    try {
      await admin.updateStatus(userId, !wasActive);
      setUsers(users.map(u => u.id === userId ? { ...u, is_active: !wasActive } : u));
    } catch (err) {
      alert(err.message || "Failed to update user status.");
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user completely?")) return;
    
    try {
      await admin.deleteUser(userId);
      setUsers(users.map(u => u.id === userId ? { ...u, is_active: false } : u));
    } catch (err) {
      alert(err.message || "Failed to delete user.");
    }
  };

  return (
    <div className="admin-dash-wrap">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand-header">
          <img src={icon} className="headericon" alt="Vidya Icon"/>
          {/* Changed from <h2>{text}</h2> to a structured img tag matching your CSS */}
          <img src={text} className="admin-text" alt="Vidya Text Logo"/>
          </div>
        <nav className="admin-nav">
          <button className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>👥 User Management</button>
          <button className={activeTab === "progress" ? "active" : ""} onClick={() => setActiveTab("progress")}>📈 User Progress</button>
          <button className={activeTab === "tests" ? "active" : ""} onClick={() => setActiveTab("tests")}>📝 Test Results</button>
          <button className={activeTab === "access" ? "active" : ""} onClick={() => setActiveTab("access")}>🔐 Access Logs</button>
        </nav>
        <div className="admin-logout-zone">
          <div className="admin-profile">Logged in as: <strong>{userName || "Admin"}</strong></div>
          <button className="btn-logout" onClick={handleLogout}>← Logout</button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <header className="admin-header">
          <h1>
            {activeTab === "users" && "User Management & Manipulation"}
            {activeTab === "progress" && "Overall Student Progress"}
            {activeTab === "tests" && "Recent Test Results"}
            {activeTab === "access" && "System Access Logs"}
          </h1>
          {activeTab === "users" && <button className="admin-action-btn">+ Add New User</button>}
        </header>

        <div className="admin-content-card">
          {loading && <p style={{ padding: "20px" }}>Loading data from server...</p>}
          {error && <p style={{ padding: "20px", color: "red" }}>Error: {error}</p>}
          
          {/* TAB: User Management */}
          {!loading && activeTab === "users" && (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => {
                  const isActive = user.is_active !== false;
                  return (
                    <tr key={user.id}>
                      <td><strong>{user.name}</strong></td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`status-badge ${isActive ? "active" : "suspended"}`}>
                          {isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="action-cells">
                        <button className="block-btn" onClick={() => toggleUserStatus(user.id, isActive ? "Active" : "Suspended")}>
                          {isActive ? "Suspend" : "Activate"}
                        </button>
                        <button className="delete-btn" onClick={() => deleteUser(user.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && <tr><td colSpan="4">No users found in database.</td></tr>}
              </tbody>
            </table>
          )}

          {/* TAB: User Progress */}
          {!loading && activeTab === "progress" && (
            <table className="admin-table">
              <thead>
                <tr><th>Student Name</th><th>Target Exam</th><th>Status</th></tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td><strong>{user.name}</strong></td>
                    <td>{user.target_exam || "—"}</td>
                    <td>{user.is_active !== false ? "Active" : "Suspended"}</td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan="3">No users found in database.</td></tr>}
              </tbody>
            </table>
          )}

          {/* TAB: Test Results */}
          {!loading && activeTab === "tests" && (
            <table className="admin-table">
              <thead>
                <tr><th>Student Name</th><th>Test Name</th><th>Score</th><th>Date Taken</th></tr>
              </thead>
              <tbody>
                {tests.map(test => (
                  <tr key={test.id}>
                    <td><strong>{test.user_name || test.user}</strong></td>
                    <td>{test.test_name || test.test}</td>
                    <td className="score-cell">{test.score}</td>
                    <td>{new Date(test.date).toLocaleDateString()}</td>
                  </tr>
                ))}
                {tests.length === 0 && <tr><td colSpan="4">No test results found in database.</td></tr>}
              </tbody>
            </table>
          )}

          {/* TAB: Access Logs */}
          {!loading && activeTab === "access" && (
            <table className="admin-table">
              <thead>
                <tr><th>User Email</th><th>Last Login Timestamp</th><th>Role</th></tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.last_login ? new Date(user.last_login).toLocaleString() : "Never logged in"}</td>
                    <td>{user.role || "user"}</td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan="3">No users found in database.</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}