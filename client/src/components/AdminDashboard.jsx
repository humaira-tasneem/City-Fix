import React, { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Table, Badge, Button, Modal, Form } from 'react-bootstrap'
import axios from 'axios'
import WorkerManagement from './WorkerManagement'

const AdminDashboard = () => {
  const [reports, setReports] = useState([])
  const [workers, setWorkers] = useState([])
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 })
  const [selectedReport, setSelectedReport] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showWorkerManagement, setShowWorkerManagement] = useState(false)
  const [showLocationAnalytics, setShowLocationAnalytics] = useState(false)
  const [showPerformanceReports, setShowPerformanceReports] = useState(false)
  const [showFullMap, setShowFullMap] = useState(false)
  const [updateData, setUpdateData] = useState({
    status: '',
    assignedWorkerId: '',
    adminNotes: ''
  })

  useEffect(() => {
    fetchReports()
    fetchWorkers()
  }, [])

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports')
      setReports(response.data)
      
      // Calculate stats
      const total = response.data.length
      const pending = response.data.filter(r => r.status === 'submitted').length
      const inProgress = response.data.filter(r => r.status === 'in-progress').length
      const completed = response.data.filter(r => r.status === 'completed').length
      setStats({ total, pending, inProgress, completed })
    } catch (error) {
      console.error('Error fetching reports:', error)
    }
  }

  const fetchWorkers = async () => {
    try {
      const response = await axios.get('/api/workers')
      setWorkers(response.data)
    } catch (error) {
      console.error('Error fetching workers:', error)
    }
  }

  const handleReportClick = (report) => {
    setSelectedReport(report)
    setUpdateData({
      status: report.status,
      assignedWorkerId: report.assigned_worker_id || '',
      adminNotes: report.admin_notes || ''
    })
    setShowModal(true)
  }

  const handleUpdate = async () => {
    try {
      await axios.put(`/api/reports/${selectedReport.id}/status`, updateData)
      setShowModal(false)
      fetchReports()
    } catch (error) {
      console.error('Error updating report:', error)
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

  // Button functionality handlers
  const handleExportData = () => {
    // Export reports data as JSON (can be expanded to CSV, PDF, etc.)
    const dataToExport = {
      reports: reports,
      workers: workers,
      stats: stats,
      exportDate: new Date().toISOString()
    }
    
    const dataStr = JSON.stringify(dataToExport, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `cityfix-data-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleExportPerformanceReport = () => {
    // Export performance report
    const performanceData = {
      responseTime: '2.3 hrs',
      resolutionRate: '85%',
      satisfaction: '4.2/5',
      workerPerformance: workers.map(worker => {
        const assignedReports = reports.filter(r => r.assigned_worker_id === worker.id);
        const completedReports = assignedReports.filter(r => r.status === 'completed');
        const successRate = assignedReports.length > 0 ? Math.round((completedReports.length / assignedReports.length) * 100) : 0;
        
        return {
          name: worker.name,
          assigned: assignedReports.length,
          completed: completedReports.length,
          successRate: successRate + '%',
          avgTime: '1.8 hrs'
        }
      }),
      categoryBreakdown: ['garbage', 'road', 'electrical', 'drainage', 'others'].map(category => {
        const count = reports.filter(r => r.category === category).length;
        const percentage = reports.length > 0 ? Math.round((count / reports.length) * 100) : 0;
        return { category, count, percentage: percentage + '%' }
      }),
      exportDate: new Date().toISOString()
    }
    
    const dataStr = JSON.stringify(performanceData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `cityfix-performance-report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stats-card stats-primary">
            <Card.Body>
              <h5>Total Reports</h5>
              <h2 className="stat-number">{stats.total}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card stats-warning">
            <Card.Body>
              <h5>Pending</h5>
              <h2 className="stat-number">{stats.pending}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card stats-info">
            <Card.Body>
              <h5>In Progress</h5>
              <h2 className="stat-number">{stats.inProgress}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card stats-success">
            <Card.Body>
              <h5>Completed</h5>
              <h2 className="stat-number">{stats.completed}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col>
          <div className="d-flex gap-2">
            <Button 
              variant="outline-primary" 
              onClick={() => setShowWorkerManagement(true)}
            >
              <i className="fas fa-users-cog me-2"></i>
              Manage Workers
            </Button>
            <Button 
              variant="outline-info"
              onClick={() => setShowLocationAnalytics(true)}
            >
              <i className="fas fa-map-marked-alt me-2"></i>
              Location Analytics
            </Button>
            <Button 
              variant="outline-success"
              onClick={() => setShowPerformanceReports(true)}
            >
              <i className="fas fa-chart-bar me-2"></i>
              Performance Reports
            </Button>
          </div>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5><i className="fas fa-cogs me-2"></i>Manage Reports</h5>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>Reporter</th>
                <th>Category</th>
                <th>Location</th>
                <th>Status</th>
                <th>Assigned Worker</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    <div className="text-muted">
                      <i className="fas fa-inbox fa-3x mb-3 d-block"></i>
                      <h5>No Reports Yet</h5>
                      <p>Reports submitted by citizens will appear here for management.</p>
                      <small>Start by having citizens register and submit reports, or add workers through the "Manage Workers" button above.</small>
                    </div>
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id}>
                    <td>#{report.id}</td>
                    <td>{report.reporter_name}</td>
                    <td className="text-capitalize">{report.category}</td>
                    <td>{report.location}</td>
                    <td>{getStatusBadge(report.status)}</td>
                    <td>{report.worker_name || 'Unassigned'}</td>
                    <td>{new Date(report.created_at).toLocaleDateString()}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleReportClick(report)}
                      >
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Report Management Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Manage Report #{selectedReport?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReport && (
            <Row>
              <Col md={6}>
                <h6>Report Details</h6>
                <p><strong>Reporter:</strong> {selectedReport.reporter_name}</p>
                <p><strong>Category:</strong> {selectedReport.category}</p>
                <p><strong>Location:</strong> {selectedReport.location}</p>
                <p><strong>Description:</strong> {selectedReport.description}</p>
                <p><strong>Date:</strong> {new Date(selectedReport.created_at).toLocaleString()}</p>
                
                {selectedReport.photo && (
                  <div>
                    <strong>Photo:</strong><br/>
                    <img
                      src={`/uploads/${selectedReport.photo}`}
                      alt="Report"
                      style={{ maxWidth: '100%', maxHeight: '200px' }}
                      className="mt-2"
                    />
                  </div>
                )}
              </Col>
              <Col md={6}>
                <h6>Update Report</h6>
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      value={updateData.status}
                      onChange={(e) => setUpdateData({...updateData, status: e.target.value})}
                    >
                      <option value="submitted">Submitted</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </Form.Select>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Assign Worker</Form.Label>
                    <Form.Select
                      value={updateData.assignedWorkerId}
                      onChange={(e) => setUpdateData({...updateData, assignedWorkerId: e.target.value})}
                    >
                      <option value="">Select Worker</option>
                      {workers.map(worker => (
                        <option key={worker.id} value={worker.id}>
                          {worker.name} {worker.location && `(${worker.location})`}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Admin Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={updateData.adminNotes}
                      onChange={(e) => setUpdateData({...updateData, adminNotes: e.target.value})}
                      placeholder="Add notes about this report..."
                    />
                  </Form.Group>
                </Form>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdate}>
            Update Report
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Worker Management Modal */}
      <WorkerManagement 
        show={showWorkerManagement}
        onHide={() => setShowWorkerManagement(false)}
        onWorkerAdded={fetchWorkers}
      />

      {/* Location Analytics Modal */}
      <Modal show={showLocationAnalytics} onHide={() => setShowLocationAnalytics(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-map-marked-alt me-2"></i>
            Location Analytics
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header>
                  <h6><i className="fas fa-map-pin me-2"></i>Reports by Location</h6>
                </Card.Header>
                <Card.Body>
                  {reports.reduce((acc, report) => {
                    acc[report.location] = (acc[report.location] || 0) + 1;
                    return acc;
                  }, {}) && Object.entries(reports.reduce((acc, report) => {
                    acc[report.location] = (acc[report.location] || 0) + 1;
                    return acc;
                  }, {})).map(([location, count]) => (
                    <div key={location} className="d-flex justify-content-between mb-2">
                      <span>{location}</span>
                      <Badge bg="primary">{count}</Badge>
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header>
                  <h6><i className="fas fa-users me-2"></i>Worker Coverage</h6>
                </Card.Header>
                <Card.Body>
                  {workers.map(worker => (
                    <div key={worker.id} className="d-flex justify-content-between mb-2">
                      <span>{worker.name}</span>
                      <small className="text-muted">{worker.location}</small>
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
          </Row>
          <Card>
            <Card.Header>
              <h6><i className="fas fa-chart-area me-2"></i>Geographic Distribution</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={8}>
                  <div className="geographic-map-container">
                    <div className="map-header mb-3">
                      <h6 className="mb-2">City Coverage Map</h6>
                      <div className="map-legend d-flex gap-3 mb-3">
                        <div className="legend-item">
                          <span className="legend-dot report-dot"></span>
                          <small>Reports</small>
                        </div>
                        <div className="legend-item">
                          <span className="legend-dot worker-dot"></span>
                          <small>Workers</small>
                        </div>
                        <div className="legend-item">
                          <span className="legend-dot coverage-dot"></span>
                          <small>Coverage Area</small>
                        </div>
                      </div>
                    </div>
                    
                    <div className="city-map">
                      {/* City Grid Background */}
                      <div className="city-grid">
                        {Array.from({length: 12}, (_, i) => (
                          <div key={i} className="grid-line"></div>
                        ))}
                      </div>
                      
                      {/* Report Locations - Only show non-completed reports */}
                      {reports.filter(report => report.status !== 'completed').map((report, index) => (
                        <div 
                          key={report.id}
                          className="map-marker report-marker"
                          style={{
                            left: `${20 + (index * 15) % 60}%`,
                            top: `${25 + (index * 12) % 50}%`
                          }}
                          title={`${report.location} - ${report.category}`}
                        >
                          <i className="fas fa-exclamation-triangle"></i>
                          <div className="marker-popup">
                            <strong>{report.location}</strong><br/>
                            <small className="text-capitalize">{report.category}</small>
                          </div>
                        </div>
                      ))}
                      
                      {/* Worker Locations */}
                      {workers.map((worker, index) => (
                        <div 
                          key={worker.id}
                          className="map-marker worker-marker"
                          style={{
                            left: `${15 + (index * 20) % 70}%`,
                            top: `${20 + (index * 18) % 60}%`
                          }}
                          title={`${worker.name} - ${worker.location}`}
                        >
                          <i className="fas fa-hard-hat"></i>
                          <div className="coverage-area"></div>
                          <div className="marker-popup">
                            <strong>{worker.name}</strong><br/>
                            <small>{worker.location}</small>
                          </div>
                        </div>
                      ))}
                      
                      {/* City Landmarks - Andhra Pradesh */}
                      <div className="landmark government-office" title="Secretariat">
                        <i className="fas fa-building"></i>
                        <span>Secretariat</span>
                      </div>
                      <div className="landmark temple" title="Tirumala Temple">
                        <i className="fas fa-place-of-worship"></i>
                        <span>Tirumala</span>
                      </div>
                      <div className="landmark port" title="Visakhapatnam Port">
                        <i className="fas fa-ship"></i>
                        <span>Vizag Port</span>
                      </div>
                      <div className="landmark beach" title="RK Beach">
                        <i className="fas fa-umbrella-beach"></i>
                        <span>RK Beach</span>
                      </div>
                    </div>
                  </div>
                </Col>
                
                <Col md={4}>
                  <div className="location-stats">
                    <h6 className="mb-3">Coverage Statistics</h6>
                    
                    <div className="stat-item mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span><i className="fas fa-map-marked-alt me-2 text-primary"></i>Total Areas</span>
                        <Badge bg="primary">{new Set(reports.map(r => r.location)).size}</Badge>
                      </div>
                    </div>
                    
                    <div className="stat-item mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span><i className="fas fa-users me-2 text-success"></i>Active Workers</span>
                        <Badge bg="success">{workers.length}</Badge>
                      </div>
                    </div>
                    
                    <div className="stat-item mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span><i className="fas fa-percentage me-2 text-info"></i>Coverage Rate</span>
                        <Badge bg="info">92%</Badge>
                      </div>
                    </div>
                    
                    <hr className="my-3" />
                    
                    <h6 className="mb-3">Hotspot Areas</h6>
                    {Object.entries(reports.reduce((acc, report) => {
                      acc[report.location] = (acc[report.location] || 0) + 1;
                      return acc;
                    }, {}))
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 3)
                    .map(([location, count], index) => (
                      <div key={location} className="hotspot-item mb-2">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <span className={`hotspot-rank rank-${index + 1}`}>{index + 1}</span>
                            <span className="ms-2">{location}</span>
                          </div>
                          <div className="hotspot-count">
                            <Badge bg={index === 0 ? 'danger' : index === 1 ? 'warning' : 'info'}>
                              {count} reports
                            </Badge>
                          </div>
                        </div>
                        <div className="hotspot-bar mt-1">
                          <div 
                            className={`hotspot-progress bg-${index === 0 ? 'danger' : index === 1 ? 'warning' : 'info'}`}
                            style={{width: `${(count / Math.max(...Object.values(reports.reduce((acc, report) => {
                              acc[report.location] = (acc[report.location] || 0) + 1;
                              return acc;
                            }, {})))) * 100}%`}}
                          ></div>
                        </div>
                      </div>
                    ))}
                    
                    <div className="mt-3">
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="w-100"
                        onClick={() => setShowFullMap(true)}
                      >
                        <i className="fas fa-external-link-alt me-2"></i>
                        View Full Map
                      </Button>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLocationAnalytics(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Performance Reports Modal */}
      <Modal show={showPerformanceReports} onHide={() => setShowPerformanceReports(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-chart-bar me-2"></i>
            Performance Reports
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col md={4}>
              <Card className="mb-3">
                <Card.Header>
                  <h6><i className="fas fa-clock me-2"></i>Response Time</h6>
                </Card.Header>
                <Card.Body>
                  <h4 className="text-success">2.3 hrs</h4>
                  <small className="text-muted">Average response time</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="mb-3">
                <Card.Header>
                  <h6><i className="fas fa-check-circle me-2"></i>Resolution Rate</h6>
                </Card.Header>
                <Card.Body>
                  <h4 className="text-info">85%</h4>
                  <small className="text-muted">Issues resolved</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="mb-3">
                <Card.Header>
                  <h6><i className="fas fa-star me-2"></i>Satisfaction</h6>
                </Card.Header>
                <Card.Body>
                  <h4 className="text-warning">4.2/5</h4>
                  <small className="text-muted">Citizen satisfaction</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Card className="mb-3">
            <Card.Header>
              <h6><i className="fas fa-user-hard-hat me-2"></i>Worker Performance</h6>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Worker</th>
                    <th>Assigned</th>
                    <th>Completed</th>
                    <th>Success Rate</th>
                    <th>Avg. Time</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map(worker => {
                    const assignedReports = reports.filter(r => r.assigned_worker_id === worker.id);
                    const completedReports = assignedReports.filter(r => r.status === 'completed');
                    const successRate = assignedReports.length > 0 ? Math.round((completedReports.length / assignedReports.length) * 100) : 0;
                    
                    return (
                      <tr key={worker.id}>
                        <td>{worker.name}</td>
                        <td>{assignedReports.length}</td>
                        <td>{completedReports.length}</td>
                        <td>
                          <Badge bg={successRate >= 80 ? 'success' : successRate >= 60 ? 'warning' : 'danger'}>
                            {successRate}%
                          </Badge>
                        </td>
                        <td>1.8 hrs</td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h6><i className="fas fa-chart-line me-2"></i>Trends & Insights</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h6>Category Breakdown</h6>
                  {['garbage', 'road', 'electrical', 'drainage', 'others'].map(category => {
                    const count = reports.filter(r => r.category === category).length;
                    const percentage = reports.length > 0 ? Math.round((count / reports.length) * 100) : 0;
                    return (
                      <div key={category} className="mb-2">
                        <div className="d-flex justify-content-between">
                          <span className="text-capitalize">{category}</span>
                          <span>{count} ({percentage}%)</span>
                        </div>
                        <div className="progress" style={{height: '6px'}}>
                          <div 
                            className="progress-bar" 
                            style={{width: `${percentage}%`}}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </Col>
                <Col md={6}>
                  <h6>Recent Activity</h6>
                  <div className="text-muted">
                    <p><i className="fas fa-arrow-up text-success me-2"></i>Report submissions increased by 15% this week</p>
                    <p><i className="fas fa-clock text-warning me-2"></i>Average resolution time improved by 0.5 hours</p>
                    <p><i className="fas fa-users text-info me-2"></i>Worker efficiency up by 12%</p>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPerformanceReports(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleExportPerformanceReport}>
            <i className="fas fa-download me-2"></i>
            Export Report
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Full Map Modal */}
      <Modal show={showFullMap} onHide={() => setShowFullMap(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-map me-2"></i>
            Andhra Pradesh - CityFix Coverage Map
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <div className="full-map-container">
            <div className="map-controls p-3">
              <Row>
                <Col md={8}>
                  <div className="d-flex gap-2 align-items-center">
                    <Badge bg="primary">
                      <i className="fas fa-map-marker-alt me-1"></i>
                      {reports.filter(r => r.status !== 'completed').length} Active Reports
                    </Badge>
                    <Badge bg="success">
                      <i className="fas fa-users me-1"></i>
                      {workers.length} Workers
                    </Badge>
                    <Badge bg="info">
                      <i className="fas fa-city me-1"></i>
                      Andhra Pradesh
                    </Badge>
                  </div>
                </Col>
                <Col md={4} className="text-end">
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={handleExportData}
                  >
                    <i className="fas fa-download me-1"></i>
                    Export
                  </Button>
                </Col>
              </Row>
            </div>
            
            <div className="andhra-pradesh-map">
              {/* Andhra Pradesh State Outline */}
              <div className="state-outline">
                <div className="state-name">
                  <h4>Andhra Pradesh</h4>
                  <small>CityFix Coverage Area</small>
                </div>
              </div>
              
              {/* Major Cities */}
              <div className="major-city visakhapatnam" title="Visakhapatnam">
                <div className="city-marker">
                  <i className="fas fa-city"></i>
                  <span>Visakhapatnam</span>
                  <div className="city-stats">
                    <small>{reports.filter(r => r.location.includes('Visakhapatnam')).length} reports</small>
                  </div>
                </div>
              </div>
              
              <div className="major-city vijayawada" title="Vijayawada">
                <div className="city-marker">
                  <i className="fas fa-city"></i>
                  <span>Vijayawada</span>
                  <div className="city-stats">
                    <small>{reports.filter(r => r.location.includes('Vijayawada')).length} reports</small>
                  </div>
                </div>
              </div>
              
              <div className="major-city guntur" title="Guntur">
                <div className="city-marker">
                  <i className="fas fa-city"></i>
                  <span>Guntur</span>
                  <div className="city-stats">
                    <small>{reports.filter(r => r.location.includes('Guntur')).length} reports</small>
                  </div>
                </div>
              </div>
              
              <div className="major-city tirupati" title="Tirupati">
                <div className="city-marker">
                  <i className="fas fa-city"></i>
                  <span>Tirupati</span>
                  <div className="city-stats">
                    <small>{reports.filter(r => r.location.includes('Tirupati')).length} reports</small>
                  </div>
                </div>
              </div>
              
              {/* Report Markers on Full Map - Only show non-completed reports */}
              {reports.filter(report => report.status !== 'completed').map((report, index) => (
                <div 
                  key={report.id}
                  className="full-map-report-marker"
                  style={{
                    left: `${25 + (index * 15) % 50}%`,
                    top: `${30 + (index * 12) % 40}%`
                  }}
                  title={`${report.location} - ${report.category}`}
                >
                  <i className="fas fa-exclamation-circle"></i>
                  <div className="full-map-popup">
                    <strong>{report.location}</strong><br/>
                    <span className="text-capitalize">{report.category}</span><br/>
                    <Badge bg={report.status === 'in-progress' ? 'info' : 'warning'}>
                      {report.status}
                    </Badge>
                  </div>
                </div>
              ))}
              
              {/* Worker Markers on Full Map */}
              {workers.map((worker, index) => (
                <div 
                  key={worker.id}
                  className="full-map-worker-marker"
                  style={{
                    left: `${20 + (index * 20) % 60}%`,
                    top: `${25 + (index * 18) % 50}%`
                  }}
                  title={`${worker.name} - ${worker.location}`}
                >
                  <i className="fas fa-user-hard-hat"></i>
                  <div className="worker-coverage-zone"></div>
                  <div className="full-map-popup">
                    <strong>{worker.name}</strong><br/>
                    <small>{worker.location}</small>
                  </div>
                </div>
              ))}
              
              {/* Geographic Features */}
              <div className="geographic-feature bay-of-bengal">
                <i className="fas fa-water"></i>
                <span>Bay of Bengal</span>
              </div>
              
              <div className="geographic-feature eastern-ghats">
                <i className="fas fa-mountain"></i>
                <span>Eastern Ghats</span>
              </div>
            </div>
            
            <div className="map-footer p-3 bg-light">
              <Row>
                <Col md={6}>
                  <h6>Coverage Summary</h6>
                  <div className="d-flex gap-3">
                    <small><strong>Total Coverage:</strong> 4 Major Cities</small>
                    <small><strong>Active Reports:</strong> {reports.length}</small>
                    <small><strong>Response Teams:</strong> {workers.length}</small>
                  </div>
                </Col>
                <Col md={6} className="text-end">
                  <small className="text-muted">
                    Last updated: {new Date().toLocaleString('en-IN')}
                  </small>
                </Col>
              </Row>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </Container>
  )
}

export default AdminDashboard