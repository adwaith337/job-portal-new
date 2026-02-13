import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Card, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase } from 'lucide-react';
import CustomNavbar from '../../components/layout/Navbar';
import JobCard from '../../components/common/JobCard';
import api from '../../api/axios';

const Home = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
             try {
                 const response = await api.get('/jobs');
                 // Take first 3-6 jobs as featured
                 if (Array.isArray(response.data)) {
                     setJobs(response.data.slice(0, 3));
                 }
             } catch (error) {
                 console.error("Failed to fetch jobs", error);
             } finally {
                 setLoading(false);
             }
        };

        fetchJobs();
    }, []);

    return (
        <div className="bg-light min-vh-100 d-flex flex-column">
            <CustomNavbar />
            
            {/* Hero Section */}
            <section className="bg-primary pt-5 pb-5 text-white position-relative overflow-hidden">
                <div className="position-absolute top-0 start-0 w-100 h-100 bg-gradient opacity-50" style={{ background: 'linear-gradient(45deg, #000 0%, transparent 100%)' }}></div>
                <Container className="position-relative py-5">
                    <Row className="justify-content-center text-center">
                        <Col lg={8}>
                            <h1 className="display-4 fw-bold mb-3">Find Your Dream Job Today</h1>
                            <p className="lead mb-4 opacity-75">Connect with thousands of employers and opportunities.</p>
                            
                            <Card className="p-2 border-0 shadow-lg rounded-3 text-dark">
                                <Card.Body className="p-2">
                                    <Row className="g-2">
                                        <Col md={5}>
                                            <div className="d-flex align-items-center h-100 px-3 bg-light rounded">
                                                <Search size={20} className="text-muted me-2" />
                                                <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Job title or keyword" />
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="d-flex align-items-center h-100 px-3 bg-light rounded">
                                                <MapPin size={20} className="text-muted me-2" />
                                                <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Location" />
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <Button variant="primary" className="w-100 h-100 fw-bold">Search Jobs</Button>
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Featured Jobs Section */}
            <section className="py-5">
                <Container>
                    <div className="d-flex justify-content-between align-items-end mb-4">
                        <div>
                            <h2 className="fw-bold mb-1">Featured Jobs</h2>
                            <p className="text-muted mb-0">Hand-picked opportunities just for you</p>
                        </div>
                        <Button variant="outline-primary" as={Link} to="/jobs">View All Jobs</Button>
                    </div>

                    <Row className="g-4">
                        {loading ? (
                             <div className="text-center py-5">
                                 <Spinner animation="border" variant="primary" />
                             </div>
                        ) : jobs.length > 0 ? (
                            jobs.map(job => (
                                <Col md={4} key={job.id}>
                                    <JobCard job={job} />
                                </Col>
                            ))
                        ) : (
                            <Col className="text-center py-5">
                                <p className="text-muted">No jobs found available at the moment.</p>
                            </Col>
                        )}
                    </Row>
                </Container>
            </section>

            {/* CTA Section */}
            <section className="py-5 bg-white">
                <Container>
                    <Card className="bg-dark text-white border-0 overflow-hidden rounded-4">
                        <Card.Body className="p-5 text-center position-relative">
                            <div className="position-relative z-1">
                                <h2 className="fw-bold mb-3">Ready to start your career?</h2>
                                <p className="lead mb-4 opacity-75">Create your profile now and let companies find you.</p>
                                <Button variant="primary" size="lg" as={Link} to="/register" className="px-5">Get Started</Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Container>
            </section>
            
            {/* Footer */}
            <footer className="bg-white py-4 mt-auto border-top">
                <Container className="text-center text-muted">
                    <small>© 2026 JobPortal. All rights reserved.</small>
                </Container>
            </footer>
        </div>
    );
};

export default Home;
