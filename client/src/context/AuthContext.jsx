import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

// Create context
const AuthContext = createContext()

// Custom hook to use AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load token and user data from sessionStorage (clears on browser close)
    const token = sessionStorage.getItem('token')
    const userData = sessionStorage.getItem('user')

    if (token && userData) {
      setUser(JSON.parse(userData))
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    setLoading(false)
  }, [])

  // Login function
  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/login', { email, password })
      const { token, user: userData } = response.data

      // Save to sessionStorage
      sessionStorage.setItem('token', token)
      sessionStorage.setItem('user', JSON.stringify(userData))

      // Set default Axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      setUser(userData)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Login failed'
      }
    }
  }

  // Register function
  const register = async (name, email, password) => {
    try {
      const response = await axios.post('/api/register', { name, email, password })
      const { token, user: userData } = response.data

      // Save to sessionStorage
      sessionStorage.setItem('token', token)
      sessionStorage.setItem('user', JSON.stringify(userData))

      // Set default Axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      setUser(userData)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Registration failed'
      }
    }
  }

  // Logout function
  const logout = () => {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    delete axios.defaults.headers.common['Authorization']
    setUser(null)
  }

  const value = {
    user,
    login,
    register,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
