import React, { useState, useEffect } from 'react'
import { Modal, Form, Button, Table, Badge, Alert, Row, Col } from 'react-bootstrap'
import axios from 'axios'

const WorkerManagement = ({ show, onHide, onWorkerAdded }) => {
  const [workers, setWorkers] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    location: '',
    latitude: '',
    longitude: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    if (show) {
      fetchWorkers()
    }
  }, [show])

  const fetchWorkers = async () => {
    try {
      const response = await axios.get('/api/workers')
      setWorkers(response.data)
    } catch (error) {
      console.error('Error fetching workers:', error)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const getLocationCoordinates = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6)
          })
        },
        (error) => {
          alert('Unable to get location. Please enter coordinates manually.')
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

    try {
      const response = await axios.post('/api/workers', formData)
      setMessage('Worker added successfully!')
      setFormData({
        name: '',
        email: '',
        password: '',
        location: '',
        latitude: '',
        longitude: ''
      })
      setShowAddForm(false)
      fetchWorkers()
      if (onWorkerAdded) onWorkerAdded()
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error adding worker')
    }
    
    setLoading(false)
  }

  const getLocationBadge = (worker) => {
    if (worker.location) {
      return <Badge bg="info">{worker.location}</Badge>
    }
    return <Badge bg="secondary">No Location</Badge>
  }

  return (
    <Modal show={show} onHide={onHide} size="xl">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-users-cog me-2"></i>
          Worker Management
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {message && (
          <Alert variant={message.includes('Error') ? 'danger' : 'success'}>
            {message}
          </Alert>
        )}

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5>Current Workers ({workers.length})</h5>
          <Button 
            variant="primary" 
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <i className="fas fa-plus me-2"></i>
            Add New Worker
          </Button>
        </div>

        {showAddForm && (
          <div className="card mb-4">
            <div className="card-header">
              <h6 className="mb-0">Add New Worker</h6>
            </div>
            <div className="card-body">
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Full Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter worker's full name"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create password"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Work Location/Area</Form.Label>
                      <Form.Control
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g., Downtown, North District"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={5}>
                    <Form.Group className="mb-3">
                      <Form.Label>Latitude</Form.Label>
                      <Form.Control
                        type="number"
                        step="any"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleChange}
                        placeholder="40.7128"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={5}>
                    <Form.Group className="mb-3">
                      <Form.Label>Longitude</Form.Label>
                      <Form.Control
                        type="number"
                        step="any"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleChange}
                        placeholder="-74.0060"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Form.Label>&nbsp;</Form.Label>
                    <Button
                      type="button"
                      variant="outline-primary"
                      className="w-100"
                      onClick={getLocationCoordinates}
                    >
                      <i className="fas fa-location-arrow"></i>
                    </Button>
                  </Col>
                </Row>

                <div className="d-flex gap-2">
                  <Button type="submit" variant="success" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Adding...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user-plus me-2"></i>
                        Add Worker
                      </>
                    )}
                  </Button>
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => setShowAddForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </div>
          </div>
        )}

        <Table responsive hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Location</th>
              <th>Coordinates</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {workers.map((worker) => (
              <tr key={worker.id}>
                <td>
                  <strong>{worker.name}</strong>
                </td>
                <td>{worker.email}</td>
                <td>{getLocationBadge(worker)}</td>
                <td>
                  {worker.latitude && worker.longitude ? (
                    <small className="text-muted">
                      {worker.latitude}, {worker.longitude}
                    </small>
                  ) : (
                    <small className="text-muted">No coordinates</small>
                  )}
                </td>
                <td>
                  <Badge bg="success">Active</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {workers.length === 0 && (
          <div className="text-center py-4">
            <i className="fas fa-users fa-3x text-muted mb-3"></i>
            <p className="text-muted">No workers found. Add your first worker!</p>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default WorkerManagement