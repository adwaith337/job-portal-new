import React, { useState, useEffect } from 'react';
import { Container, Card, Badge, Button, Row, Col, Spinner, ListGroup } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Building, MapPin, Clock, Briefcase, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/common/StatusBadge';

const ApplicationStatus = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [application, setApplication] = useState(null);
    const [interview, setInterview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch Application Details
                const appResponse = await api.get(`/applications/${id}`);
                setApplication(appResponse.data);

                // 2. Fetch Interviews (to find if one exists for this application)
                // Since there isn't a direct "get interview by application ID" endpoint for candidates commonly, we fetch all and filter.
                // Alternatively, if the backend supports it, we could fetch directly. 
                // Based on previous context, we have /interviews/my-interviews
                const interviewResponse = await api.get('/interviews/my-interviews');
                
                // Find interview for this application
                const foundInterview = interviewResponse.data.find(i => i.applicationId === parseInt(id));
                setInterview(foundInterview);

            } catch (err) {
                console.error("Error fetching data:", err);
                setError("Failed to load application details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchData();
        }
    }, [id]);

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" />
            </Container>
        );
    }

    if (error || !application) {
        return (
            <Container className="py-5">
                <div className="text-center">
                    <AlertCircle size={48} className="text-danger mb-3" />
                    <h3>Application Not Found</h3>
                    <p className="text-muted">{error || "The application you are looking for does not exist."}</p>
                    <Button variant="secondary" onClick={() => navigate('/candidate/applications')}>
                        Back to Applications
                    </Button>
                </div>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <Button variant="link" className="text-decoration-none ps-0 mb-3" onClick={() => navigate('/candidate/applications')}>
                &larr; Back to My Applications
            </Button>

            <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                    <h2 className="fw-bold mb-1">{application.jobTitle}</h2>
                    <div className="d-flex align-items-center text-muted gap-3">
                        <span className="d-flex align-items-center gap-1">
                            <Building size={16} /> {application.companyName}
                        </span>
                        <span className="d-flex align-items-center gap-1">
                            <Clock size={16} /> Applied on {new Date(application.appliedDate).toLocaleDateString()}
                        </span>
                    </div>
                </div>
                <div className="text-end">
                    <h5 className="mb-2">Current Status</h5>
                    <StatusBadge status={application.status} />
                </div>
            </div>

            <Row className="g-4">
                <Col md={8}>
                    {/* Interview Scheduling Card - Only show if interview exists */}
                    {interview ? (
                        <Card className="border-0 shadow-sm mb-4 border-start border-4 border-primary">
                            <Card.Body>
                                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                    <Calendar className="text-primary" size={20} />
                                    Interview Scheduled
                                </h5>
                                <div className="bg-light p-3 rounded mb-3">
                                    <Row>
                                        <Col sm={6} className="mb-2">
                                            <small className="text-muted d-block">Date & Time</small>
                                            <span className="fw-medium">
                                                {new Date(interview.scheduledTime).toLocaleString()}
                                            </span>
                                        </Col>
                                        <Col sm={6} className="mb-2">
                                            <small className="text-muted d-block">Interview Type</small>
                                            <Badge bg="info">{['Technical', 'HR', 'Behavioral'][interview.type] || 'General'}</Badge>
                                        </Col>
                                        <Col sm={12} className="mt-2">
                                            <small className="text-muted d-block">Meeting Link</small>
                                            {interview.meetingLink ? (
                                                <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-break">
                                                    {interview.meetingLink}
                                                </a>
                                            ) : (
                                                <span className="text-muted fst-italic">Link will be provided soon</span>
                                            )}
                                        </Col>
                                    </Row>
                                </div>
                                {interview.feedback && (
                                    <div className="mt-3">
                                        <h6 className="fw-bold text-muted">Interview Feedback</h6>
                                        <p className="mb-0 small">{interview.feedback}</p>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    ) : application.status === 2 ? ( // Assuming 2 is Shortlisted
                        <Card className="border-0 shadow-sm mb-4 bg-info-subtle">
                            <Card.Body className="d-flex align-items-center gap-3">
                                <AlertCircle className="text-info-emphasis" size={24} />
                                <div>
                                    <h6 className="fw-bold mb-1 text-info-emphasis">Shortlisted!</h6>
                                    <p className="mb-0 small text-info-emphasis">
                                        Congratulations! You have been shortlisted. The recruiter will schedule an interview soon.
                                    </p>
                                </div>
                            </Card.Body>
                        </Card>
                    ) : null}

                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Job Details</h5>
                        </Card.Header>
                        <Card.Body>
                             <p className="text-muted mb-4">
                                You applied for this position on {new Date(application.appliedDate).toLocaleDateString()}.
                                You can review the full job description using the link below.
                            </p>
                            <Button variant="outline-primary" as={Link} to={`/candidate/jobs/${application.jobId}`}>
                                View Original Job Posting
                            </Button>
                        </Card.Body>
                    </Card>

                    {application.coverLetter && (
                        <Card className="border-0 shadow-sm">
                            <Card.Header className="bg-white py-3">
                                <h5 className="mb-0 fw-bold">Your Cover Letter</h5>
                            </Card.Header>
                            <Card.Body>
                                <p className="text-muted" style={{whiteSpace: 'pre-wrap'}}>
                                    {application.coverLetter}
                                </p>
                            </Card.Body>
                        </Card>
                    )}
                </Col>

                <Col md={4}>
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Application Timeline</h5>
                        </Card.Header>
                        <Card.Body>
                             <div className="timeline">
                                <div className={`timeline-item ${application.status >= 0 ? 'active' : ''}`}>
                                    <div className="timeline-marker bg-primary"></div>
                                    <div className="timeline-content">
                                        <h6 className="fw-bold mb-0">Applied</h6>
                                        <small className="text-muted">{new Date(application.appliedDate).toLocaleString()}</small>
                                    </div>
                                </div>
                                {/* Logic for status progression visualization could go here */}
                                <div className={`timeline-item ${application.status >= 1 && application.status !== 3 ? 'active' : ''}`}>
                                    <div className={`timeline-marker ${application.status >= 1 && application.status !== 3 ? 'bg-primary' : 'bg-secondary'}`}></div>
                                    <div className="timeline-content">
                                        <h6 className={`fw-bold mb-0 ${application.status >= 1 && application.status !== 3 ? 'text-dark' : 'text-muted'}`}>Shortlisted</h6>
                                        {application.status === 1 && application.updatedDate && (
                                            <small className="text-muted">{new Date(application.updatedDate).toLocaleString()}</small>
                                        )}
                                    </div>
                                </div>
                                <div className={`timeline-item ${application.status >= 2 && application.status !== 3 ? 'active' : ''}`}>
                                    <div className={`timeline-marker ${application.status >= 2 && application.status !== 3 ? 'bg-primary' : 'bg-secondary'}`}></div>
                                    <div className="timeline-content">
                                        <h6 className={`fw-bold mb-0 ${application.status >= 2 && application.status !== 3 ? 'text-dark' : 'text-muted'}`}>Interview</h6>
                                        {interview && application.status >= 2 && (
                                            <small className="text-muted">{new Date(interview.scheduledTime).toLocaleString()}</small>
                                        )}
                                    </div>
                                </div>
                                <div className={`timeline-item ${application.status === 4 ? 'active' : ''}`}>
                                    <div className={`timeline-marker ${application.status === 4 ? 'bg-success' : 'bg-secondary'}`}></div>
                                    <div className="timeline-content">
                                        <h6 className={`fw-bold mb-0 ${application.status === 4 ? 'text-success' : 'text-muted'}`}>Accepted</h6>
                                        {application.status === 4 && application.updatedDate && (
                                            <small className="text-muted">{new Date(application.updatedDate).toLocaleString()}</small>
                                        )}
                                    </div>
                                </div>
                             </div>
                             
                             <style jsx>{`
                                .timeline {
                                    position: relative;
                                    padding-left: 1rem;
                                }
                                .timeline-item {
                                    position: relative;
                                    padding-bottom: 2rem;
                                    padding-left: 1.5rem;
                                    border-left: 2px solid #e9ecef;
                                }
                                .timeline-item:last-child {
                                    border-left: transparent;
                                }
                                .timeline-marker {
                                    position: absolute;
                                    left: -0.4rem;
                                    top: 0;
                                    width: 0.8rem;
                                    height: 0.8rem;
                                    border-radius: 50%;
                                }
                             `}</style>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default ApplicationStatus;