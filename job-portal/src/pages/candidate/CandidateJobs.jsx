import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, InputGroup, Button, Spinner, Alert, Card } from 'react-bootstrap';
import { Search, MapPin, Filter } from 'lucide-react';
import JobCard from '../../components/common/JobCard';
import api from '../../api/axios';

const CandidateJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [location, setLocation] = useState('');

    useEffect(() => {
        fetchEligibleJobs();
    }, []);

    const fetchEligibleJobs = async () => {
        setLoading(true);
        try {
            // 1. Try to get eligible jobs first
            const response = await api.get('/jobs/eligible');
            
            // 2. If we found eligible jobs, show them. 
            //    If NOT (empty list), fall back to showing ALL jobs so the page isn't empty.
            if (Array.isArray(response.data) && response.data.length > 0) {
                 setJobs(response.data);
            } else {
                 // Fallback to all jobs
                 const allJobsResponse = await api.get('/jobs');
                 setJobs(allJobsResponse.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch eligible jobs", error);
            // Fallback to all jobs if eligible fails (e.g., 403 or 500)
            try {
                const schemaResponse = await api.get('/jobs');
                if (Array.isArray(schemaResponse.data)) {
                    setJobs(schemaResponse.data);
                }
            } catch (innerError) {
                 console.error("Failed to fetch all jobs", innerError);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('title', searchTerm); // Assuming API supports filtering by title param roughly or we handle client side
            if (location) params.append('location', location);
            
            const response = await api.get(`/jobs/search?${params.toString()}`);
            setJobs(response.data);
        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container fluid className="py-4">
             <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0">Find Jobs</h2>
                <Button variant="outline-primary" onClick={fetchEligibleJobs}>
                    Show Eligible for Me
                </Button>
            </div>

            <Card className="border-0 shadow-sm mb-4 p-3">
                <Form onSubmit={handleSearch}>
                    <Row className="g-3">
                        <Col md={5}>
                             <InputGroup>
                                <InputGroup.Text className="bg-white border-end-0">
                                    <Search size={18} className="text-muted" />
                                </InputGroup.Text>
                                <Form.Control 
                                    placeholder="Job title, keywords..." 
                                    className="border-start-0 ps-0"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                             </InputGroup>
                        </Col>
                        <Col md={5}>
                            <InputGroup>
                                <InputGroup.Text className="bg-white border-end-0">
                                    <MapPin size={18} className="text-muted" />
                                </InputGroup.Text>
                                <Form.Control 
                                    placeholder="Location" 
                                    className="border-start-0 ps-0"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                />
                             </InputGroup>
                        </Col>
                        <Col md={2}>
                            <Button variant="primary" type="submit" className="w-100">Search</Button>
                        </Col>
                    </Row>
                </Form>
            </Card>

            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                </div>
            ) : (
                <Row className="g-4">
                    {jobs.length > 0 ? (
                        jobs.map(job => (
                            <Col md={6} lg={4} key={job.id}>
                                <JobCard job={job} showApply={true} />
                            </Col>
                        ))
                    ) : (
                        <Col className="text-center py-5">
                            <div className="text-muted">
                                <h5>No jobs found matching your criteria.</h5>
                                <p>Try adjusting your search filters or update your profile to see eligible jobs.</p>
                            </div>
                        </Col>
                    )}
                </Row>
            )}
        </Container>
    );
};

export default CandidateJobs;
