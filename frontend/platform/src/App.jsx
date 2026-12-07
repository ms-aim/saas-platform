
import { useCallback, useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8000'

function App() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = useCallback(async () => {
    try {
      setError('')

      const response = await fetch(
        `${API_URL}/applications/dashboard/summary`
      )

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      setDashboard(data)
    } catch (err) {
      setError(err.message || 'Unable to connect to Platform API')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  const getStatusClass = (status) => {
    return `status-badge ${status}`
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>SaaS Platform</span>
        </div>

        <nav>
          <p className="nav-heading">MAIN MENU</p>

          <a href="#overview" className="nav-link active">
            <span>▦</span> Dashboard
          </a>

          <a href="#applications" className="nav-link">
            <span>▣</span> Applications
          </a>
        </nav>

        <div className="sidebar-footer">
          <span className="online-dot"></span>
          Platform API
          <span className="connected">Connected</span>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Overview</p>
            <h1>Dashboard</h1>
          </div>

          <button
            className="refresh-button"
            onClick={fetchDashboard}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </header>

        <section id="overview">
          <div className="welcome-section">
            <div>
              <h2>Welcome to your Platform</h2>
              <p>Monitor and manage all your applications in one place.</p>
            </div>
            <div className="welcome-icon">⌘</div>
          </div>

          {error && (
            <div className="error-message">
              <strong>Connection error:</strong> {error}
              <p>Make sure your FastAPI server is running on port 8000.</p>
              <button onClick={fetchDashboard}>Try again</button>
            </div>
          )}

          {loading && !dashboard ? (
            <div className="loading">Loading dashboard data...</div>
          ) : dashboard ? (
            <>
              <div className="stats-grid">

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Applications</span>
                    <span className="stat-icon blue">▦</span>
                  </div>
                  <h2>{dashboard.total_applications}</h2>
                  <p>Registered applications</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active Applications</span>
                    <span className="stat-icon green">✓</span>
                  </div>
                  <h2>{dashboard.active_applications}</h2>
                  <p>Currently activated</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Healthy Applications</span>
                    <span className="stat-icon purple">♥</span>
                  </div>
                  <h2>{dashboard.healthy_applications}</h2>
                  <p>Backend responding correctly</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Inactive Applications</span>
                    <span className="stat-icon orange">Ⅱ</span>
                  </div>
                  <h2>
                    {dashboard.total_applications -
                     dashboard.active_applications}
                  </h2>
                  <p>Currently deactivated</p>
                </div>

              </div>

              <section id="applications" className="applications-section">
                <div className="section-header">
                  <div>
                    <h2>Your Applications</h2>
                    <p>Overview of registered platform applications.</p>
                  </div>
                  <span className="app-count">
                    {dashboard.total_applications} Applications
                  </span>
                </div>

                {dashboard.applications.length === 0 ? (
                  <div className="empty-state">
                    No applications registered yet.
                  </div>
                ) : (
                  <div className="application-grid">
                    {dashboard.applications.map((application) => (
                      <div className="application-card" key={application.id}>

                        <div className="application-top">
                          <div className="application-icon">
                            {application.name.charAt(0).toUpperCase()}
                          </div>

                          <span className={getStatusClass(application.status)}>
                            {application.status}
                          </span>
                        </div>

                        <h3>{application.name}</h3>
                        <p className="app-slug">/{application.slug}</p>

                        <div className="app-details">
                          <span>Backend URL</span>
                          <p>{application.backend_url || 'Not configured'}</p>
                        </div>

                        <div className="app-footer">
                          <span>
                            {application.is_active ? '● Active' : '● Inactive'}
                          </span>
                          <span>ID: {application.id}</span>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </section>

        <footer className="dashboard-footer">
          SaaS Platform Admin Dashboard
          <span>Powered by React & FastAPI</span>
        </footer>

      </main>
    </div>
  )
}

export default App
