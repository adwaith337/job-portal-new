import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Badge, Button, Modal, Form } from 'react-bootstrap';
import { ExternalLink, Edit } from 'lucide-react';
import api from '../../api/axios';

const RecruiterInterviews = () => {
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Edit/Feedback Modal
    const [showModal, setShowModal] = useState(false);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const [formData, setFormData] = useState({
        scheduledTime: '',
        meetingLink: '',
        feedback: '',
        status: 0
    });
    const [appStatusAction, setAppStatusAction] = useState(null); // null, 3 (Reject), 4 (Accept)

    useEffect(() => {
        fetchInterviews();
    }, []);

    const fetchInterviews = async () => {
        try {
            const response = await api.get('/interviews/my-interviews');
            setInterviews(response.data);
        } catch (error) {
            console.error("Failed to fetch interviews", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (interview) => {
        setSelectedInterview(interview);
        setFormData({
            scheduledTime: interview.scheduledTime,
            meetingLink: interview.meetingLink,
            feedback: interview.feedback || '',
            status: interview.status
        });
        setAppStatusAction(null);
        setShowModal(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // 1. Update Interview
            await api.put(`/interviews/${selectedInterview.id}`, {
                ...formData,
                status: Number(formData.status)
            });

            // 2. Update Application Status if selected (only if interview is completed)
            if (Number(formData.status) === 1 && appStatusAction) {
                 await api.put(`/applications/${selectedInterview.applicationId}/status`, {
                    status: Number(appStatusAction)
                });
            }

            setShowModal(false);
            fetchInterviews();
            if (appStatusAction) alert("Interview and Application status updated successfully!");
        } catch (error) {
            console.error("Update failed", error);
            alert("Failed to update interview");
        }
    };

    const getStatusBadge = (status) => {
        // 0 = Scheduled, 1 = Completed, 2 = Cancelled, 3 = NoShow
        const map = {
            0: { label: 'Scheduled', bg: 'primary' },
            1: { label: 'Completed', bg: 'success' },
            2: { label: 'Cancelled', bg: 'danger' },
            3: { label: 'No Show', bg: 'warning' }
        };
        const s = map[status] || { label: 'Unknown', bg: 'secondary' };
        return <Badge bg={s.bg}>{s.label}</Badge>;
    };

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">Scheduled Interviews</h2>
            
            <Card className="border-0 shadow-sm">
                <Card.Body>
                    <Table hover responsive className="align-middle">
                        <thead>
                            <tr>
                                <th>Candidate</th>
                                <th>Job</th>
                                <th>Date & Time</th>
                                <th>Status</th>
                                <th>Link</th>
                                <th>Feedback</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {interviews.length === 0 && (
                                <tr><td colSpan="7" className="text-center text-muted py-4">No interviews found.</td></tr>
                            )}
                            {interviews.map(interview => (
                                <tr key={interview.id}>
                                    <td>{interview.candidate?.fullName || interview.candidateName}</td>
                                    <td>{interview.jobTitle}</td>
                                    <td>{new Date(interview.scheduledTime).toLocaleString()}</td>
                                    <td>{getStatusBadge(interview.status)}</td>
                                    <td>
                                        <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="d-flex align-items-center gap-1">
                                            Link <ExternalLink size={14} />
                                        </a>
                                    </td>
                                    <td>
                                        <div className="text-truncate" style={{maxWidth: '150px'}} title={interview.feedback}>
                                            {interview.feedback || '-'}
                                        </div>
                                    </td>
                                    <td>
                                        <Button size="sm" variant="outline-primary" onClick={() => handleEdit(interview)}>
                                            <Edit size={16} /> Manage
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>

            {/* Edit/Feedback Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Update Interview</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleUpdate}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Scheduled Time</Form.Label>
                            <Form.Control 
                                type="datetime-local" 
                                value={formData.scheduledTime}
                                onChange={(e) => setFormData({...formData, scheduledTime: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Meeting Link</Form.Label>
                            <Form.Control 
                                type="url" 
                                value={formData.meetingLink}
                                onChange={(e) => setFormData({...formData, meetingLink: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Status</Form.Label>
                            <Form.Select 
                                value={formData.status}
                                onChange={(e) => setFormData({...formData, status: e.target.value})}
                            >
                                <option value="0">Scheduled</option>
                                <option value="1">Completed</option>
                                <option value="2">Cancelled</option>
                                <option value="3">No Show</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Feedback / Notes</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={3}
                                value={formData.feedback}
                                onChange={(e) => setFormData({...formData, feedback: e.target.value})}
                            />
                        </Form.Group>

                        {/* Application Status Action - Only show when marking as Completed */}
                        {Number(formData.status) === 1 && (
                            <div className="border-top pt-3 mt-3">
                                <Form.Label className="fw-bold text-primary">Next Step: Update Application Status?</Form.Label>
                                <div className="d-flex gap-3">
                                    <Form.Check 
                                        type="radio"
                                        label="Keep as Interview Scheduled"
                                        name="appStatus"
                                        id="appStatusNone"
                                        checked={appStatusAction === null}
                                        onChange={() => setAppStatusAction(null)}
                                    />
                                    <Form.Check 
                                        type="radio"
                                        label="Shortlist / Accept (Offer)"
                                        name="appStatus"
                                        id="appStatusAccept"
                                        className="text-success fw-bold"
                                        checked={appStatusAction === 4}
                                        onChange={() => setAppStatusAction(4)}
                                    />
                                    <Form.Check 
                                        type="radio"
                                        label="Reject Candidate"
                                        name="appStatus"
                                        id="appStatusReject"
                                        className="text-danger fw-bold"
                                        checked={appStatusAction === 3}
                                        onChange={() => setAppStatusAction(3)}
                                    />
                                </div>
                                <Form.Text className="text-muted">
                                    Optionally update the candidate's application status immediately.
                                </Form.Text>
                            </div>
                        )}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
                        <Button variant="primary" type="submit">Save Changes</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default RecruiterInterviews;
