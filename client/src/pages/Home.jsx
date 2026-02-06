import React from 'react'
import { Container, Row, Col, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Home = () => {
  const { user } = useAuth()

  return (
    <Container className="mt-5">
      <div className="text-center mb-5 fade-in">
        <h1 className="display-4 mb-3" style={{background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}>
          Report City Issues
        </h1>
        <p className="lead mb-4" style={{color: 'var(--text-secondary)'}}>
          Help make your city better by reporting issues like garbage, potholes, 
          broken streetlights, and more.
        </p>
        
        {!user && (
          <div className="mb-4">
            <Button as={Link} to="/user-select" variant="primary" size="lg" className="me-3">
              <i className="fas fa-rocket me-2"></i>
              Get Started
            </Button>
            <Button as={Link} to="/user-select" variant="outline-primary" size="lg">
              <i className="fas fa-sign-in-alt me-2"></i>
              Login
            </Button>
          </div>
        )}
        
        {user && (
          <Button as={Link} to="/dashboard" variant="primary" size="lg">
            <i className="fas fa-tachometer-alt me-2"></i>
            Go to Dashboard
          </Button>
        )}
      </div>

      <Row className="mt-5">
        <Col md={4}>
          <div className="feature-card slide-in">
            <i className="fas fa-camera fa-3x mb-3" style={{background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}></i>
            <h5>Upload Photo</h5>
            <p style={{color: 'var(--text-secondary)'}}>Take a photo of the issue to help authorities understand the problem better.</p>
          </div>
        </Col>
        <Col md={4}>
          <div className="feature-card slide-in" style={{animationDelay: '0.1s'}}>
            <i className="fas fa-map-marker-alt fa-3x mb-3" style={{background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}></i>
            <h5>Add Location</h5>
            <p style={{color: 'var(--text-secondary)'}}>Automatically detect or manually add the location of the issue.</p>
          </div>
        </Col>
        <Col md={4}>
          <div className="feature-card slide-in" style={{animationDelay: '0.2s'}}>
            <i className="fas fa-tasks fa-3x mb-3" style={{background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}></i>
            <h5>Track Progress</h5>
            <p style={{color: 'var(--text-secondary)'}}>Monitor the status of your reports from submission to completion.</p>
          </div>
        </Col>
      </Row>

      <Row className="mt-5">
        <Col md={10} className="mx-auto">
          <div className="text-center">
            <h3 className="mb-4" style={{color: 'var(--text-primary)'}}>How It Works</h3>
            <Row>
              <Col md={3}>
                <div className="mb-3">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle text-white mb-3" 
                       style={{width: '70px', height: '70px', background: 'var(--gradient-primary)'}}>
                    <span className="fw-bold fs-4">1</span>
                  </div>
                  <h6 className="mt-2" style={{color: 'var(--text-primary)'}}>Report Issue</h6>
                  <small style={{color: 'var(--text-secondary)'}}>Upload photo and location</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="mb-3">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle text-white mb-3" 
                       style={{width: '70px', height: '70px', background: 'var(--gradient-secondary)'}}>
                    <span className="fw-bold fs-4">2</span>
                  </div>
                  <h6 className="mt-2" style={{color: 'var(--text-primary)'}}>Admin Review</h6>
                  <small style={{color: 'var(--text-secondary)'}}>Admin assigns to worker</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="mb-3">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle text-white mb-3" 
                       style={{width: '70px', height: '70px', background: 'var(--gradient-primary)'}}>
                    <span className="fw-bold fs-4">3</span>
                  </div>
                  <h6 className="mt-2" style={{color: 'var(--text-primary)'}}>Work Progress</h6>
                  <small style={{color: 'var(--text-secondary)'}}>Worker updates status</small>
                </div>
              </Col>
              <Col md={3}>
                <div className="mb-3">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle text-white mb-3" 
                       style={{width: '70px', height: '70px', background: 'var(--gradient-secondary)'}}>
                    <span className="fw-bold fs-4">4</span>
                  </div>
                  <h6 className="mt-2" style={{color: 'var(--text-primary)'}}>Completed</h6>
                  <small style={{color: 'var(--text-secondary)'}}>Issue resolved</small>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>

      {/* Stats Section */}
      <Row className="mt-5 mb-5">
        <Col md={8} className="mx-auto">
          <div className="text-center p-4 rounded-3" style={{background: 'var(--gradient-primary)', color: 'white'}}>
            <h4 className="mb-3">
              <i className="fas fa-chart-line me-2"></i>
              Making Cities Better Together
            </h4>
            <Row>
              <Col md={4}>
                <h2 className="mb-0">1000+</h2>
                <small>Issues Reported</small>
              </Col>
              <Col md={4}>
                <h2 className="mb-0">850+</h2>
                <small>Issues Resolved</small>
              </Col>
              <Col md={4}>
                <h2 className="mb-0">95%</h2>
                <small>Success Rate</small>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </Container>
  )
}

export default Home