import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, DollarSign, Clock, Building, Calendar, ArrowLeft, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const JobDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [coverLetter, setCoverLetter] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchJobDetails();
    }, [id]);

    const fetchJobDetails = async () => {
        try {
            const response = await api.get(`/jobs/${id}`);
            setJob(response.data);
        } catch (error) {
            console.error("Failed to fetch job", error);
            setAlert({ type: 'danger', message: 'Failed to load job details.' });
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/applications', {
                jobId: id,
                coverLetter: coverLetter
            });
            setShowApplyModal(false);
            setAlert({ type: 'success', message: 'Application submitted successfully!' });
        } catch (error) {
            console.error(error);
            setAlert({ type: 'danger', message: error.response?.data?.message || 'Failed to submit application. You might not meet the requirements or have already applied.' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;
    if (!job) return <div className="text-center py-5"><h3>Job not found</h3><Button variant="link" onClick={() => navigate(-1)}>Go Back</Button></div>;

    const salary = job.salary || (job.minSalary && job.maxSalary ? `$${job.minSalary.toLocaleString()} - $${job.maxSalary.toLocaleString()}` : 'Salary not disclosed');
    const jobType = job.type || job.jobType || 'Full-time';
    const company = job.company || job.companyName || 'Unknown Company';
    // Handle both flat logoUrl or nested company object structure
    const logoUrl = job.companyLogoUrl || job.logoUrl || (typeof job.company === 'object' ? job.company.logoUrl : null) || job.companyProfile?.logoUrl;
    
    // Generate fallback avatar URL
    const companyInitials = typeof company === 'string' ? company.substring(0, 2).toUpperCase() : 'CO';
    const fallbackLogo = `https://ui-avatars.com/api/?name=${encodeURIComponent(companyInitials)}&background=random&color=fff&size=200`;


    return (
        <Container fluid className="py-4">
            <Button variant="link" className="text-decoration-none text-muted mb-3 p-0 d-flex align-items-center" onClick={() => navigate(-1)}>
                <ArrowLeft size={18} className="me-1" /> Back to jobs
            </Button>

            {alert && <Alert variant={alert.type} onClose={() => setAlert(null)} dismissible>{alert.message}</Alert>}

            <Row>
                <Col lg={8}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-start mb-4">
                                <div className="d-flex gap-3">
                                <div style={{ width: '64px', height: '64px', flexShrink: 0 }}>
                                    <img 
                                        src={logoUrl || fallbackLogo} 
                                        alt={typeof company === 'string' ? company : 'Company Logo'}
                                        className="rounded"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => { e.target.onerror = null; e.target.src = fallbackLogo; }}
                                    />
                                </div>
                                    <div>
                                        <h2 className="fw-bold mb-1">{job.title}</h2>
                                        <p className="text-muted mb-0 fs-5">{typeof company === 'string' ? company : company.companyName}</p>
                                    </div>
                                </div>
                                {job.isNew && <Badge bg="success" className="rounded-pill px-3 py-2">New</Badge>}
                            </div>

                            <div className="d-flex flex-wrap gap-3 mb-4 text-muted">
                                <span className="d-flex align-items-center"><MapPin size={18} className="me-2 text-primary" /> {job.location || 'Remote'}</span>
                                <span className="d-flex align-items-center"><DollarSign size={18} className="me-2 text-success" /> {salary}</span>
                                <span className="d-flex align-items-center"><Clock size={18} className="me-2 text-warning" /> {jobType}</span>
                                <span className="d-flex align-items-center"><Calendar size={18} className="me-2 text-info" /> Posted {new Date(job.postedAt || Date.now()).toLocaleDateString()}</span>
                            </div>

                            <hr className="my-4" />

                            <h5 className="fw-bold mb-3">Job Description</h5>
                            <div className="mb-4" style={{ whiteSpace: 'pre-line' }}>{job.description}</div>

                            <h5 className="fw-bold mb-3">Requirements</h5>
                            <div className="mb-4" style={{ whiteSpace: 'pre-line' }}>{job.requirements}</div>

                            {job.jobRequirements && job.jobRequirements.length > 0 && (
                                <div className="mb-4">
                                    <h6 className="fw-bold text-dark">Education Requirements:</h6>
                                    <ul className="text-muted">
                                        {job.jobRequirements.map((req, idx) => (
                                            <li key={idx}>
                                                {req.degree} in {req.fieldOfStudy} 
                                                {(req.minCGPA > 0 || req.minYearOfCompletion > 0) && ' ('}
                                                {req.minCGPA > 0 && `Min CGPA: ${req.minCGPA}`}
                                                {req.minCGPA > 0 && req.minYearOfCompletion > 0 && ', '}
                                                {req.minYearOfCompletion > 0 && `After ${req.minYearOfCompletion}`}
                                                {(req.minCGPA > 0 || req.minYearOfCompletion > 0) && ')'}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="border-0 shadow-sm mb-4 sticky-top" style={{ top: '100px', zIndex: 1 }}>
                        <Card.Body className="p-4">
                            <h5 className="fw-bold mb-3">Interested in this job?</h5>
                            <p className="text-muted small mb-4">Read the description carefully and ensure you meet the requirements before applying.</p>
                            
                            <div className="d-grid gap-2">
                                {user?.role === 'Candidate' ? (
                                    <Button variant="primary" size="lg" onClick={() => setShowApplyModal(true)}>
                                        Apply Now
                                    </Button>
                                ) : (
                                    <Alert variant="warning" className="mb-0 text-center small">
                                        Login as Candidate to Apply
                                    </Alert>
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Apply Modal */}
            <Modal show={showApplyModal} onHide={() => setShowApplyModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Apply for {job.title}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleApply}>
                    <Modal.Body>
                        <Form.Group>
                            <Form.Label>Cover Letter</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={5} 
                                placeholder="Introduce yourself and explain why you're a good fit..."
                                value={coverLetter}
                                onChange={(e) => setCoverLetter(e.target.value)}
                                required
                            />
                            <Form.Text className="text-muted">
                                Your profile resume and details will be sent automatically.
                            </Form.Text>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowApplyModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" disabled={submitting}>
                            {submitting ? <Spinner size="sm" animation="border" /> : 'Submit Application'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default JobDetail;
