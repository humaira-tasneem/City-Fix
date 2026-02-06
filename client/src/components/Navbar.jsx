import React from 'react'
import { Navbar as BootstrapNavbar, Nav, Container, Button } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleBrandClick = () => {
    // Always go to home and clear session
    logout()
    navigate('/')
  }

  return (
    <BootstrapNavbar variant="dark" expand="lg" sticky="top" className="sticky-navbar slate-teal-navbar">
      <Container>
        <BootstrapNavbar.Brand onClick={handleBrandClick} style={{cursor: 'pointer'}}>
          <i className="fas fa-city me-2"></i>
          CityFix
        </BootstrapNavbar.Brand>
        
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {user ? (
              <>
                <Nav.Link as={Link} to="/dashboard">
                  <i className="fas fa-tachometer-alt me-1"></i>
                  Dashboard
                </Nav.Link>
                <Nav.Item className="d-flex align-items-center">
                  <span className="navbar-text me-3">
                    Welcome, {user.name}
                  </span>
                  <Button variant="outline-light" size="sm" onClick={handleBrandClick}>
                    <i className="fas fa-sign-out-alt me-1"></i>
                    Logout
                  </Button>
                </Nav.Item>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/user-select">
                  <Button variant="outline-light" size="sm" className="me-2">
                    <i className="fas fa-sign-in-alt me-1"></i>
                    Login
                  </Button>
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  <Button variant="light" size="sm">
                    <i className="fas fa-user-plus me-1"></i>
                    Register
                  </Button>
                </Nav.Link>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  )
}

export default Navbar