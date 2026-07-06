import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./index.css";

// NOTE: Replace this with your actual backend URL (e.g., http://localhost:5000)
const API_BASE_URL = "http://127.0.0.1:5000/api/v1";

export default function AdminDashboard({ userName, onLogout }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("users");
  
  // State for holding real data from the database
  const [users, setUsers] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = () => {
    onLogout();
    navigate("/admin");
  };

  // --- API CALLS --- //

  // Fetch Users whenever the tab changes to users, progress, or access
 const fetchUsers = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_BASE_URL}/users/`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && {
            Authorization: `Bearer ${token}`,
          }),
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error:", errorText);
      throw new Error(`Failed to fetch users (${response.status})`);
    }

    const data = await response.json();
    console.log("Users:", data);
    setUsers(data);
  } catch (err) {
    console.error(err);
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  // Fetch Tests whenever the tab changes to tests
  const fetchTests = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/tests`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error:", errorText);
        throw new Error(`Failed to fetch tests (${response.status})`);
      }

      const data = await response.json();
      setTests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetches based on the active tab
  useEffect(() => {
    setError(""); // clear errors on tab switch
    if (activeTab === "tests") {
      fetchTests();
    } else {
      fetchUsers();
    }
  }, [activeTab]);


  // --- USER MANIPULATION ACTIONS --- //

  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Suspended" : "Active";
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        // Update local state so UI refreshes immediately
        setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      }
    } catch (err) {
      alert("Failed to update user status.");
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user completely?")) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        // Remove user from local state
        setUsers(users.filter(u => u.id !== userId));
      }
    } catch (err) {
      alert("Failed to delete user.");
    }
  };


  return (
    <div className="admin-dash-wrap">
      {/* --- Sidebar --- */}
      <aside className="admin-sidebar">
        <div className="admin-brand-header">
          <h2>Vidhya <span>Admin</span></h2>
        </div>
        <nav className="admin-nav">
          <button className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>
            👥 User Management
          </button>
          <button className={activeTab === "progress" ? "active" : ""} onClick={() => setActiveTab("progress")}>
            📈 User Progress
          </button>
          <button className={activeTab === "tests" ? "active" : ""} onClick={() => setActiveTab("tests")}>
            📝 Test Results
          </button>
          <button className={activeTab === "access" ? "active" : ""} onClick={() => setActiveTab("access")}>
            🔐 Access Logs
          </button>
        </nav>
        <div className="admin-logout-zone">
          <div className="admin-profile">Logged in as: <strong>{userName || "Admin"}</strong></div>
          <button className="btn-logout" onClick={handleLogout}>← Logout</button>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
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
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td><strong>{user.name}</strong></td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`status-badge ${user.status?.toLowerCase() || 'active'}`}>
                        {user.status || 'Active'}
                      </span>
                    </td>
                    <td className="action-cells">
                      <button className="block-btn" onClick={() => toggleUserStatus(user.id, user.status || 'Active')}>
                        {user.status === "Active" || !user.status ? "Suspend" : "Activate"}
                      </button>
                      <button className="delete-btn" onClick={() => deleteUser(user.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan="4">No users found in database.</td></tr>}
              </tbody>
            </table>
          )}

          {/* TAB: User Progress */}
          {!loading && activeTab === "progress" && (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Course Completion</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td><strong>{user.name}</strong></td>
                    <td>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${user.progress || 0}%`, backgroundColor: (user.progress || 0) > 75 ? '#22c55e' : '#3b82f6' }}></div>
                      </div>
                      <span className="progress-text">{user.progress || 0}% Completed</span>
                    </td>
                    <td>{(user.progress || 0) > 50 ? "On Track" : "Needs Attention"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* TAB: Test Results */}
          {!loading && activeTab === "tests" && (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Test Name</th>
                  <th>Score</th>
                  <th>Date Taken</th>
                </tr>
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
                <tr>
                  <th>User Email</th>
                  <th>Last Login Timestamp</th>
                  <th>IP / Location</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never logged in"}</td>
                    <td>{user.ipAddress || "Unknown"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
      </main>
    </div>
  );
}