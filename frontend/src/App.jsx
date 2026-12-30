
import { useState, useEffect } from 'react'
import './App.css'
import Supplier from './supplier'

const API = 'http://127.0.0.1:8000/api/'
const BASE = 'http://127.0.0.1:8000'

function App() {
  const [username, setUsername] = useState('')
  const [loggedInUsername, setLoggedInUsername] = useState(
    localStorage.getItem('username') || ''
  )

  const [password, setPassword] = useState('')
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [activePage, setActivePage] = useState('dashboard')
  const [dashboard, setDashboard] = useState(null)
  const [documents, setDocuments] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [reports, setReports] = useState(null)

  const [pageLoading, setPageLoading] = useState(false)
  const [pageError, setPageError] = useState('')

  const [docName, setDocName] = useState('')
  const [supplierId, setSupplierId] = useState('')
  const [issuedDate, setIssuedDate] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [docFile, setDocFile] = useState(null)
  const [editingId, setEditingId] = useState(null)

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${API}login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()

      if (response.ok && data.token) {
        localStorage.setItem('token', data.token)

        // SAVE LOGGED-IN USERNAME
        const userName = data.username || username
        localStorage.setItem('username', userName)
        setLoggedInUsername(userName)

        setToken(data.token)
        setPassword('')
      } else {
        setMessage(data.message || 'Login failed.')
      }
    } catch {
      setMessage('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  // LOAD DATA FOR SELECTED PAGE
  useEffect(() => {
    if (!token) return

    const headers = {
      Authorization: `Token ${token}`
    }

    const fetchPageData = async () => {
      setPageLoading(true)
      setPageError('')

      try {
        if (activePage === 'dashboard') {
          const response = await fetch(`${API}dashboard/`, { headers })
          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.detail || 'Dashboard loading failed.')
          }

          setDashboard(data)
        }

        if (['documents', 'verification', 'expiry'].includes(activePage)) {
          const [docResponse, supplierResponse] = await Promise.all([
            fetch(`${API}documents/`, { headers }),
            fetch(`${API}suppliers/`, { headers })
          ])

          if (!docResponse.ok || !supplierResponse.ok) {
            throw new Error('Unable to load document information.')
          }

          const docData = await docResponse.json()
          const supplierData = await supplierResponse.json()

          setDocuments(
            Array.isArray(docData) ? docData : docData.results || []
          )

          setSuppliers(
            Array.isArray(supplierData)
              ? supplierData
              : supplierData.results || []
          )
        }

        if (activePage === 'reports') {
          const response = await fetch(`${API}reports/`, { headers })
          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.detail || 'Reports loading failed.')
          }

          setReports(data)
        }
      } catch (error) {
        setPageError(error.message)
      } finally {
        setPageLoading(false)
      }
    }

    fetchPageData()
  }, [token, activePage])

  // LOGOUT
  const handleLogout = async () => {
    try {
      await fetch(`${API}logout/`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${token}`
        }
      })
    } catch (error) {
      console.error(error)
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('username')

      setToken(null)
      setLoggedInUsername('')
      setUsername('')
      setPassword('')

      setDashboard(null)
      setDocuments([])
      setSuppliers([])
      setReports(null)

      setActivePage('dashboard')
    }
  }

  // DOCUMENT FORM RESET
  const resetDocumentForm = () => {
    setDocName('')
    setSupplierId('')
    setIssuedDate('')
    setExpiryDate('')
    setDocFile(null)
    setEditingId(null)
  }

  // UPLOAD / UPDATE DOCUMENT
  const saveDocument = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!editingId && !docFile) {
      setMessage('Please select a document file.')
      return
    }

    const formData = new FormData()
    formData.append('document_name', docName)
    formData.append('supplier', supplierId)
    formData.append('issued_date', issuedDate)
    formData.append('expiry_date', expiryDate)

    if (docFile) {
      formData.append('document_file', docFile)
    }

    try {
      const response = await fetch(
        editingId
          ? `${API}documents/${editingId}/`
          : `${API}documents/`,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            Authorization: `Token ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(JSON.stringify(data))
      }

      setMessage(
        editingId
          ? 'Document updated successfully.'
          : 'Document uploaded successfully.'
      )

      resetDocumentForm()
      setActivePage('documents')
    } catch (error) {
      setMessage(`Save failed: ${error.message}`)
    }
  }

  // EDIT DOCUMENT
  const editDocument = (doc) => {
    setEditingId(doc.id)
    setDocName(doc.document_name || '')
    setSupplierId(String(doc.supplier || ''))
    setIssuedDate(doc.issued_date || '')
    setExpiryDate(doc.expiry_date || '')
    setDocFile(null)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // DELETE DOCUMENT
  const deleteDocument = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return
    }

    try {
      const response = await fetch(`${API}documents/${id}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Unable to delete document.')
      }

      setMessage('Document deleted successfully.')
      setDocuments(prev => prev.filter(doc => doc.id !== id))
    } catch (error) {
      setMessage(error.message)
    }
  }

  // APPROVE / REJECT
  const verifyDocument = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this document?`)) {
      return
    }

    try {
      const response = await fetch(
        `${API}documents/${id}/${action}/`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Token ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Verification failed.')
      }

      setMessage(data.message || `Document ${action} successful.`)

      setDocuments(prev =>
        prev.map(doc =>
          doc.id === id
            ? { ...doc, status: action === 'approve' ? 'Approved' : 'Rejected' }
            : doc
        )
      )
    } catch (error) {
      setMessage(error.message)
    }
  }

  // SUPPLIER NAME
  const getSupplierName = (id) => {
    const supplier = suppliers.find(
      item => String(item.id) === String(id)
    )

    return supplier?.supplier_name || 'Unknown Supplier'
  }

  // FILE URL
  const getFileUrl = (file) => {
    if (!file) return '#'
    return file.startsWith('http') ? file : `${BASE}${file}`
  }

  // EXPIRY STATUS
  const getExpiryStatus = (doc) => {
    if (doc.expiry_status) return doc.expiry_status

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const expiry = new Date(`${doc.expiry_date}T00:00:00`)
    const days = (expiry - today) / (1000 * 60 * 60 * 24)

    if (days < 0) return 'Expired'
    if (days <= 30) return 'Expiring Soon'

    return 'Valid'
  }

  // LOGIN PAGE
  if (!token) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo">VT</div>

          <div className="brand">
            <h1>VendorTrack</h1>
            <p>Supplier Compliance Management</p>
          </div>

          <div className="login-heading">
            <h2>Welcome Back!</h2>
            <p>Sign in to access your admin dashboard.</p>
          </div>

          <form onSubmit={handleLogin}>
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          {message && <p className="login-message">{message}</p>}

          <p className="footer-text">
            © 2026 VendorTrack. All rights reserved.
          </p>
        </div>
      </div>
    )
  }

  const navItems = [
    { id: 'dashboard', icon: '▦', label: 'Dashboard' },
    { id: 'suppliers', icon: '♙', label: 'Suppliers' },
    { id: 'documents', icon: '▤', label: 'Documents' },
    { id: 'verification', icon: '✓', label: 'Document Verification' },
    { id: 'expiry', icon: '◷', label: 'Expiry Tracking' },
    { id: 'reports', icon: '▥', label: 'Reports' }
  ]

  const pageTitles = {
    dashboard: 'Dashboard Overview',
    suppliers: 'Supplier Management',
    documents: 'Document Management',
    verification: 'Document Verification',
    expiry: 'Expiry Tracking',
    reports: 'Reports'
  }

  const totalSuppliers = Number(dashboard?.total_suppliers) || 0
  const totalDocuments = Number(dashboard?.total_documents) || 0
  const approved = Number(dashboard?.approved_documents) || 0
  const pending = Number(dashboard?.pending_documents) || 0
  const expired = Number(dashboard?.expired_documents) || 0

  const approvedPercent = totalDocuments
    ? (approved / totalDocuments) * 100
    : 0

  const pendingPercent = totalDocuments
    ? (pending / totalDocuments) * 100
    : 0

  const expiredPercent = totalDocuments
    ? (expired / totalDocuments) * 100
    : 0

  const stats = [
    { title: 'Total Suppliers', value: totalSuppliers, icon: '♙', color: 'blue' },
    { title: 'Total Documents', value: totalDocuments, icon: '▤', color: 'purple' },
    { title: 'Approved Documents', value: approved, icon: '✓', color: 'green' },
    { title: 'Pending Documents', value: pending, icon: '◷', color: 'orange' },
    { title: 'Expired Documents', value: expired, icon: '!', color: 'red' }
  ]

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">VT</div>
          <div>
            <h2>VendorTrack</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => {
              setActivePage(item.id)
              setMessage('')
              setPageError('')
            }}
          >
            <span>{item.icon}</span> {item.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <button className="nav-item logout-nav" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="main-area">
        <header className="topbar">
          <div>
            <h3>{pageTitles[activePage]}</h3>
            <p>VendorTrack Supplier Compliance Management</p>
          </div>

          {/* LOGGED-IN USER PROFILE */}
          <div className="admin-profile">
            <div className="admin-avatar">
              {(loggedInUsername || 'U').charAt(0).toUpperCase()}
            </div>
            <span>{loggedInUsername || 'User'}</span>
          </div>
        </header>

        <main className="dashboard-content">

          {message && (
            <div className="dashboard-error">{message}</div>
          )}

          {pageError && (
            <div className="dashboard-error">{pageError}</div>
          )}

          {pageLoading && (
            <div className="loading-card">Loading data...</div>
          )}

          {/* DASHBOARD */}
          {activePage === 'dashboard' && !pageLoading && (
            <>
              <div className="welcome-section">
                <div>
                  <h1>Dashboard</h1>
                  <p>Here's what's happening with your suppliers today.</p>
                </div>

                <button
                  className="primary-btn"
                  onClick={() => setActivePage('suppliers')}
                >
                  + Manage Suppliers
                </button>
              </div>

              {dashboard && (
                <>
                  <section className="stats-grid">
                    {stats.map(item => (
                      <div className="stat-card" key={item.title}>
                        <div className={`stat-icon ${item.color}`}>
                          {item.icon}
                        </div>
                        <p>{item.title}</p>
                        <h2>{item.value}</h2>
                      </div>
                    ))}
                  </section>

                  <section className="dashboard-grid">
                    <div className="info-card">
                      <div className="section-heading">
                        <div>
                          <h3>Document Overview</h3>
                          <p>Current document compliance status</p>
                        </div>
                        <span className="info-icon">▤</span>
                      </div>

                      <div className="chart-layout">
                        <div
                          className="donut-chart"
                          style={{
                            background: totalDocuments === 0
                              ? '#e5e7eb'
                              : `conic-gradient(
                                  #20a36b 0% ${approvedPercent}%,
                                  #e9a23b ${approvedPercent}% ${approvedPercent + pendingPercent}%,
                                  #e05265 ${approvedPercent + pendingPercent}% 100%
                                )`
                          }}
                        >
                          <div className="donut-center">
                            <strong>{totalDocuments}</strong>
                            <span>Documents</span>
                          </div>
                        </div>

                        <div className="chart-legend">
                          <div>
                            <span className="legend-dot approved-dot"></span>
                            <span>Approved</span>
                            <strong>{approved}</strong>
                          </div>

                          <div>
                            <span className="legend-dot pending-dot"></span>
                            <span>Pending</span>
                            <strong>{pending}</strong>
                          </div>

                          <div>
                            <span className="legend-dot expired-dot"></span>
                            <span>Expired</span>
                            <strong>{expired}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="info-card">
                      <div className="section-heading">
                        <div>
                          <h3>Supplier Status Overview</h3>
                          <p>Supplier registration summary</p>
                        </div>
                        <span className="info-icon">♙</span>
                      </div>

                      <div className="supplier-total-box">
                        <div className="supplier-total-icon">♙</div>
                        <div>
                          <span>Total Registered Suppliers</span>
                          <h2>{totalSuppliers}</h2>
                        </div>
                      </div>

                      <button
                        className="secondary-btn"
                        onClick={() => setActivePage('suppliers')}
                      >
                        View Suppliers →
                      </button>
                    </div>
                  </section>

                  <section className="dashboard-grid lower-grid">
                    <div className="info-card">
                      <div className="section-heading">
                        <div>
                          <h3>Document Expiry Alerts</h3>
                          <p>Monitor upcoming document expiry</p>
                        </div>
                        <span className="info-icon orange-icon">◷</span>
                      </div>

                      <p>Expired documents: {expired}</p>

                      <button
                        className="secondary-btn"
                        onClick={() => setActivePage('expiry')}
                      >
                        View Expiry Tracking →
                      </button>
                    </div>

                    <div className="info-card">
                      <div className="section-heading">
                        <div>
                          <h3>Quick Actions</h3>
                          <p>Quick access to management tasks</p>
                        </div>
                      </div>

                      <div className="quick-actions-grid">
                        <button
                          className="quick-action"
                          onClick={() => setActivePage('suppliers')}
                        >
                          <strong>Manage Suppliers</strong>
                          <small>Add or update suppliers</small>
                        </button>

                        <button
                          className="quick-action"
                          onClick={() => setActivePage('documents')}
                        >
                          <strong>Upload Documents</strong>
                          <small>Manage supplier documents</small>
                        </button>

                        <button
                          className="quick-action"
                          onClick={() => setActivePage('verification')}
                        >
                          <strong>Verify Documents</strong>
                          <small>Approve or reject documents</small>
                        </button>

                        <button
                          className="quick-action"
                          onClick={() => setActivePage('reports')}
                        >
                          <strong>View Reports</strong>
                          <small>View management reports</small>
                        </button>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </>
          )}

          {/* SUPPLIERS */}
          {activePage === 'suppliers' && (
            <Supplier
              onBack={() => setActivePage('dashboard')}
            />
          )}

          {/* DOCUMENTS */}
          {activePage === 'documents' && !pageLoading && (
            <section className="info-card">
              <h2>{editingId ? 'Edit Document' : 'Upload Document'}</h2>

              <form onSubmit={saveDocument} className="document-form">
                <label>Document Name</label>
                <input
                  value={docName}
                  onChange={e => setDocName(e.target.value)}
                  placeholder="Enter document name"
                  required
                />

                <label>Select Supplier</label>
                <select
                  value={supplierId}
                  onChange={e => setSupplierId(e.target.value)}
                  required
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.supplier_name}
                    </option>
                  ))}
                </select>

                <label>Issued Date</label>
                <input
                  type="date"
                  value={issuedDate}
                  onChange={e => setIssuedDate(e.target.value)}
                  required
                />

                <label>Expiry Date</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={e => setExpiryDate(e.target.value)}
                  required
                />

                <label>Document File</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={e => setDocFile(e.target.files[0])}
                />

                <button className="primary-btn" type="submit">
                  {editingId ? 'Update Document' : 'Upload Document'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={resetDocumentForm}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <h2>All Documents</h2>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Supplier</th>
                      <th>Issued</th>
                      <th>Expiry</th>
                      <th>Status</th>
                      <th>File</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc.id}>
                        <td>{doc.document_name}</td>
                        <td>{getSupplierName(doc.supplier)}</td>
                        <td>{doc.issued_date}</td>
                        <td>{doc.expiry_date}</td>
                        <td>{doc.status}</td>
                        <td>
                          {doc.document_file && (
                            <a
                              href={getFileUrl(doc.document_file)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View / Download
                            </a>
                          )}
                        </td>
                        <td>
                          <button onClick={() => editDocument(doc)}>
                            Edit
                          </button>
                          <button onClick={() => deleteDocument(doc.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {documents.length === 0 && <p>No documents found.</p>}
              </div>
            </section>
          )}

          {/* VERIFICATION */}
          {activePage === 'verification' && !pageLoading && (
            <section className="info-card">
              <h2>Document Verification</h2>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Supplier</th>
                      <th>Expiry Date</th>
                      <th>Status</th>
                      <th>File</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc.id}>
                        <td>{doc.document_name}</td>
                        <td>{getSupplierName(doc.supplier)}</td>
                        <td>{doc.expiry_date}</td>
                        <td>{doc.status}</td>
                        <td>
                          {doc.document_file && (
                            <a
                              href={getFileUrl(doc.document_file)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View File
                            </a>
                          )}
                        </td>
                        <td>
                          {doc.status === 'Pending' ? (
                            <>
                              <button
                                onClick={() =>
                                  verifyDocument(doc.id, 'approve')
                                }
                              >
                                Approve
                              </button>

                              <button
                                onClick={() =>
                                  verifyDocument(doc.id, 'reject')
                                }
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            doc.status
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {documents.length === 0 && <p>No documents found.</p>}
              </div>
            </section>
          )}

          {/* EXPIRY TRACKING */}
          {activePage === 'expiry' && !pageLoading && (
            <section className="info-card">
              <h2>Document Expiry Tracking</h2>
              <p>Expiry classification based on the 30-day rule.</p>

              <section className="stats-grid">
                {['Expired', 'Expiring Soon', 'Valid'].map(status => (
                  <div className="stat-card" key={status}>
                    <p>{status}</p>
                    <h2>
                      {documents.filter(
                        doc => getExpiryStatus(doc) === status
                      ).length}
                    </h2>
                  </div>
                ))}
              </section>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Supplier</th>
                      <th>Expiry Date</th>
                      <th>Expiry Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc.id}>
                        <td>{doc.document_name}</td>
                        <td>{getSupplierName(doc.supplier)}</td>
                        <td>{doc.expiry_date}</td>
                        <td>{getExpiryStatus(doc)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {documents.length === 0 && <p>No documents found.</p>}
              </div>
            </section>
          )}

          {/* REPORTS */}
          {activePage === 'reports' && !pageLoading && (
            <section className="info-card">
              <h2>Supplier Reports</h2>

              {reports && (
                <>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Supplier</th>
                          <th>Company</th>
                          <th>Email</th>
                          <th>Phone</th>
                        </tr>
                      </thead>

                      <tbody>
                        {(reports.supplier_reports || []).map(s => (
                          <tr key={s.id}>
                            <td>{s.supplier_name}</td>
                            <td>{s.company_name}</td>
                            <td>{s.email}</td>
                            <td>{s.phone}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h2>Verification Summary</h2>

                  <section className="stats-grid">
                    <div className="stat-card">
                      <p>Approved</p>
                      <h2>{reports.verification_reports?.approved || 0}</h2>
                    </div>

                    <div className="stat-card">
                      <p>Pending</p>
                      <h2>{reports.verification_reports?.pending || 0}</h2>
                    </div>

                    <div className="stat-card">
                      <p>Rejected</p>
                      <h2>{reports.verification_reports?.rejected || 0}</h2>
                    </div>
                  </section>

                  <h2>Expired Documents</h2>

                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Document</th>
                          <th>Supplier ID</th>
                          <th>Expiry Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {(reports.expired_documents || []).map(doc => (
                          <tr key={doc.id}>
                            <td>{doc.document_name}</td>
                            <td>{doc.supplier}</td>
                            <td>{doc.expiry_date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          )}

        </main>
      </div>
    </div>
  )
}

export default App
