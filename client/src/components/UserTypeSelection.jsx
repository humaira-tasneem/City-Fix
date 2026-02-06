import React from 'react'
import { Container, Row, Col, Card, Button } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'

const UserTypeSelection = () => {
  const navigate = useNavigate()

  const handleUserTypeSelect = (userType) => {
    // Navigate to login with user type parameter
    navigate(`/login/${userType}`)
  }

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={10} lg={8}>
          <div className="text-center mb-5 fade-in">
            <h2 className="mb-3" style={{background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}>
              Choose Your Role
            </h2>
            <p className="lead" style={{color: 'var(--text-secondary)'}}>
              Select how you want to access CityFix
            </p>
          </div>

          <Row className="g-4">
            {/* Admin Card */}
            <Col md={4}>
              <Card className="h-100 text-center user-type-card" onClick={() => handleUserTypeSelect('admin')}>
                <Card.Body className="p-4">
                  <div className="mb-4">
                    <div className="user-type-icon admin-icon">
                      <i className="fas fa-user-shield fa-3x"></i>
                    </div>
                  </div>
                  <h4 className="mb-3">Admin</h4>
                  <p className="text-muted mb-4">
                    Manage all reports, assign workers, and oversee the entire system
                  </p>
                  <ul className="list-unstyled text-start mb-4">
                    <li><i className="fas fa-check text-success me-2"></i>View all reports</li>
                    <li><i className="fas fa-check text-success me-2"></i>Assign workers</li>
                    <li><i className="fas fa-check text-success me-2"></i>System analytics</li>
                    <li><i className="fas fa-check text-success me-2"></i>User management</li>
                  </ul>
                  <Button variant="primary" className="w-100">
                    Login as Admin
                  </Button>
                </Card.Body>
              </Card>
            </Col>

            {/* Worker Card */}
            <Col md={4}>
              <Card className="h-100 text-center user-type-card" onClick={() => handleUserTypeSelect('worker')}>
                <Card.Body className="p-4">
                  <div className="mb-4">
                    <div className="user-type-icon worker-icon">
                      <i className="fas fa-hard-hat fa-3x"></i>
                    </div>
                  </div>
                  <h4 className="mb-3">Worker</h4>
                  <p className="text-muted mb-4">
                    View assigned tasks and update work progress
                  </p>
                  <ul className="list-unstyled text-start mb-4">
                    <li><i className="fas fa-check text-success me-2"></i>View assigned tasks</li>
                    <li><i className="fas fa-check text-success me-2"></i>Update task status</li>
                    <li><i className="fas fa-check text-success me-2"></i>Upload work photos</li>
                    <li><i className="fas fa-check text-success me-2"></i>Track progress</li>
                  </ul>
                  <Button variant="success" className="w-100">
                    Login as Worker
                  </Button>
                </Card.Body>
              </Card>
            </Col>

            {/* Citizen Card */}
            <Col md={4}>
              <Card className="h-100 text-center user-type-card" onClick={() => handleUserTypeSelect('citizen')}>
                <Card.Body className="p-4">
                  <div className="mb-4">
                    <div className="user-type-icon citizen-icon">
                      <i className="fas fa-users fa-3x"></i>
                    </div>
                  </div>
                  <h4 className="mb-3">Citizen</h4>
                  <p className="text-muted mb-4">
                    Report city issues and track their resolution
                  </p>
                  <ul className="list-unstyled text-start mb-4">
                    <li><i className="fas fa-check text-success me-2"></i>Report issues</li>
                    <li><i className="fas fa-check text-success me-2"></i>Upload photos</li>
                    <li><i className="fas fa-check text-success me-2"></i>Track status</li>
                    <li><i className="fas fa-check text-success me-2"></i>View history</li>
                  </ul>
                  <Button variant="info" className="w-100">
                    Register/Login as Citizen
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <div className="text-center mt-4">
            <Link to="/" className="btn btn-outline-secondary">
              <i className="fas fa-arrow-left me-2"></i>
              Back to Home
            </Link>
          </div>
        </Col>
      </Row>
    </Container>
  )
}

export default UserTypeSelection