import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Briefcase } from 'lucide-react';

const CustomNavbar = () => {
    const { isAuthenticated, logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getDashboardLink = () => {
        if (!user) return '/';
        if (user.role === 'Admin') return '/admin/dashboard';
        if (user.role === 'Recruiter') return '/recruiter/dashboard';
        return '/candidate/dashboard';
    };

    return (
        <Navbar bg="white" expand="lg" className="shadow-sm sticky-top">
            <Container>
                <Navbar.Brand as={Link} to="/" className="d-flex align-items-center fw-bold text-primary">
                    <Briefcase className="me-2" size={24} />
                    JobPortal
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center">
                        <Nav.Link as={Link} to="/jobs" className="me-3">Browse Jobs</Nav.Link>
                        
                        {isAuthenticated ? (
                            <>
                                <Nav.Link as={Link} to={getDashboardLink()} className="me-3">Dashboard</Nav.Link>
                                <Button variant="outline-danger" size="sm" onClick={handleLogout}>Logout</Button>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={Link} to="/login" className="me-2">Login</Nav.Link>
                                <Button as={Link} to="/register" variant="primary" size="sm">Register</Button>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default CustomNavbar;
