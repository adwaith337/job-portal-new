import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Badge, Button, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/common/StatusBadge';

const CandidateApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await api.get('/applications/my-applications');
                setApplications(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error("Failed to fetch applications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">My Applications</h2>
            
            <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light">
                            <tr>
                                <th className="ps-4 py-3">Job Title</th>
                                <th className="py-3">Company</th>
                                <th className="py-3">Applied On</th>
                                <th className="py-3">Status</th>
                                <th className="pe-4 py-3 text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center py-5"><Spinner animation="border" size="sm" /> Loading...</td></tr>
                            ) : applications.length === 0 ? (
                                <tr><td colSpan="5" className="text-center py-5">You haven't applied to any jobs yet.</td></tr>
                            ) : applications.map((app) => (
                                <tr key={app.id}>
                                    <td className="ps-4 fw-medium">{app.jobTitle || app.job?.title}</td>
                                    <td className="text-muted">{app.companyName || app.company || app.job?.companyName}</td>
                                    <td className="text-muted">{new Date(app.appliedDate || app.applicationDate).toLocaleDateString()}</td>
                                    <td><StatusBadge status={app.status} /></td>
                                    <td className="pe-4 text-end">
                                        <Button 
                                            as={Link} 
                                            to={`/candidate/applications/${app.id}`} 
                                            variant="outline-primary" 
                                            size="sm"
                                        >
                                            View Details
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default CandidateApplications;
