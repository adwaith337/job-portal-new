import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { Briefcase, FileText, UserCheck, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const RecruiterDashboard = () => {
    const [stats, setStats] = useState({
        activeJobs: 0,
        totalApplications: 0,
        scheduledInterviews: 0
    });
    const [recentJobs, setRecentJobs] = useState([]);
    const [companyProfile, setCompanyProfile] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Fetch everything in parallel
            // Handle profile fetch separately to avoid Promise.all failing if profile is 404
            let profileData = null;
            try {
                const profileRes = await api.get('/companies/profile');
                profileData = profileRes.data;
            } catch (err) {
                // Ignore 404 if profile doesn't exist yet
                if (err.response?.status !== 404) {
                    console.error("Failed to fetch company profile", err);
                }
            }
            setCompanyProfile(profileData);
            
            // Only fetch jobs and interviews if profile exists (otherwise these might fail or be empty)
            if (profileData) {
                const [jobsRes, interviewsRes] = await Promise.all([
                    api.get('/jobs/my-jobs'),
                    api.get('/interviews/my-interviews')
                ]);
                
                const jobs = jobsRes.data;
                const interviews = interviewsRes.data;

                setStats({
                    activeJobs: jobs.filter(j => j.isActive !== false).length,
                    totalApplications: 'N/A', 
                    scheduledInterviews: interviews.filter(i => i.status === 0).length
                });

                setRecentJobs(jobs.slice(0, 5));
            } else {
                 setStats({
                    activeJobs: 0,
                    totalApplications: 0,
                    scheduledInterviews: 0
                });
            }

        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteJob = async (id) => {
        if (window.confirm('Are you sure you want to delete this job? This cannot be undone.')) {
            try {
                await api.delete(`/jobs/${id}`);
                fetchDashboardData(); // Refresh list
            } catch (error) {
                console.error("Failed to delete job", error);
                alert("Failed to delete job.");
            }
        }
    };

    const StatCard = ({ title, count, icon, color, link }) => (
        <Card className="border-0 shadow-sm h-100">
            <Card.Body className="d-flex align-items-center justify-content-between p-4">
                <div>
                    <h6 className="text-muted mb-1">{title}</h6>
                    <h2 className="fw-bold mb-0">{count}</h2>
                    {link && <Link to={link} className="small text-decoration-none mt-2 d-block">Manage &rarr;</Link>}
                </div>
                <div className={`bg-${color}-subtle p-3 rounded-circle text-${color}`}>
                    {icon}
                </div>
            </Card.Body>
        </Card>
    );

    return (
        <Container fluid className="py-4">
            {!companyProfile && (
                <Alert variant="info" className="border-info mb-4 shadow-sm">
                    <div className="d-flex align-items-center">
                        <div className="me-3 fs-3">?</div>
                        <div>
                            <h5 className="alert-heading fw-bold mb-1">Welcome! Complete Your Profile</h5>
                            <p className="mb-0">
                                You need to create a <strong>Company Profile</strong> before you can post jobs. 
                                <Link to="/recruiter/company" className="fw-bold ms-2">Create Profile &rarr;</Link>
                            </p>
                        </div>
                    </div>
                </Alert>
            )}

            {companyProfile && !companyProfile.isApproved && (
                <Alert variant="warning" className="border-warning mb-4 shadow-sm">
                    <div className="d-flex align-items-center">
                        <div className="me-3 fs-3">?</div>
                        <div>
                            <h5 className="alert-heading fw-bold mb-1">Company Profile Pending Approval</h5>
                            <p className="mb-0">
                                Your company profile (<strong>{companyProfile.companyName}</strong>) is currently being reviewed by an administrator. 
                                You will be able to post jobs once your profile is approved.
                            </p>
                        </div>
                    </div>
                </Alert>
            )}

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-dark">Recruiter Dashboard</h2>
                {companyProfile && companyProfile.isApproved ? (
                    <Button as={Link} to="/recruiter/jobs/new" variant="primary">
                        <PlusCircle size={18} className="me-2" /> Post New Job
                    </Button>
                ) : (
                    <Button variant="secondary" disabled title="Approval Required">
                        <PlusCircle size={18} className="me-2" /> Post New Job (Locked)
                    </Button>
                )}
            </div>

            <Row className="g-4 mb-4">
                <Col md={4}>
                    <StatCard 
                        title="Active Jobs" 
                        count={stats.activeJobs} 
                        icon={<Briefcase size={24} />} 
                        color="primary" 
                        link={companyProfile?.isApproved ? "/recruiter/jobs/new" : null}
                    />
                </Col>
                {/* <Col md={4}>
                    <StatCard 
                        title="Total Applications" 
                        count={stats.totalApplications} 
                        icon={<FileText size={24} />} 
                        color="info" 
                        link="/recruiter/applications"
                    />
                </Col> */}
                <Col md={4}>
                    <StatCard 
                        title="Scheduled Interviews" 
                        count={stats.scheduledInterviews} 
                        icon={<UserCheck size={24} />} 
                        color="success" 
                        link="/recruiter/interviews"
                    />
                </Col>
            </Row>

            <h4 className="fw-bold mb-3">Recent Active Jobs</h4>
            <Card className="border-0 shadow-sm">
                <Card.Body>
                    {recentJobs.length === 0 ? (
                        <p className="text-muted text-center py-4">No jobs posted yet.</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Location</th>
                                        <th>Posted Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentJobs.map(job => (
                                        <tr key={job.id}><td className="fw-bold">{job.title}</td><td>{job.location}</td><td>{new Date().toLocaleDateString()}</td><td><Badge bg={job.isActive !== false ? 'success' : 'secondary'}>{job.isActive !== false ? 'Active' : 'Closed'}</Badge></td><td><Button as={Link} to={`/recruiter/jobs/${job.id}`} variant="outline-primary" size="sm" className="me-2">Edit</Button><Button as={Link} to={`/recruiter/applications`} variant="outline-info" size="sm" className="me-2">Applicants</Button><Button variant="outline-danger" size="sm" onClick={() => handleDeleteJob(job.id)}>Delete</Button></td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default RecruiterDashboard;
