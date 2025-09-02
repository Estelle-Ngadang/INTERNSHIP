import React, { useState, useEffect } from "react";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      setUserData(JSON.parse(user));
      fetchUsers(JSON.parse(user).token);
    } else {
      window.location.href = '/';
    }
  }, []);

  const fetchUsers = async (token) => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/dashboard", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      } else if (response.status === 403) {
        alert("Access denied. Admin privileges required.");
        window.location.href = '/';
      } else {
        console.error("Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="container-fluid" style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #F5F5DC 0%, #D2B48C 100%)',
        padding: '20px' 
      }}>
        <div className="row justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
          <div className="col text-center">
            <div className="spinner-border" style={{ color: '#8B4513', width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: '#654321' }}>Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate stats
  const adminCount = users.filter(user => user.role === 'admin').length;
  const agentCount = users.filter(user => user.role === 'agent').length;

  return (
    <div className="container-fluid" style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #F5F5DC 0%, #D2B48C 100%)',
      padding: '0' 
    }}>
      {/* Header Navigation */}
      <nav className="navbar navbar-expand-lg" style={{ backgroundColor: '#5D4037' }}>
        <div className="container">
          <span className="navbar-brand fw-bold fs-3 text-white d-flex align-items-center">
            <i className="fas fa-crown me-2"></i>Admin Dashboard
          </span>
          <div className="d-flex align-items-center">
            <span className="text-light me-3 d-flex align-items-center">
              <i className="fas fa-user me-2"></i>Welcome, {userData?.name}
            </span>
            <button 
              className="btn btn-outline-light btn-sm d-flex align-items-center" 
              onClick={handleLogout}
              style={{ borderColor: '#D2B48C', color: '#D2B48C' }}
            >
              <i className="fas fa-sign-out-alt me-1"></i> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        {/* Stats Cards Row */}
        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card border-0 shadow" style={{ 
              background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
              borderRadius: '10px',
              color: 'white'
            }}>
              <div className="card-body text-center py-4">
                <div className="mb-3">
                  <i className="fas fa-users fa-2x" style={{ color: '#D2B48C' }}></i>
                </div>
                <h3 className="fw-bold">{users.length}</h3>
                <p className="card-text mb-0">Total Users</p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card border-0 shadow" style={{ 
              background: 'linear-gradient(135deg, #A0522D 0%, #8B4513 100%)',
              borderRadius: '10px',
              color: 'white'
            }}>
              <div className="card-body text-center py-4">
                <div className="mb-3">
                  <i className="fas fa-user-shield fa-2x" style={{ color: '#D2B48C' }}></i>
                </div>
                <h3 className="fw-bold">{adminCount}</h3>
                <p className="card-text mb-0">Administrators</p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card border-0 shadow" style={{ 
              background: 'linear-gradient(135deg, #7B3F00 0%, #8B4513 100%)',
              borderRadius: '10px',
              color: 'white'
            }}>
              <div className="card-body text-center py-4">
                <div className="mb-3">
                  <i className="fas fa-user-tie fa-2x" style={{ color: '#D2B48C' }}></i>
                </div>
                <h3 className="fw-bold">{agentCount}</h3>
                <p className="card-text mb-0">Agents</p>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table Card */}
        <div className="card shadow-sm" style={{ borderColor: '#D2B48C', borderRadius: '10px' }}>
          <div className="card-header py-3 d-flex align-items-center" style={{ backgroundColor: '#D2B48C', color: '#654321', border: 'none' }}>
            <i className="fas fa-list-alt me-2"></i>
            <h5 className="mb-0 fw-bold">User Management</h5>
          </div>
          <div className="card-body">
            {users.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-users-slash fa-3x mb-3" style={{ color: '#A0522D' }}></i>
                <p style={{ color: '#654321' }}>No users found in the system.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th scope="col" style={{ color: '#654321' }}>ID</th>
                      <th scope="col" style={{ color: '#654321' }}>Name</th>
                      <th scope="col" style={{ color: '#654321' }}>Email</th>
                      <th scope="col" style={{ color: '#654321' }}>Role</th>
                      <th scope="col" style={{ color: '#654321' }}>Joined</th>
                      <th scope="col" style={{ color: '#654321' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td style={{ color: '#654321' }}>{user.id}</td>
                        <td style={{ color: '#654321' }}>{user.name}</td>
                        <td style={{ color: '#654321' }}>{user.email}</td>
                        <td>
                          <span className="badge px-2 py-1 d-inline-flex align-items-center" style={{ 
                            backgroundColor: user.role === 'admin' ? '#8B4513' : '#A0522D',
                            color: 'white'
                          }}>
                            <i className={`fas ${user.role === 'admin' ? 'fa-user-shield' : 'fa-user-tie'} me-1`}></i>
                            {user.role}
                          </span>
                        </td>
                        <td style={{ color: '#654321' }}>{new Date(user.created_at).toLocaleDateString()}</td>
                        <td>
                          <button className="btn btn-sm me-1 d-inline-flex align-items-center" style={{ 
                            borderColor: '#8B4513', 
                            color: '#8B4513',
                            backgroundColor: 'transparent'
                          }}>
                            <i className="fas fa-edit me-1"></i>Edit
                          </button>
                          <button className="btn btn-sm d-inline-flex align-items-center" style={{ 
                            borderColor: '#A0522D', 
                            color: '#A0522D',
                            backgroundColor: 'transparent'
                          }}>
                            <i className="fas fa-trash me-1"></i>Delete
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
        <div className="card shadow-sm mt-4" style={{ borderColor: '#D2B48C', borderRadius: '10px' }}>
          <div className="card-header py-3 d-flex align-items-center" style={{ backgroundColor: '#D2B48C', color: '#654321', border: 'none' }}>
            <i className="fas fa-bolt me-2"></i>
            <h5 className="mb-0 fw-bold">Quick Actions</h5>
          </div>
          <div className="card-body">
            <div className="d-grid gap-2 d-md-flex justify-content-md-center">
              <button className="btn me-md-2 d-flex align-items-center" style={{ 
                backgroundColor: '#8B4513', 
                color: 'white',
                border: 'none'
              }}>
                <i className="fas fa-plus-circle me-2"></i>Add New User
              </button>
              <button className="btn me-md-2 d-flex align-items-center" style={{ 
                backgroundColor: '#A0522D', 
                color: 'white',
                border: 'none'
              }}>
                <i className="fas fa-download me-2"></i>Export Data
              </button>
              <button className="btn d-flex align-items-center" style={{ 
                backgroundColor: '#7B3F00', 
                color: 'white',
                border: 'none'
              }}>
                <i className="fas fa-cog me-2"></i>System Settings
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="card shadow-sm mt-4" style={{ borderColor: '#D2B48C', borderRadius: '10px' }}>
          <div className="card-header py-3 d-flex align-items-center" style={{ backgroundColor: '#D2B48C', color: '#654321', border: 'none' }}>
            <i className="fas fa-history me-2"></i>
            <h5 className="mb-0 fw-bold">Recent Activity</h5>
          </div>
          <div className="card-body">
            <div className="list-group">
              <div className="list-group-item border-0 d-flex align-items-start">
                <i className="fas fa-user-plus mt-1 me-3" style={{ color: '#8B4513' }}></i>
                <div className="flex-grow-1">
                  <div className="d-flex w-100 justify-content-between">
                    <h6 className="mb-1" style={{ color: '#654321' }}>New user registration</h6>
                    <small className="text-muted">2 hours ago</small>
                  </div>
                  <p className="mb-1" style={{ color: '#654321' }}>John Doe registered as a new agent</p>
                </div>
              </div>
              <div className="list-group-item border-0 d-flex align-items-start">
                <i className="fas fa-user-shield mt-1 me-3" style={{ color: '#8B4513' }}></i>
                <div className="flex-grow-1">
                  <div className="d-flex w-100 justify-content-between">
                    <h6 className="mb-1" style={{ color: '#654321' }}>Role update</h6>
                    <small className="text-muted">5 hours ago</small>
                  </div>
                  <p className="mb-1" style={{ color: '#654321' }}>Jane Smith was promoted to administrator</p>
                </div>
              </div>
              <div className="list-group-item border-0 d-flex align-items-start">
                <i className="fas fa-tools mt-1 me-3" style={{ color: '#8B4513' }}></i>
                <div className="flex-grow-1">
                  <div className="d-flex w-100 justify-content-between">
                    <h6 className="mb-1" style={{ color: '#654321' }}>System maintenance</h6>
                    <small className="text-muted">1 day ago</small>
                  </div>
                  <p className="mb-1" style={{ color: '#654321' }}>Monthly system update completed successfully</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-3 mt-5" style={{ backgroundColor: '#5D4037', color: '#D2B48C' }}>
        <div className="container text-center">
          <small>© 2023 Admin Dashboard | Role-Based Authentication System</small>
        </div>
      </footer>
    </div>
  );
}

export default AdminDashboard;