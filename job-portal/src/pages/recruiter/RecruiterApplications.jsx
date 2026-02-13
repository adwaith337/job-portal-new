import React, { useState, useEffect } from 'react';
import { Container, Card, Badge, Table, Button, Spinner, Modal, Form } from 'react-bootstrap';
import { Eye, CheckCircle, XCircle, Calendar, MessageSquare } from 'lucide-react';
import api from '../../api/axios';

const RecruiterApplications = () => {
    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState('');
    const [applications, setApplications] = useState([]);
    const [loadingInfo, setLoadingInfo] = useState({ fetch: true, action: false });
    
    // Modal states
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [interviewData, setInterviewData] = useState({ scheduledTime: '', meetingLink: '', type: 1 }); // 1 = Real

    useEffect(() => {
        fetchMyJobs();
    }, []);

    const fetchMyJobs = async () => {
        try {
            const response = await api.get('/jobs/my-jobs');
            setJobs(response.data);
            if (response.data.length > 0) {
                // select first job automatically
                const firstId = response.data[0].id;
                setSelectedJobId(firstId);
                fetchApplications(firstId);
            } else {
                setLoadingInfo(prev => ({...prev, fetch: false}));
            }
        } catch (error) {
            console.error(error);
            setLoadingInfo(prev => ({...prev, fetch: false}));
        }
    };

    const fetchApplications = async (jobId) => {
        setLoadingInfo(prev => ({...prev, fetch: true}));
        setSelectedJobId(jobId);
        try {
            const response = await api.get(`/applications/job/${jobId}`);
            setApplications(response.data);
        } catch (error) {
            console.error(error);
            setApplications([]);
        } finally {
            setLoadingInfo(prev => ({...prev, fetch: false}));
        }
    };

    const handleStatusUpdate = async (appId, newStatus) => {
        // Status: 0=Applied, 1=Shortlisted, 2=InterviewScheduled, 3=Rejected, 4=Accepted
        try {
            await api.put(`/applications/${appId}/status`, { status: newStatus });
            // Refresh list
            fetchApplications(selectedJobId);
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status");
        }
    };

    const openScheduleModal = (app) => {
        setSelectedApp(app);
        setInterviewData({ scheduledTime: '', meetingLink: '', type: 1 });
        setShowScheduleModal(true);
    };

    const handleScheduleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/interviews', {
                applicationId: selectedApp.id,
                scheduledTime: interviewData.scheduledTime,
                meetingLink: interviewData.meetingLink,
                type: Number(interviewData.type)
            });
            setShowScheduleModal(false);
            fetchApplications(selectedJobId); // Status should update to InterviewScheduled automatically? Or we might need to manually trigger refresh
            alert("Interview scheduled successfully!");
        } catch (error) {
            console.error(error);
            alert("Failed to schedule interview: " + (error.response?.data?.message || error.message));
        }
    };

    const getStatusBadge = (status) => {
        const statuses = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Rejected', 'Accepted'];
        const variants = ['secondary', 'info', 'warning', 'danger', 'success'];
        return <Badge bg={variants[status] || 'secondary'}>{statuses[status] || 'Unknown'}</Badge>;
    };

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">Application Management</h2>
            
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <Form.Group>
                        <Form.Label className="fw-bold">Select Job to View Applications</Form.Label>
                        <Form.Select 
                            value={selectedJobId} 
                            onChange={(e) => fetchApplications(e.target.value)}
                        >
                            {jobs.map(job => (
                                <option key={job.id} value={job.id}>{job.title} (ID: {job.id})</option>
                            ))}
                            {jobs.length === 0 && <option>No Jobs Posted</option>}
                        </Form.Select>
                    </Form.Group>
                </Card.Body>
            </Card>

            {loadingInfo.fetch ? (
                <div className="text-center py-5"><Spinner animation="border" /></div>
            ) : (
                <Card className="border-0 shadow-sm">
                    <Card.Body>
                        <div className="table-responsive">
                            <Table hover className="align-middle">
                                <thead>
                                    <tr>
                                        <th>Candidate</th>
                                        <th>Date Applied</th>
                                        <th>Status</th>
                                        <th>Cover Letter</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applications.length === 0 ? (
                                        <tr><td colSpan="5" className="text-center text-muted py-4">No applications found for this job.</td></tr>
                                    ) : applications.map(app => (
                                        <tr key={app.id}>
                                            <td>
                                                <div className="fw-bold">{app.candidateName || 'Candidate #' + app.candidateId}</div>
                                                <div className="small text-muted">ID: {app.id}</div>
                                            </td>
                                            <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                            <td>{getStatusBadge(app.status)}</td>
                                            <td>
                                                <div className="text-truncate" style={{maxWidth: '200px'}} title={app.coverLetter}>
                                                    {app.coverLetter}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    {app.status === 0 && ( /* Applied */
                                                        <>
                                                            <Button size="sm" variant="outline-success" onClick={() => handleStatusUpdate(app.id, 1)} title="Shortlist">
                                                                <CheckCircle size={16} /> Shortlist
                                                            </Button>
                                                            <Button size="sm" variant="outline-danger" onClick={() => handleStatusUpdate(app.id, 3)} title="Reject">
                                                                <XCircle size={16} /> Reject
                                                            </Button>
                                                        </>
                                                    )}
                                                    {app.status === 1 && ( /* Shortlisted */
                                                        <Button size="sm" variant="primary" onClick={() => openScheduleModal(app)}>
                                                            <Calendar size={16} className="me-1" /> Schedule Interview
                                                        </Button>
                                                    )}
                                                    {app.status === 2 && ( /* Interview Scheduled */
                                                        <>
                                                            <Button size="sm" variant="success" className="me-2" onClick={() => handleStatusUpdate(app.id, 4)} title="Accept / Offer">
                                                                <CheckCircle size={16} /> Accept
                                                            </Button>
                                                            <Button size="sm" variant="outline-danger" onClick={() => handleStatusUpdate(app.id, 3)} title="Reject">
                                                                <XCircle size={16} /> Reject
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    </Card.Body>
                </Card>
            )}

            {/* Schedule Interview Modal */}
            <Modal show={showScheduleModal} onHide={() => setShowScheduleModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Schedule Interview</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleScheduleSubmit}>
                    <Modal.Body>
                        <p>Candidate: <strong>{selectedApp?.candidateName}</strong></p>
                        <Form.Group className="mb-3">
                            <Form.Label>Date & Time</Form.Label>
                            <Form.Control 
                                type="datetime-local" 
                                required
                                value={interviewData.scheduledTime}
                                onChange={(e) => setInterviewData({...interviewData, scheduledTime: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Meeting Link</Form.Label>
                            <Form.Control 
                                type="url" 
                                placeholder="https://zoom.us/..."
                                required
                                value={interviewData.meetingLink}
                                onChange={(e) => setInterviewData({...interviewData, meetingLink: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Type</Form.Label>
                            <Form.Select 
                                value={interviewData.type}
                                onChange={(e) => setInterviewData({...interviewData, type: e.target.value})}
                            >
                                <option value="1">Real Interview</option>
                                <option value="0">Mock (Test)</option>
                            </Form.Select>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit">Schedule</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default RecruiterApplications;
