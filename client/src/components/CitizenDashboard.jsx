import React, { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Form, Button, Table, Badge, Alert } from 'react-bootstrap'
import axios from 'axios'

const CitizenDashboard = () => {
  const [reports, setReports] = useState([])
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 })
  const [formData, setFormData] = useState({
    category: '',
    location: '',
    latitude: '',
    longitude: '',
    description: '',
    photo: null
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports')
      setReports(response.data)
      
      // Calculate stats
      const total = response.data.length
      const pending = response.data.filter(r => r.status === 'submitted').length
      const completed = response.data.filter(r => r.status === 'completed').length
      setStats({ total, pending, completed })
    } catch (error) {
      console.error('Error fetching reports:', error)
    }
  }

  const handleChange = (e) => {
    if (e.target.name === 'photo') {
      setFormData({ ...formData, photo: e.target.files[0] })
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value })
    }
  }

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setFormData({
            ...formData,
            location: `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`,
            latitude: latitude.toString(),
            longitude: longitude.toString()
          })
        },
        (error) => {
          alert('Unable to get location. Please enter manually.')
        }
      )
    } else {
      alert('Geolocation is not supported by this browser.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const submitData = new FormData()
    submitData.append('category', formData.category)
    submitData.append('location', formData.location)
    submitData.append('latitude', formData.latitude || '0')
    submitData.append('longitude', formData.longitude || '0')
    submitData.append('description', formData.description)
    if (formData.photo) {
      submitData.append('photo', formData.photo)
    }

    try {
      await axios.post('/api/reports', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      setMessage('Report submitted successfully!')
      setFormData({ 
        category: '', 
        location: '', 
        latitude: '',
        longitude: '',
        description: '', 
        photo: null 
      })
      // Reset file input
      const fileInput = document.querySelector('input[type="file"]')
      if (fileInput) fileInput.value = ''
      
      fetchReports()
    } catch (error) {
      console.error('Submit error:', error)
      setMessage('Error submitting report. Please try again.')
    }
    
    setLoading(false)
  }

  const getStatusBadge = (status) => {
    const variants = {
      submitted: 'warning',
      'in-progress': 'info',
      completed: 'success'
    }
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5><i className="fas fa-plus-circle me-2"></i>Report New Issue</h5>
            </Card.Header>
            <Card.Body>
              {message && (
                <Alert variant={message.includes('Error') ? 'danger' : 'success'}>
                  {message}
                </Alert>
              )}
              
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Category</Form.Label>
                      <Form.Select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="garbage">Garbage/Waste</option>
                        <option value="road">Road/Pothole</option>
                        <option value="drainage">Drainage</option>
                        <option value="electrical">Electrical/Streetlight</option>
                        <option value="others">Others</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Photo</Form.Label>
                      <Form.Control
                        type="file"
                        name="photo"
                        accept="image/*"
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Location</Form.Label>
                  <Form.Control
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter location or use GPS"
                    required
                  />
                  <Button
                    type="button"
                    variant="outline-primary"
                    size="sm"
                    className="mt-2"
                    onClick={getLocation}
                  >
                    <i className="fas fa-location-arrow me-1"></i>
                    Use Current Location
                  </Button>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe the issue in detail"
                    required
                  />
                </Form.Group>
                
                <Button type="submit" variant="primary" disabled={loading}>
                  <i className="fas fa-paper-plane me-1"></i>
                  {loading ? 'Submitting...' : 'Submit Report'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card>
            <Card.Header>
              <h5><i className="fas fa-chart-bar me-2"></i>Quick Stats</h5>
            </Card.Header>
            <Card.Body>
              <div className="stat-item">
                <span className="stat-number">{stats.total}</span>
                <span className="stat-label">Total Reports</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{stats.pending}</span>
                <span className="stat-label">Pending</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{stats.completed}</span>
                <span className="stat-label">Completed</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="mt-4">
        <Card.Header>
          <h5><i className="fas fa-list me-2"></i>My Reports</h5>
        </Card.Header>
        <Card.Body>
          {reports.length === 0 ? (
            <p className="text-muted">No reports submitted yet.</p>
          ) : (
            <Table responsive>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Photo</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>{new Date(report.created_at).toLocaleDateString()}</td>
                    <td className="text-capitalize">{report.category}</td>
                    <td>{report.location}</td>
                    <td>{getStatusBadge(report.status)}</td>
                    <td>
                      {report.photo && (
                        <img
                          src={`/uploads/${report.photo}`}
                          alt="Report"
                          className="report-image"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  )
}

export default CitizenDashboard