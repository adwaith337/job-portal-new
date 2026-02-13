import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { Send, FileText, X } from 'lucide-react';

const Announcements = () => {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [target, setTarget] = useState('All');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const newAnnouncement = {
            id: Date.now(),
            title,
            message,
            target,
            date: new Date().toISOString()
        };

        // Saving to localStorage for demo persistence across users
        const existing = JSON.parse(localStorage.getItem('platform_announcements') || '[]');
        localStorage.setItem('platform_announcements', JSON.stringify([newAnnouncement, ...existing]));
        
        setSuccess('Announcement published successfully!');
        setTitle('');
        setMessage('');
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div className="container-fluid py-4">
            <h2 className="fw-bold mb-4">Platform Announcements</h2>
            
            <div className="row">
                <div className="col-md-6">
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Create Announcement</h5>
                        </Card.Header>
                        <Card.Body>
                            {success && <Alert variant="success">{success}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Title</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        placeholder="e.g. System Maintenance"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        required
                                    />
                                </Form.Group>
                                
                                <Form.Group className="mb-3">
                                    <Form.Label>Message</Form.Label>
                                    <Form.Control 
                                        as="textarea" 
                                        rows={3} 
                                        placeholder="Enter the announcement message..."
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        required
                                    />
                                </Form.Group>
                                
                                <Form.Group className="mb-4">
                                    <Form.Label>Target Audience</Form.Label>
                                    <Form.Select 
                                        value={target} 
                                        onChange={(e) => setTarget(e.target.value)}
                                    >
                                        <option value="All">All Users</option>
                                        <option value="Candidate">Candidates Only</option>
                                        <option value="Recruiter">Recruiters Only</option>
                                    </Form.Select>
                                </Form.Group>

                                <Button variant="primary" type="submit">
                                    <Send size={18} className="me-2" /> Publish Now
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </div>
                
                <div className="col-md-6">
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold">Recent Announcements</h5>
                            <Button variant="link" className="text-decoration-none p-0" onClick={() => {
                                localStorage.removeItem('platform_announcements');
                                window.location.reload();
                            }}>Clear All</Button>
                        </Card.Header>
                        <Card.Body>
                            <div className="list-group list-group-flush">
                                {(JSON.parse(localStorage.getItem('platform_announcements') || '[]')).length === 0 ? (
                                    <div className="text-center py-4 text-muted">No active announcements</div>
                                ) : (
                                    JSON.parse(localStorage.getItem('platform_announcements') || '[]').map(ann => (
                                        <div key={ann.id} className="list-group-item px-0 py-3">
                                            <div className="d-flex justify-content-between align-items-start mb-1">
                                                <h6 className="fw-bold mb-0">{ann.title}</h6>
                                                <span className="badge bg-secondary-subtle text-secondary metadata-badge">{ann.target}</span>
                                            </div>
                                            <p className="mb-1 text-muted small">{ann.message}</p>
                                            <small className="text-muted">{new Date(ann.date).toLocaleDateString()}</small>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Announcements;
