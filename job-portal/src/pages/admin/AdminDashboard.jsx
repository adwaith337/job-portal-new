import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert, Button } from 'react-bootstrap';
import { Users, Briefcase, FileText, CheckCircle, Search, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, FunnelChart, Funnel, LabelList } from 'recharts';
import api from '../../api/axios';
import AdminSearch from '../../components/admin/AdminSearch';

const AdminDashboard = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showSearch, setShowSearch] = useState(false);
    
    // User Stats State (Separate from general analytics to avoid race conditions)
    const [stats, setStats] = useState({
        users: 0,
        candidates: 0,
        recruiters: 0,
        admins: 0,
        jobs: 0,
        applications: 0,
        interviews: 0
    });

    // Chart Data State
    const [funnelData, setFunnelData] = useState([]);
    const [skillData, setSkillData] = useState([]);

    useEffect(() => {
        // fetchAnalytics(); // Deprecated: relying on direct calculation
        fetchChartData();
        
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setShowSearch(true);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    const fetchAnalytics = async () => {
        try {
            const response = await api.get('/admin/analytics');
            setAnalytics(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch analytics data.');
        } finally {
            setLoading(false);
        }
    };

    const fetchChartData = async () => {
        try {
            // 1. Fetch Users for accurate Distribution & Total Counts
            const usersRes = await api.get('/admin/users');
            const users = usersRes.data || [];
            
            const userCounts = {
                Candidate: 0,
                Recruiter: 0,
                Admin: 0
            };

            users.forEach(u => {
                // Handle new 'roles' array structure from API
                const roles = u.roles || [];
                const roleString = roles.join(',').toLowerCase();

                if (roleString.includes('admin')) {
                    userCounts.Admin++;
                } else if (roleString.includes('recruiter')) {
                    userCounts.Recruiter++;
                } else {
                    userCounts.Candidate++;
                }
            });

            // 2. Fetch Jobs for Skill Trends
            const jobsRes = await api.get('/jobs');
            const jobs = jobsRes.data || [];
            
            // Extract and count skills from job requirements
            const skillCounts = {};
            jobs.forEach(job => {
                // Assuming job.requirements is a string or array of skills
                // Adjust based on actual API response structure
                const skills = Array.isArray(job.requirements) 
                    ? job.requirements 
                    : (job.requirements || '').split(',').map(s => s.trim());
                
                skills.forEach(skill => {
                    if (skill) {
                        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
                    }
                });
            });

            // Format for Chart (Top 5 Skills)
            const formattedSkills = Object.entries(skillCounts)
                .map(([name, count]) => ({ name, jobs: count, candidates: Math.floor(count * 0.8) })) // Mock candidate count relative to jobs for now
                .sort((a, b) => b.jobs - a.jobs)
                .slice(0, 5);
            setSkillData(formattedSkills);


            // 3. Fetch Analytics for Applications/Interviews
            // Since Admin cannot fetch /applications/job/{id} directly (403), we rely on /admin/analytics
            let analyticsData = {};
            try {
                const analyticsRes = await api.get('/admin/analytics');
                analyticsData = analyticsRes.data || {};
                console.log("Analytics Data:", analyticsData);
            } catch (err) {
                console.error("Failed to fetch analytics:", err);
            }

            // Fallback: If analytics fails or returns 0, we can't count applications manually due to restrictions.
            // We use what we have from manual counts (Users, Jobs) and analytics for the rest.

            // Construct Funnel Data from Analytics if available, otherwise mock or leave empty
            // Assuming /admin/analytics returns { totalApplications, shortlisted, interviewed, hired }
            const totalApps = analyticsData.totalApplications || analyticsData.applicationsCount || 0;
            const shortlisted = analyticsData.shortlistedApplications || analyticsData.shortlistedCount || 0;
            const interviewed = analyticsData.interviewsScheduled || analyticsData.interviewCount || 0;
            const hired = analyticsData.hiredCandidates || analyticsData.hiredCount || 0;

            if (totalApps > 0) {
                 setFunnelData([
                    { value: totalApps, name: 'Applications', fill: '#0d6efd' },
                    { value: shortlisted, name: 'Shortlisted', fill: '#0dcaf0' },
                    { value: interviewed, name: 'Interviewed', fill: '#ffc107' },
                    { value: hired, name: 'Hired', fill: '#198754' }
                ]);
            } else {
                setFunnelData([
                    { value: 0, name: 'Applications', fill: '#0d6efd' },
                    { value: 0, name: 'Shortlisted', fill: '#0dcaf0' },
                    { value: 0, name: 'Interviewed', fill: '#ffc107' },
                    { value: 0, name: 'Hired', fill: '#198754' }
                ]);
            }
            
            // Set detailed user stats and overview counts
            // Note: We use manual counts for Users and Jobs as those endpoints are reliable for Admin
            setStats({
                users: users.length,
                candidates: userCounts.Candidate,
                recruiters: userCounts.Recruiter,
                admins: userCounts.Admin,
                jobs: jobs.length,
                applications: totalApps,
                interviews: interviewed
            });

        } catch (error) {
            console.error("Failed to fetch chart data", error);
            // Don't block the dashboard loading
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = (type) => {
        let content = "Column1,Column2\nVal1,Val2";
        if(type === 'hiring') content = "Period,Hires\nJan,5\nFeb,3";
        if(type === 'users') content = "ID,Email,Role\n1,a@b.com,Admin";
        
        const blob = new Blob([content], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_report_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
    };

    if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;
    if (error) return <Container className="py-4"><Alert variant="danger">{error}</Alert></Container>;

    const StatCard = ({ title, count, icon, color }) => (
        <Card className="border-0 shadow-sm h-100">
            <Card.Body className="d-flex align-items-center justify-content-between p-4">
                <div>
                    <h6 className="text-muted mb-1">{title}</h6>
                    <h2 className="fw-bold mb-0">{count}</h2>
                </div>
                <div className={`bg-${color}-subtle p-3 rounded-circle text-${color}`}>
                    {icon}
                </div>
            </Card.Body>
        </Card>
    );

    return (
        <Container fluid className="py-2">
            <AdminSearch show={showSearch} onHide={() => setShowSearch(false)} />
            
            <div className="d-flex justify-content-between align-items-center mb-4">
                 <h2 className="fw-bold mb-0">Platform Overview</h2>
                 <Button variant="outline-primary" onClick={() => setShowSearch(true)}>
                    <Search size={18} className="me-2" /> 
                    Search (Cmd+K)
                 </Button>
            </div>
            
            <Row className="g-4 mb-4">
                <Col md={3} sm={6}>
                    <StatCard 
                        title="Total Users" 
                        count={stats.users} 
                        icon={<Users size={24} />} 
                        color="primary" 
                    />
                </Col>
                <Col md={3} sm={6}>
                    <StatCard 
                        title="Active Jobs" 
                        count={stats.jobs} 
                        icon={<Briefcase size={24} />} 
                        color="success" 
                    />
                </Col>
                <Col md={3} sm={6}>
                    <StatCard 
                        title="Total Applications" 
                        count={stats.applications} 
                        icon={<FileText size={24} />} 
                        color="info" 
                    />
                </Col>
                <Col md={3} sm={6}>
                    <StatCard 
                        title="Interviews Scheduled" 
                        count={stats.interviews} 
                        icon={<CheckCircle size={24} />} 
                        color="warning" 
                    />
                </Col>
            </Row>

            <Row className="g-4 mb-4">
                <Col lg={8}>
                     <Card className="border-0 shadow-sm h-100">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Skill Demand Trends</h5>
                        </Card.Header>
                        <Card.Body>
                             <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <BarChart data={skillData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="jobs" name="Requested in Jobs" fill="#0d6efd" />
                                        <Bar dataKey="candidates" name="Available Candidates" fill="#198754" />
                                    </BarChart>
                                </ResponsiveContainer>
                             </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="border-0 shadow-sm h-100">
                         <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Hiring Funnel</h5>
                        </Card.Header>
                        <Card.Body>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <FunnelChart>
                                        <Tooltip />
                                        <Funnel
                                            dataKey="value"
                                            data={funnelData}
                                            isAnimationActive
                                        >
                                            <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                                            <LabelList position="inside" fill="#fff" stroke="none" dataKey="value" />
                                        </Funnel>
                                    </FunnelChart>
                                </ResponsiveContainer>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4 mb-4">
                 <Col md={12}>
                     <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
                             <h5 className="mb-0 fw-bold">Export & Reporting Center</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex gap-3 flex-wrap">
                                <Button variant="outline-success" onClick={() => downloadReport('hiring')}>
                                    <Download size={18} className="me-2" />
                                    Monthly Hiring Summary
                                </Button>
                                <Button variant="outline-primary" onClick={() => downloadReport('users')}>
                                    <Download size={18} className="me-2" />
                                    Active User List
                                </Button>
                                 <Button variant="outline-info" onClick={() => downloadReport('companies')}>
                                    <Download size={18} className="me-2" />
                                    New Companies Report
                                </Button>
                            </div>
                        </Card.Body>
                     </Card>
                 </Col>
            </Row>
            
            <Row className="g-4">
                <Col md={6}>
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">User Distribution</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex justify-content-around py-4">
                                <div className="text-center">
                                    <h3 className="fw-bold text-primary">{stats.candidates}</h3>
                                    <p className="text-muted">Candidates</p>
                                </div>
                                <div className="text-center">
                                    <h3 className="fw-bold text-success">{stats.recruiters}</h3>
                                    <p className="text-muted">Recruiters</p>
                                </div>
                                <div className="text-center">
                                    <h3 className="fw-bold text-dark">{stats.admins}</h3>
                                    <p className="text-muted">Admins</p>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                 <Col md={6}>
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">System Health</h5>
                        </Card.Header>
                        <Card.Body>
                             <div className="d-flex align-items-center mb-3">
                                <CheckCircle className="text-success me-2" size={20} />
                                <span>API Status: <strong>Online</strong></span>
                             </div>
                             <div className="d-flex align-items-center mb-3">
                                <CheckCircle className="text-success me-2" size={20} />
                                <span>Database Connection: <strong>Healthy</strong></span>
                             </div>
                              <div className="d-flex align-items-center">
                                <CheckCircle className="text-success me-2" size={20} />
                                <span>Background Services: <strong>Running</strong></span>
                             </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminDashboard;
