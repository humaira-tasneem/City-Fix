import React, { useState, useEffect } from 'react'
import { Container, Card, Table, Badge, Button, Modal, Form } from 'react-bootstrap'
import axios from 'axios'

const WorkerDashboard = () => {
  const [tasks, setTasks] = useState([])
  const [selectedTask, setSelectedTask] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [updateStatus, setUpdateStatus] = useState('')

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/reports')
      setTasks(response.data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const handleTaskClick = (task) => {
    setSelectedTask(task)
    setUpdateStatus(task.status)
    setShowModal(true)
  }

  const handleStatusUpdate = async () => {
    try {
      await axios.put(`/api/reports/${selectedTask.id}/status`, {
        status: updateStatus
      })
      setShowModal(false)
      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const getStatusBadge = (status) => {
    const variants = {
      submitted: 'warning',
      'in-progress': 'info',
      completed: 'success'
    }
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>
  }

  const getPriorityColor = (status) => {
    if (status === 'submitted') return 'table-warning'
    if (status === 'in-progress') return 'table-info'
    return ''
  }

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header>
          <h5><i className="fas fa-tools me-2"></i>My Assigned Tasks</h5>
        </Card.Header>
        <Card.Body>
          {tasks.length === 0 ? (
            <p className="text-muted">No tasks assigned yet.</p>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Assigned Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className={getPriorityColor(task.status)}>
                    <td>#{task.id}</td>
                    <td className="text-capitalize">{task.category}</td>
                    <td>{task.location}</td>
                    <td>{task.description?.substring(0, 50)}...</td>
                    <td>{getStatusBadge(task.status)}</td>
                    <td>{new Date(task.created_at).toLocaleDateString()}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleTaskClick(task)}
                      >
                        Update
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Task Update Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Update Task #{selectedTask?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTask && (
            <div>
              <div className="row">
                <div className="col-md-6">
                  <h6>Task Details</h6>
                  <p><strong>Category:</strong> {selectedTask.category}</p>
                  <p><strong>Location:</strong> {selectedTask.location}</p>
                  <p><strong>Description:</strong> {selectedTask.description}</p>
                  <p><strong>Reporter:</strong> {selectedTask.reporter_name}</p>
                  <p><strong>Current Status:</strong> {getStatusBadge(selectedTask.status)}</p>
                  
                  {selectedTask.admin_notes && (
                    <div>
                      <strong>Admin Notes:</strong>
                      <p className="text-muted">{selectedTask.admin_notes}</p>
                    </div>
                  )}
                  
                  {selectedTask.photo && (
                    <div>
                      <strong>Photo:</strong><br/>
                      <img
                        src={`/uploads/${selectedTask.photo}`}
                        alt="Task"
                        style={{ maxWidth: '100%', maxHeight: '200px' }}
                        className="mt-2"
                      />
                    </div>
                  )}
                </div>
                <div className="col-md-6">
                  <h6>Update Status</h6>
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        value={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.value)}
                      >
                        <option value="submitted">Submitted</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <div className="mt-3">
                      <small className="text-muted">
                        <strong>Status Guide:</strong><br/>
                        • <strong>In Progress:</strong> You've started working on this issue<br/>
                        • <strong>Completed:</strong> Issue has been resolved
                      </small>
                    </div>
                  </Form>
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleStatusUpdate}>
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}

export default WorkerDashboard