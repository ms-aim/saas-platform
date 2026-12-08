
import { useCallback, useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8000'

const initialForm = {
  name: '',
  slug: '',
  backend_url: '',
  description: '',
}

function App() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [healthChecks, setHealthChecks] = useState({})
  const [checkingHealth, setCheckingHealth] = useState({})
  const [editingApplication, setEditingApplication] = useState(null)
  const [processStatuses, setProcessStatuses] = useState({})
const [lifecycleLoading, setLifecycleLoading] = useState({})
  const [savingEdit, setSavingEdit] = useState(false)
  const [showRecycleBin, setShowRecycleBin] = useState(false)
  const [recycleBin, setRecycleBin] = useState([])
  const [loadingRecycleBin, setLoadingRecycleBin] = useState(false)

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


  const fetchRecycleBin = useCallback(async () => {
    setLoadingRecycleBin(true)

    try {
      const response = await fetch(`${API_URL}/applications/recycle-bin`)

      if (!response.ok) {
        throw new Error('Unable to load Recycle Bin')
      }

      const data = await response.json()
      setRecycleBin(data)
    } catch (err) {
      setError(err.message || 'Unable to load Recycle Bin')
    } finally {
      setLoadingRecycleBin(false)
    }
  }, [])

  const fetchProcessStatus = async (applicationId) => {
  try {
    const response = await fetch(
      `${API_URL}/applications/${applicationId}/process-status`
    )

    if (!response.ok) {
      throw new Error('Unable to fetch process status')
    }

    const result = await response.json()

    setProcessStatuses((previous) => ({
      ...previous,
      [applicationId]: result.process_status,
    }))
  } catch (err) {
    console.error('Process status error:', err.message)
  }
}

const handleLifecycleAction = async (application, action) => {
  const id = application.id

  setLifecycleLoading((previous) => ({
    ...previous,
    [id]: action,
  }))

  try {
    const response = await fetch(
      `${API_URL}/applications/${id}/${action}`,
      {
        method: 'POST',
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || `Unable to ${action} application`)
    }

    await fetchProcessStatus(id)

    setFormMessage(
      `${application.name}: ${action} operation successful!`
    )
  } catch (err) {
    setError(err.message || `Unable to ${action} application`)
  } finally {
    setLifecycleLoading((previous) => ({
      ...previous,
      [id]: false,
    }))
  }
}


  useEffect(() => {
  fetchDashboard()
  fetchProcessStatus(1)
}, [fetchDashboard])

  const getStatusClass = (status) => `status-badge ${status}`

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setFormMessage('')

    try {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        backend_url: formData.backend_url.trim() || null,
        description: formData.description.trim() || null,
      }

      const response = await fetch(`${API_URL}/applications/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.detail
            ? typeof result.detail === 'string'
              ? result.detail
              : JSON.stringify(result.detail)
            : 'Application registration failed'
        )
      }

      setFormMessage('Application registered successfully!')
      setFormData(initialForm)
      setShowForm(false)
      await fetchDashboard()
    } catch (err) {
      setFormMessage(err.message || 'Unable to register application')
    } finally {
      setSubmitting(false)
    }
  }


  const handleToggleStatus = async (application) => {
    const newStatus = !application.is_active

    try {
      const response = await fetch(
        `${API_URL}/applications/${application.id}/status?is_active=${newStatus}`,
        {
          method: 'PATCH',
        }
      )

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.detail || 'Unable to update application status')
      }

      await fetchDashboard()
    } catch (err) {
      setError(err.message || 'Status update failed')
    }
  }


  const handleCheckHealth = async (application) => {
    const id = application.id

    setCheckingHealth((previous) => ({
      ...previous,
      [id]: true,
    }))

    try {
      const response = await fetch(
        `${API_URL}/applications/${id}/health`
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Health check failed')
      }

      setHealthChecks((previous) => ({
        ...previous,
        [id]: result,
      }))

      setDashboard((previous) => ({
        ...previous,
        applications: previous.applications.map((app) =>
          app.id === id
            ? { ...app, status: result.status }
            : app
        ),
      }))
    } catch (err) {
      setHealthChecks((previous) => ({
        ...previous,
        [id]: {
          status: 'error',
          message: err.message,
        },
      }))
    } finally {
      setCheckingHealth((previous) => ({
        ...previous,
        [id]: false,
      }))
    }
  }

  const handleEdit = async (application) => {
    try {
      const response = await fetch(
        `${API_URL}/applications/${application.id}`
      )

      if (!response.ok) {
        throw new Error('Unable to load application details')
      }

      const result = await response.json()

      setEditingApplication({
        id: result.id,
        name: result.name,
        slug: result.slug,
        backend_url: result.backend_url || '',
        description: result.description || '',
      })
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSaveEdit = async (event) => {
    event.preventDefault()
    setSavingEdit(true)
    setFormMessage('')

    try {
      const { id, ...payload } = editingApplication

      const response = await fetch(`${API_URL}/applications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: payload.name.trim(),
          slug: payload.slug.trim(),
          backend_url: payload.backend_url.trim() || null,
          description: payload.description.trim() || null,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to update application')
      }

      setEditingApplication(null)
      setFormMessage('Application updated successfully!')
      await fetchDashboard()
    } catch (err) {
      setFormMessage(err.message)
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async (application) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${application.name}? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `${API_URL}/applications/${application.id}`,
        {
          method: 'DELETE',
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to delete application')
      }

      setFormMessage('Application deleted successfully!')
      await fetchDashboard()
    } catch (err) {
      setError(err.message)
    }
  }


  const handleRestore = async (application) => {
    const confirmed = window.confirm(
      `Are you sure you want to restore ${application.name}?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `${API_URL}/applications/${application.id}/restore`,
        {
          method: 'PATCH',
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to restore application')
      }

      setFormMessage(`${application.name} restored successfully!`)

      await fetchRecycleBin()
      await fetchDashboard()
    } catch (err) {
      setError(err.message || 'Application restoration failed')
    }
  }


const handlePermanentDelete = async (application) => {
  const confirmed = window.confirm(
    `WARNING: Permanently delete ${application.name}? This action cannot be undone.`
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `${API_URL}/applications/${application.id}/permanent`,
      {
        method: 'DELETE',
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Unable to permanently delete application')
    }

    setFormMessage(`${application.name} permanently deleted!`)

    await fetchRecycleBin()
    await fetchDashboard()
  } catch (err) {
    setError(err.message || 'Permanent deletion failed')
  }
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

          <a
  href="#overview"
  className={`nav-link ${!showRecycleBin ? 'active' : ''}`}
  onClick={(event) => {
    event.preventDefault()
    setShowRecycleBin(false)
    fetchDashboard()
  }}
>
  <span>▦</span> Dashboard
</a>

          <a href="#applications" className="nav-link">
            <span>▣</span> Applications
          </a>

          <a
            href="#recycle-bin"
            className={`nav-link ${showRecycleBin ? 'active' : ''}`}
            onClick={(event) => {
              event.preventDefault()
              setShowRecycleBin(true)
              setFormMessage('')
              fetchRecycleBin()
            }}
          >
            <span>♻</span> Recycle Bin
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

        {showRecycleBin && (
          <section id="recycle-bin" className="applications-section">
            <div className="section-header">
              <div>
                <h2>Recycle Bin</h2>
                <p>View and restore your deleted applications.</p>
              </div>

              <button
                className="refresh-button"
                onClick={fetchRecycleBin}
                disabled={loadingRecycleBin}
              >
                {loadingRecycleBin ? 'Loading...' : '↻ Refresh'}
              </button>
            </div>

            {loadingRecycleBin ? (
              <div className="loading">Loading deleted applications...</div>
            ) : recycleBin.length === 0 ? (
              <div className="empty-state">
                Recycle Bin is empty.
              </div>
            ) : (
              <div className="application-grid">
                {recycleBin.map((application) => (
                  <div className="application-card" key={application.id}>
                    <div className="application-top">
                      <div className="application-icon">
                        {application.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="status-badge inactive">Deleted</span>
                    </div>

                    <h3>{application.name}</h3>
                    <p className="app-slug">/{application.slug}</p>

                    <div className="app-details">
                      <span>Deleted At</span>
                      <p>
                        {application.deleted_at
                          ? new Date(application.deleted_at).toLocaleString()
                          : 'Unknown'}
                      </p>
                    </div>

                    <button
                      className="status-toggle-button activate"
                      onClick={() => handleRestore(application)}
                    >
                      Restore Application
                    </button>


<button
  className="health-check-button"
  onClick={() => handlePermanentDelete(application)}
>
  Delete Permanently
</button>

                  </div>
                ))}
              </div>
            )}
          </section>
        )}


        {!showRecycleBin && (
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

                    <div className="section-actions">
                      <span className="app-count">
                        {dashboard.total_applications} Applications
                      </span>

                      <button
                        className="add-button"
                        onClick={() => {
                          setShowForm(!showForm)
                          setFormMessage('')
                        }}
                      >
                        {showForm ? 'Cancel' : '+ Add Application'}
                      </button>
                    </div>
                  </div>

                  {formMessage && (
                    <div className="form-message">
                      {formMessage}
                    </div>
                  )}

                  {showForm && (
                    <form className="application-form" onSubmit={handleRegister}>
                      <h3>Register New Application</h3>

                      <div className="form-grid">
                        <div className="form-group">
                          <label>Application Name *</label>
                          <input
                            type="text"
                            name="name"
                            placeholder="e.g. Grocery Mall"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Application Slug *</label>
                          <input
                            type="text"
                            name="slug"
                            placeholder="e.g. grocery-mall"
                            value={formData.slug}
                            onChange={handleInputChange}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Backend URL</label>
                          <input
                            type="url"
                            name="backend_url"
                            placeholder="http://127.0.0.1:8002/"
                            value={formData.backend_url}
                            onChange={handleInputChange}
                          />
                        </div>

                        <div className="form-group">
                          <label>Description</label>
                          <input
                            type="text"
                            name="description"
                            placeholder="Describe your application"
                            value={formData.description}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="submit-button"
                        disabled={submitting}
                      >
                        {submitting ? 'Registering...' : 'Register Application'}
                      </button>
                    </form>
                  )}


                  {editingApplication && (
                    <form
                      className="application-form"
                      onSubmit={handleSaveEdit}
                    >
                      <h3>Edit Application</h3>

                      <div className="form-grid">
                        <div className="form-group">
                          <label>Application Name *</label>
                          <input
                            type="text"
                            value={editingApplication.name}
                            onChange={(e) =>
                              setEditingApplication({
                                ...editingApplication,
                                name: e.target.value,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Application Slug *</label>
                          <input
                            type="text"
                            value={editingApplication.slug}
                            onChange={(e) =>
                              setEditingApplication({
                                ...editingApplication,
                                slug: e.target.value,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Backend URL</label>
                          <input
                            type="url"
                            value={editingApplication.backend_url}
                            onChange={(e) =>
                              setEditingApplication({
                                ...editingApplication,
                                backend_url: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="form-group">
                          <label>Description</label>
                          <input
                            type="text"
                            value={editingApplication.description}
                            onChange={(e) =>
                              setEditingApplication({
                                ...editingApplication,
                                description: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="submit-button"
                        disabled={savingEdit}
                      >
                        {savingEdit ? 'Saving...' : 'Save Changes'}
                      </button>

                      <button
                        type="button"
                        className="health-check-button"
                        onClick={() => setEditingApplication(null)}
                      >
                        Cancel
                      </button>
                    </form>
                  )}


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
                            {application.id === 1 && (
  <>
    <span className={`status-badge ${
      processStatuses[application.id] || 'inactive'
    }`}>
      Runtime: {processStatuses[application.id] || 'Loading...'}
    </span>

    <button
      className="status-toggle-button activate"
      onClick={() => handleLifecycleAction(application, 'start')}
      disabled={
        !application.is_active ||
        lifecycleLoading[application.id] ||
        processStatuses[application.id] === 'running'
      }
    >
      {lifecycleLoading[application.id] === 'start'
        ? 'Starting...'
        : 'Start'}
    </button>

    <button
      className="status-toggle-button deactivate"
      onClick={() => handleLifecycleAction(application, 'stop')}
      disabled={
        lifecycleLoading[application.id] ||
        processStatuses[application.id] !== 'running'
      }
    >
      {lifecycleLoading[application.id] === 'stop'
        ? 'Stopping...'
        : 'Stop'}
    </button>

    <button
      className="health-check-button"
      onClick={() => handleLifecycleAction(application, 'restart')}
      disabled={
        !application.is_active ||
        lifecycleLoading[application.id]
      }
    >
      {lifecycleLoading[application.id] === 'restart'
        ? 'Restarting...'
        : 'Restart'}
    </button>
  </>
)}

                            <button
                              className={`status-toggle-button ${application.is_active ? 'deactivate' : 'activate'
                                }`}
                              onClick={() => handleToggleStatus(application)}
                            >
                              {application.is_active ? 'Deactivate' : 'Activate'}
                            </button>


                            <button
                              className="health-check-button"
                              onClick={() => handleCheckHealth(application)}
                              disabled={checkingHealth[application.id]}
                            >
                              {checkingHealth[application.id]
                                ? 'Checking...'
                                : 'Check Health'}
                            </button>
                            <button
                              className="health-check-button"
                              onClick={() => handleEdit(application)}
                            >
                              Edit
                            </button>
                            <button
                              className="health-check-button"
                              onClick={() => handleDelete(application)}
                            >
                              Delete
                            </button>

                          </div>

                          {healthChecks[application.id] && (
                            <div className="health-result">
                              <strong>
                                Health: {healthChecks[application.id].status}
                              </strong>
                              <p>{healthChecks[application.id].message}</p>
                            </div>
                          )}

                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            ) : null}
          </section>
        )}

        <footer className="dashboard-footer">
          SaaS Platform Admin Dashboard
          <span>Powered by React & FastAPI</span>
        </footer>

      </main>
    </div>
  )
}

export default App
