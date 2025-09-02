import React, { useState, useEffect } from "react";

function AgentDashboard() {
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState({
    tasks: 15,
    completed: 12,
    pending: 3
  });

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      setUserData(JSON.parse(user));
    } else {
      window.location.href = '/';
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  if (!userData) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-secondary">
        <div className="container">
          <span className="navbar-brand">Agent Dashboard</span>
          <div className="d-flex align-items-center">
            <span className="text-light me-3">
              {userData.name}
            </span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        {/* Welcome Card */}
        <div className="card mb-4">
          <div className="card-body text-center">
            <h3>Welcome, {userData.name}!</h3>
            <p className="lead">Here's your current workload and performance metrics.</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="row mb-4">
          <div className="col-md-4">
            <div className="card stat-card">
              <div className="card-body text-center">
                <h3>{stats.tasks}</h3>
                <p className="card-text">Total Tasks</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card stat-card">
              <div className="card-body text-center">
                <h3>{stats.completed}</h3>
                <p className="card-text">Completed</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card stat-card">
              <div className="card-body text-center">
                <h3>{stats.pending}</h3>
                <p className="card-text">Pending</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="card">
          <div className="card-header bg-light text-dark">
            <h5 className="mb-0">Recent Tasks</h5>
          </div>
          <div className="card-body">
            <div className="list-group">
              <div className="list-group-item">
                <div className="d-flex w-100 justify-content-between">
                  <h6 className="mb-1">Customer Support Ticket #1234</h6>
                  <small className="text-success">Completed</small>
                </div>
                <p className="mb-1">Resolved customer issue with login authentication.</p>
                <small>2 hours ago</small>
              </div>
              <div className="list-group-item">
                <div className="d-flex w-100 justify-content-between">
                  <h6 className="mb-1">Follow-up Call with Client</h6>
                  <small className="text-warning">In Progress</small>
                </div>
                <p className="mb-1">Schedule a follow-up call to ensure satisfaction.</p>
                <small>5 hours ago</small>
              </div>
              <div className="list-group-item">
                <div className="d-flex w-100 justify-content-between">
                  <h6 className="mb-1">Documentation Update</h6>
                  <small className="text-danger">Pending</small>
                </div>
                <p className="mb-1">Update user guide with new features.</p>
                <small>1 day ago</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AgentDashboard;