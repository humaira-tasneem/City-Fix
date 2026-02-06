import React from 'react'
import { useAuth } from '../context/AuthContext'
import CitizenDashboard from '../components/CitizenDashboard'
import AdminDashboard from '../components/AdminDashboard'
import WorkerDashboard from '../components/WorkerDashboard'

const Dashboard = () => {
  const { user } = useAuth()

  const renderDashboard = () => {
    switch (user?.role) {
      case 'admin':
        return <AdminDashboard />
      case 'worker':
        return <WorkerDashboard />
      default:
        return <CitizenDashboard />
    }
  }

  return (
    <div>
      {renderDashboard()}
    </div>
  )
}

export default Dashboard