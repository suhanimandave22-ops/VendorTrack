
import { useEffect, useState } from 'react'
import './Supplier.css'

function Supplier({ onBack }) {
  const API_URL = 'http://127.0.0.1:8000/api/suppliers/'

  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)

  const emptyForm = {
    supplier_name: '',
    company_name: '',
    email: '',
    phone: '',
    address: ''
  }

  const [formData, setFormData] = useState(emptyForm)

  // Authentication Headers
  const getHeaders = () => ({
    'Authorization': `Token ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  })

  // GET - Fetch Suppliers
  const fetchSuppliers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL, {
        headers: getHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load suppliers')
      }

      setSuppliers(
        Array.isArray(data) ? data : data.results || []
      )

    } catch (err) {
      setError(err.message || 'Server connection failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSuppliers()
  }, [])

  // Search Suppliers
  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchText = search.toLowerCase()

    return (
      supplier.supplier_name?.toLowerCase().includes(searchText) ||
      supplier.company_name?.toLowerCase().includes(searchText) ||
      supplier.email?.toLowerCase().includes(searchText) ||
      supplier.phone?.toLowerCase().includes(searchText)
    )
  })

  // Handle Form Input
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  // Open Add Form
  const handleAdd = () => {
    setEditId(null)
    setFormData(emptyForm)
    setError('')
    setMessage('')
    setShowForm(true)
  }

  // Open Edit Form
  const handleEdit = (supplier) => {
    setEditId(supplier.id)

    setFormData({
      supplier_name: supplier.supplier_name || '',
      company_name: supplier.company_name || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || ''
    })

    setError('')
    setMessage('')
    setShowForm(true)
  }

  // POST / PUT - Save Supplier
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const url = editId
        ? `${API_URL}${editId}/`
        : API_URL

      const response = await fetch(url, {
        method: editId ? 'PUT' : 'POST',
        headers: getHeaders(),
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMessage =
          typeof data === 'object'
            ? Object.entries(data)
                .map(([key, value]) =>
                  `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
                )
                .join(' | ')
            : 'Unable to save supplier'

        throw new Error(errorMessage)
      }

      setMessage(
        editId
          ? 'Supplier updated successfully!'
          : 'Supplier added successfully!'
      )

      setShowForm(false)
      setFormData(emptyForm)
      setEditId(null)

      await fetchSuppliers()

    } catch (err) {
      setError(err.message || 'Unable to save supplier')
    } finally {
      setSaving(false)
    }
  }

  // DELETE - Delete Supplier
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this supplier?'
    )

    if (!confirmDelete) return

    try {
      setError('')
      setMessage('')

      const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
        headers: getHeaders()
      })

      if (!response.ok) {
        let data = {}

        try {
          data = await response.json()
        } catch {
          // Response may not contain JSON
        }

        throw new Error(data.detail || 'Unable to delete supplier')
      }

      setMessage('Supplier deleted successfully!')
      await fetchSuppliers()

    } catch (err) {
      setError(err.message || 'Delete failed')
    }
  }

  // Cancel Form
  const handleCancel = () => {
    setShowForm(false)
    setFormData(emptyForm)
    setEditId(null)
    setError('')
  }

  return (
    <div className="supplier-page">

      {/* Header */}
      <div className="supplier-header">
        <div>
          <h2>Supplier Management</h2>
          <p>Manage and monitor all your suppliers</p>
        </div>

        <button className="supplier-add-btn" onClick={handleAdd}>
          + Add Supplier
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="supplier-success">
          {message}
          <button onClick={() => setMessage('')}>×</button>
        </div>
      )}

      {error && (
        <div className="supplier-error">
          {error}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="supplier-form-card">

          <h3>
            {editId ? 'Edit Supplier' : 'Add New Supplier'}
          </h3>

          <form onSubmit={handleSubmit}>

            <div className="supplier-form-grid">

              <div className="supplier-field">
                <label>Supplier Name *</label>
                <input
                  type="text"
                  name="supplier_name"
                  placeholder="Enter supplier name"
                  value={formData.supplier_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="supplier-field">
                <label>Company Name *</label>
                <input
                  type="text"
                  name="company_name"
                  placeholder="Enter company name"
                  value={formData.company_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="supplier-field">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="supplier-field">
                <label>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="supplier-field full-width">
                <label>Address *</label>
                <textarea
                  name="address"
                  placeholder="Enter complete address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="supplier-form-actions">
              <button
                type="submit"
                className="supplier-save-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editId
                    ? 'Update Supplier'
                    : 'Save Supplier'}
              </button>

              <button
                type="button"
                className="supplier-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Supplier List */}
      <div className="supplier-list-card">

        <div className="supplier-list-header">
          <div>
            <h3>Supplier List</h3>
            <p>{filteredSuppliers.length} suppliers found</p>
          </div>

          <input
            className="supplier-search"
            type="text"
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="supplier-loading">Loading suppliers...</p>
        ) : (
          <div className="supplier-table-wrapper">

            <table className="supplier-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Supplier Name</th>
                  <th>Company Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>{supplier.id}</td>
                    <td>{supplier.supplier_name}</td>
                    <td>{supplier.company_name}</td>
                    <td>{supplier.email}</td>
                    <td>{supplier.phone}</td>
                    <td>{supplier.address}</td>

                    <td className="supplier-actions">
                      <button
                        className="supplier-edit-btn"
                        onClick={() => handleEdit(supplier)}
                      >
                        Edit
                      </button>

                      <button
                        className="supplier-delete-btn"
                        onClick={() => handleDelete(supplier.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredSuppliers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="supplier-empty">
                      No suppliers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        )}

      </div>

      {/* Back Button */}
      {onBack && (
        <button className="supplier-back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
      )}

    </div>
  )
}

export default Supplier
