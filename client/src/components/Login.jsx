import React, { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { login } = useAuth()
  const navigate = useNavigate()
  const { userType } = useParams()

  // Handle citizen redirect
  useEffect(() => {
    if (userType === 'citizen') {
      // For citizens, redirect to register page
      navigate('/register')
      return
    }
  }, [userType, navigate])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(formData.email, formData.password)
    
    if (result.success) {
      navigate('/dashboard')
    } else {
      setError(result.error)
    }
    
    setLoading(false)
  }

  const getUserTypeInfo = () => {
    switch (userType) {
      case 'admin':
        return {
          title: 'Admin Login',
          icon: 'fas fa-user-shield',
          badge: 'Admin',
          variant: 'primary'
        }
      case 'worker':
        return {
          title: 'Worker Login',
          icon: 'fas fa-hard-hat',
          badge: 'Worker',
          variant: 'success'
        }
      default:
        return {
          title: 'Login to CityFix',
          icon: 'fas fa-sign-in-alt',
          badge: null,
          variant: 'primary'
        }
    }
  }

  const userInfo = getUserTypeInfo()

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <Card className="fade-in">
            <Card.Header className="text-center gradient-card">
              <h4 className="mb-0">
                <i className={`${userInfo.icon} me-2`}></i>
                {userInfo.title}
              </h4>
              {userInfo.badge && (
                <Badge bg={userInfo.variant} className="mt-2">
                  {userInfo.badge} Access
                </Badge>
              )}
            </Card.Header>
            <Card.Body className="p-4">
              {error && <Alert variant="danger">{error}</Alert>}
              
              {userType && (
                <Alert variant="info" className="mb-4">
                  <i className="fas fa-info-circle me-2"></i>
                  Please enter your {userType} credentials to continue.
                </Alert>
              )}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="fas fa-envelope me-2"></i>
                    Email
                  </Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>
                    <i className="fas fa-lock me-2"></i>
                    Password
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                  />
                </Form.Group>

                <Button 
                  type="submit" 
                  variant={userInfo.variant}
                  className="w-100 mb-3"
                  disabled={loading}
                  size="lg"
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin me-2"></i>
                      Logging in...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sign-in-alt me-2"></i>
                      Login
                    </>
                  )}
                </Button>
              </Form>

              <div className="text-center">
                <Link to="/user-select" className="btn btn-outline-secondary me-2">
                  <i className="fas fa-arrow-left me-1"></i>
                  Back
                </Link>
                {!userType && (
                  <small className="text-muted d-block mt-2">
                    Don't have an account? <Link to="/register" className="text-decoration-none">Register here</Link>
                  </small>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default Login