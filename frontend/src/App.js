import React, { useState, useEffect } from "react";
import './App.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faLock, faIdBadge, faCrown, faSignOutAlt, faUsers, faUserShield, faUserTie, faTasks, faCheckCircle, faClock, faListAlt, faBolt, faHistory, faPlusCircle, faDownload, faCog, faEdit, faTrash, faChartLine, faCalendar, faComments } from '@fortawesome/free-solid-svg-icons';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    role: "agent"
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('auth');
  const [users, setUsers] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState({
    tasks: 0,
    completed: 0,
    pending: 0
  });

  // Check if user is already logged in on component mount
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      setUserData(userData);
      redirectToDashboard(userData.role);
    }
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const redirectToDashboard = (role) => {
    if (role === 'admin') {
      setCurrentView('admin');
      fetchAdminData();
    } else {
      setCurrentView('agent');
      fetchAgentData();
    }
  };

  const fetchAdminData = async () => {
    setDashboardLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const response = await fetch("http://localhost:5000/api/admin/dashboard", {
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      } else if (response.status === 403) {
        alert("Access denied. Admin privileges required.");
        handleLogout();
      } else {
        console.error("Failed to fetch admin data");
      }
    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setDashboardLoading(false);
    }
  };

  const fetchAgentData = async () => {
    setDashboardLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const response = await fetch("http://localhost:5000/api/agent/dashboard", {
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserData(data.user);
        setStats(data.stats);
      } else if (response.status === 403) {
        alert("Access denied. Agent privileges required.");
        handleLogout();
      } else {
        console.error("Failed to fetch agent data");
      }
    } catch (error) {
      console.error("Error fetching agent data:", error);
    } finally {
      setDashboardLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const url = isLogin ? "http://localhost:5000/api/login" : "http://localhost:5000/api/signup";
    
    try {
      const payload = isLogin 
        ? { email: form.email, password: form.password }
        : form;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessage(data.message);
        const userInfo = {
          email: form.email,
          role: data.role || form.role,
          token: data.token,
          name: data.name || form.name,
          userId: data.userId
        };
        localStorage.setItem('user', JSON.stringify(userInfo));
        setUserData(userInfo);
        redirectToDashboard(data.role || form.role);
      } else {
        setMessage(data.error || "An error occurred");
      }
    } catch (error) {
      console.error("API call failed:", error);
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentView('auth');
    setForm({ name: "", email: "", password: "", role: "agent" });
    setUserData(null);
    setUsers([]);
  };

  // Render Admin Dashboard
  if (currentView === 'admin') {
    const adminCount = users.filter(user => user.role === 'admin').length;
    const agentCount = users.filter(user => user.role === 'agent').length;

    if (dashboardLoading) {
      return (
        <div className="container-fluid bg-light-brown min-vh-100 d-flex align-items-center justify-content-center">
          <div className="text-center">
            <div className="spinner-border text-primary-brown" style={{ width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-dark-brown">Loading admin dashboard...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="container-fluid bg-light-brown min-vh-100 p-0">
        {/* Header Navigation */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark-brown">
          <div className="container">
            <span className="navbar-brand fw-bold fs-3">
              <FontAwesomeIcon icon={faCrown} className="me-2" />
              Admin Dashboard
            </span>
            <div className="d-flex align-items-center">
              <span className="text-light me-3">
                <FontAwesomeIcon icon={faUser} className="me-2" />
                Welcome, {userData?.name}
              </span>
              <button 
                className="btn btn-outline-light btn-sm" 
                onClick={handleLogout}
              >
                <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="container py-4">
          {/* Stats Cards Row */}
          <div className="row mb-4">
            <div className="col-md-4 mb-3">
              <div className="card stat-card bg-primary-brown text-white border-0 shadow">
                <div className="card-body text-center py-4">
                  <FontAwesomeIcon icon={faUsers} className="fa-2x mb-3 text-tan" />
                  <h3 className="fw-bold">{users.length}</h3>
                  <p className="card-text mb-0">Total Users</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card stat-card bg-secondary-brown text-white border-0 shadow">
                <div className="card-body text-center py-4">
                  <FontAwesomeIcon icon={faUserShield} className="fa-2x mb-3 text-tan" />
                  <h3 className="fw-bold">{adminCount}</h3>
                  <p className="card-text mb-0">Administrators</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card stat-card bg-chocolate text-white border-0 shadow">
                <div className="card-body text-center py-4">
                  <FontAwesomeIcon icon={faUserTie} className="fa-2x mb-3 text-tan" />
                  <h3 className="fw-bold">{agentCount}</h3>
                  <p className="card-text mb-0">Agents</p>
                </div>
              </div>
            </div>
          </div>

          {/* Users Table Card */}
          <div className="card border-light-brown shadow-sm">
            <div className="card-header bg-tan text-dark-brown fw-bold py-3">
              <FontAwesomeIcon icon={faListAlt} className="me-2" />
              User Management
            </div>
            <div className="card-body">
              {users.length === 0 ? (
                <div className="text-center py-5">
                  <FontAwesomeIcon icon={faUsers} className="fa-3x mb-3 text-secondary-brown" />
                  <p className="text-dark-brown">No users found in the system.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th scope="col" className="text-dark-brown">ID</th>
                        <th scope="col" className="text-dark-brown">Name</th>
                        <th scope="col" className="text-dark-brown">Email</th>
                        <th scope="col" className="text-dark-brown">Role</th>
                        <th scope="col" className="text-dark-brown">Joined</th>
                        <th scope="col" className="text-dark-brown">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td className="text-dark-brown">{user.id}</td>
                          <td className="text-dark-brown">{user.name}</td>
                          <td className="text-dark-brown">{user.email}</td>
                          <td>
                            <span className={`badge ${user.role === 'admin' ? 'bg-primary-brown' : 'bg-secondary-brown'} px-2 py-1`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="text-dark-brown">{new Date(user.created_at).toLocaleDateString()}</td>
                          <td>
                            <button className="btn btn-sm btn-outline-primary-brown me-1">
                              <FontAwesomeIcon icon={faEdit} />
                            </button>
                            <button className="btn btn-sm btn-outline-secondary-brown">
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="card border-light-brown shadow-sm mt-4">
            <div className="card-header bg-tan text-dark-brown fw-bold py-3">
              <FontAwesomeIcon icon={faBolt} className="me-2" />
              Quick Actions
            </div>
            <div className="card-body">
              <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                <button className="btn btn-primary-brown me-md-2">
                  <FontAwesomeIcon icon={faPlusCircle} className="me-2" />Add New User
                </button>
                <button className="btn btn-secondary-brown me-md-2">
                  <FontAwesomeIcon icon={faDownload} className="me-2" />Export Data
                </button>
                <button className="btn btn-chocolate">
                  <FontAwesomeIcon icon={faCog} className="me-2" />System Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Agent Dashboard
  if (currentView === 'agent') {
    if (dashboardLoading) {
      return (
        <div className="container-fluid bg-light-brown min-vh-100 d-flex align-items-center justify-content-center">
          <div className="text-center">
            <div className="spinner-border text-primary-brown" style={{ width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-dark-brown">Loading agent dashboard...</p>
          </div>
        </div>
      );
    }

    if (!userData) {
      return (
        <div className="container-fluid bg-light-brown min-vh-100 d-flex align-items-center justify-content-center">
          <div className="text-center">
            <div className="spinner-border text-primary-brown" style={{ width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-dark-brown">Loading user data...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="container-fluid bg-light-brown min-vh-100 p-0">
        {/* Header Navigation */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-secondary-brown">
          <div className="container">
            <span className="navbar-brand fw-bold fs-3">
              <FontAwesomeIcon icon={faUserTie} className="me-2" />
              Agent Dashboard
            </span>
            <div className="d-flex align-items-center">
              <span className="text-light me-3">
                <FontAwesomeIcon icon={faUser} className="me-2" />
                {userData.name}
              </span>
              <button 
                className="btn btn-outline-light btn-sm" 
                onClick={handleLogout}
              >
                <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="container py-4">
          {/* Welcome Card */}
          <div className="card mb-4 border-light-brown shadow-sm">
            <div className="card-body text-center py-4">
              <h3 className="text-dark-brown">Welcome, {userData.name}!</h3>
              <p className="lead text-dark-brown">Here's your current workload and performance metrics.</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="row mb-4">
            <div className="col-md-4 mb-3">
              <div className="card stat-card bg-primary-brown text-white border-0 shadow">
                <div className="card-body text-center py-4">
                  <FontAwesomeIcon icon={faTasks} className="fa-2x mb-3 text-tan" />
                  <h3 className="fw-bold">{stats.tasks}</h3>
                  <p className="card-text mb-0">Total Tasks</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card stat-card bg-secondary-brown text-white border-0 shadow">
                <div className="card-body text-center py-4">
                  <FontAwesomeIcon icon={faCheckCircle} className="fa-2x mb-3 text-tan" />
                  <h3 className="fw-bold">{stats.completed}</h3>
                  <p className="card-text mb-0">Completed</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card stat-card bg-chocolate text-white border-0 shadow">
                <div className="card-body text-center py-4">
                  <FontAwesomeIcon icon={faClock} className="fa-2x mb-3 text-tan" />
                  <h3 className="fw-bold">{stats.pending}</h3>
                  <p className="card-text mb-0">Pending</p>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Chart Card */}
          <div className="card border-light-brown shadow-sm mb-4">
            <div className="card-header bg-tan text-dark-brown fw-bold py-3">
              <FontAwesomeIcon icon={faChartLine} className="me-2" />
              Performance Overview
            </div>
            <div className="card-body">
              <div className="text-center py-4">
                <div className="bg-light-brown p-4 rounded">
                  <FontAwesomeIcon icon={faChartLine} className="fa-3x text-primary-brown mb-3" />
                  <p className="text-dark-brown">Performance charts will be displayed here</p>
                  <small className="text-muted">Completion Rate: {stats.tasks > 0 ? Math.round((stats.completed / stats.tasks) * 100) : 0}%</small>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Tasks Card */}
          <div className="card border-light-brown shadow-sm">
            <div className="card-header bg-tan text-dark-brown fw-bold py-3">
              <FontAwesomeIcon icon={faListAlt} className="me-2" />
              Recent Tasks
            </div>
            <div className="card-body">
              <div className="list-group">
                <div className="list-group-item border-0 d-flex align-items-start">
                  <FontAwesomeIcon icon={faComments} className="mt-1 me-3 text-primary-brown" />
                  <div className="flex-grow-1">
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1 text-dark-brown">Customer Support Ticket #1234</h6>
                      <small className="text-success">Completed</small>
                    </div>
                    <p className="mb-1 text-dark-brown">Resolved customer issue with login authentication.</p>
                    <small className="text-muted">2 hours ago</small>
                  </div>
                </div>
                <div className="list-group-item border-0 d-flex align-items-start">
                  <FontAwesomeIcon icon={faCalendar} className="mt-1 me-3 text-secondary-brown" />
                  <div className="flex-grow-1">
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1 text-dark-brown">Follow-up Call with Client</h6>
                      <small className="text-warning">In Progress</small>
                    </div>
                    <p className="mb-1 text-dark-brown">Schedule a follow-up call to ensure satisfaction.</p>
                    <small className="text-muted">5 hours ago</small>
                  </div>
                </div>
                <div className="list-group-item border-0 d-flex align-items-start">
                  <FontAwesomeIcon icon={faTasks} className="mt-1 me-3 text-chocolate" />
                  <div className="flex-grow-1">
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1 text-dark-brown">Documentation Update</h6>
                      <small className="text-danger">Pending</small>
                    </div>
                    <p className="mb-1 text-dark-brown">Update user guide with new features.</p>
                    <small className="text-muted">1 day ago</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Authentication Form (default view)
  return (
    <div className="container-fluid" style={{ minHeight: '100vh', padding: '20px' }}>
      <div className="row justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="col-md-6 col-lg-5">
          <div className="auth-container position-relative">
            <div className="decorative-element deco-1"></div>
            <div className="decorative-element deco-2"></div>
            
            <h2 className="auth-header">{isLogin ? "Login to Your Account" : "Create New Account"}</h2>
            <form className="auth-form" onSubmit={handleSubmit}>
              {!isLogin && (
                <>
                  <div className="form-group with-icon">
                    <FontAwesomeIcon icon={faUser} className="form-icon" />
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="Full Name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group with-icon role-select-container">
                    <FontAwesomeIcon icon={faIdBadge} className="form-icon" />
                    <select 
                      name="role" 
                      className="form-control"
                      value={form.role}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    >
                      <option value="agent">Agent</option>
                      <option value="admin">Admin</option>
                    </select>
                    <span className="role-badge">{form.role}</span>
                  </div>
                </>
              )}
              <div className="form-group with-icon">
                <FontAwesomeIcon icon={faEnvelope} className="form-icon" />
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group with-icon">
                <FontAwesomeIcon icon={faLock} className="form-icon" />
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
              <button 
                type="submit" 
                className="btn auth-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Processing...
                  </>
                ) : isLogin ? "Sign In" : "Create Account"}
              </button>
            </form>
            
            {message && (
              <div className={`message ${message.toLowerCase().includes("error") ? "error" : "success"}`}>
                {message}
              </div>
            )}
            
            <hr className="brown-divider" />
            
            <div className="text-center">
              <button 
                className="switch-btn" 
                onClick={() => {
                  setIsLogin(!isLogin);
                  setMessage("");
                }}
                disabled={loading}
              >
                {isLogin ? "Need an account? Sign Up" : "Already have an account? Sign In"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;