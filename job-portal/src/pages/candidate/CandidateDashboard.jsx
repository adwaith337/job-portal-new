import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Briefcase, Clock, CheckCircle, XCircle, FileText, User } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/common/StatusBadge';

const CandidateDashboard = () => {
    // State for dashboard data
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState({ applied: 0, interviews: 0, offers: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await api.get('/applications/my-applications');
                // Ensure apps is an array
                const apps = Array.isArray(response.data) ? response.data : [];
                setApplications(apps);
                
                // Calculate stats from actual data
                const newStats = {
                    applied: apps.length,
                    interviews: apps.filter(a => a.status === 'InterviewScheduled' || a.status === 2).length,
                    offers: apps.filter(a => a.status === 'Accepted' || a.status === 4).length
                };
                setStats(newStats);
            } catch (error) {
                console.error("Error fetching applications", error);
                setApplications([]);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <Container className="py-5">
            {/* Header Section */}
            <div className="mb-5">
                <h2 className="fw-bold text-dark mb-1">Candidate Dashboard</h2>
                <p className="text-muted">Welcome back! Here's an overview of your job search.</p>
            </div>

            {/* Stats Cards */}
            <Row className="g-4 mb-5">
                <Col md={4}>
                    <Card className="border-0 shadow-sm h-100 p-3">
                        <Card.Body className="d-flex align-items-center">
                            <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                                <Briefcase className="text-primary" size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted mb-0">Total Applications</h6>
                                <h3 className="fw-bold mb-0">{stats.applied}</h3>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="border-0 shadow-sm h-100 p-3">
                        <Card.Body className="d-flex align-items-center">
                            <div className="bg-warning bg-opacity-10 p-3 rounded-circle me-3">
                                <Clock className="text-warning" size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted mb-0">Interviews Pending</h6>
                                <h3 className="fw-bold mb-0">{stats.interviews}</h3>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="border-0 shadow-sm h-100 p-3">
                        <Card.Body className="d-flex align-items-center">
                            <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                                <CheckCircle className="text-success" size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted mb-0">Offers Received</h6>
                                <h3 className="fw-bold mb-0">{stats.offers}</h3>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4">
                {/* Main Content - Applications Table */}
                <Col lg={8}>
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold mb-0">Recent Applications</h5>
                            <Button variant="outline-primary" size="sm" as={Link} to="/candidate/applications">View All</Button>
                        </Card.Header>
                        <Card.Body className="p-0">
                            <Table hover responsive className="mb-0 align-middle">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="ps-4 py-3">Job Title</th>
                                        <th className="py-3">Company</th>
                                        <th className="py-3">Date</th>
                                        <th className="py-3">Status</th>
                                        <th className="pe-4 py-3 text-end">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="5" className="text-center py-5">Loading...</td></tr>
                                    ) : applications.length === 0 ? (
                                        <tr><td colSpan="5" className="text-center py-5">No applications yet.</td></tr>
                                    ) : applications.map((app) => (
                                        <tr key={app.id}>
                                            <td className="ps-4 fw-medium">{app.jobTitle || app.job?.title || 'Job Title'}</td>
                                            <td className="text-muted">{app.companyName || app.company || app.job?.companyName || 'Company'}</td>
                                            <td className="text-muted">{new Date(app.appliedDate || app.applicationDate || Date.now()).toLocaleDateString()}</td>
                                            <td><StatusBadge status={app.status} /></td>
                                            <td className="pe-4 text-end">
                                                <Button 
                                                    variant="link" 
                                                    size="sm" 
                                                    className="text-decoration-none"
                                                    as={Link}
                                                    to={`/candidate/applications/${app.id}`}
                                                >
                                                    Details
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>

                {/* Sidebar - Profile Completion & Quick Actions */}
                <Col lg={4}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body>
                            <h5 className="fw-bold mb-3">Profile Completion</h5>
                            <div className="mb-2 d-flex justify-content-between">
                                <span className="text-muted small">Professional Details</span>
                                <span className="fw-bold small text-primary">80%</span>
                            </div>
                            <ProgressBar now={80} variant="primary" className="mb-3" style={{ height: '6px' }} />
                            <div className="d-grid gap-2">
                                <Button variant="outline-dark" size="sm" as={Link} to="/candidate/profile">Complete Profile</Button>
                            </div>
                        </Card.Body>
                    </Card>

                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <h5 className="fw-bold mb-3">Quick Actions</h5>
                            <div className="d-grid gap-2">
                                <Button variant="primary" as={Link} to="/candidate/interviews" className="d-flex align-items-center justify-content-center gap-2">
                                    <FileText size={18} /> Mock Interview
                                </Button>
                                <Button variant="light" as={Link} to="/candidate/profile" className="d-flex align-items-center justify-content-center gap-2 border">
                                    <User size={18} /> Update Resume
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CandidateDashboard;
