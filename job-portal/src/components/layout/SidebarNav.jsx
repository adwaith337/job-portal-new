import React from 'react';
import { Nav, Button } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Briefcase, FileText, User, LogOut, Settings, Users, BarChart2, Bell, HelpCircle } from 'lucide-react';

const SidebarNav = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavItems = () => {
        switch (user?.role) {
            case 'Candidate':
                return [
                    { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
                    { to: '/candidate/jobs', icon: <Briefcase size={20} />, label: 'Find Jobs' },
                    { to: '/candidate/applications', icon: <FileText size={20} />, label: 'My Applications' },
                    { to: '/candidate/interviews', icon: <User size={20} />, label: 'Mock Interview' },
                    { to: '/candidate/announcements', icon: <Bell size={20} />, label: 'Announcements' },
                    { to: '/candidate/profile', icon: <Settings size={20} />, label: 'Profile' }
                ];
            case 'Recruiter':
                return [
                    { to: '/recruiter/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
                    { to: '/recruiter/jobs/new', icon: <Briefcase size={20} />, label: 'Post a Job' },
                    { to: '/recruiter/applications', icon: <FileText size={20} />, label: 'Applications' },
                    { to: '/recruiter/interviews', icon: <User size={20} />, label: 'Interviews' },
                    { to: '/recruiter/mock-questions', icon: <HelpCircle size={20} />, label: 'Questions' },
                    { to: '/recruiter/announcements', icon: <Bell size={20} />, label: 'Announcements' },
                    { to: '/recruiter/company', icon: <Settings size={20} />, label: 'Company Profile' }
                ];
            case 'Admin':
                return [
                    { to: '/admin/dashboard', icon: <BarChart2 size={20} />, label: 'Overview' },
                    { to: '/admin/approvals', icon: <Briefcase size={20} />, label: 'Company Approvals' },
                    { to: '/admin/users', icon: <Users size={20} />, label: 'User Management' },
                    { to: '/admin/announcements', icon: <Settings size={20} />, label: 'Announcements' },
                    { to: '/admin/settings', icon: <Settings size={20} />, label: 'Settings' }
                ];
            default:
                return [];
        }
    };

    return (
        <div className="bg-white shadow-sm h-100 d-flex flex-column" style={{ width: '250px', minHeight: '100vh', position: 'fixed', left: 0, top: 0, zIndex: 1000 }}>
            <div className="p-4 border-bottom">
                <h5 className="fw-bold text-primary mb-0 d-flex align-items-center gap-2">
                    <Briefcase size={24} /> JobPortal
                </h5>
                <small className="text-muted d-block mt-2">
                    {user?.role} Portal
                </small>
            </div>

            <Nav className="flex-column p-3 flex-grow-1">
                {getNavItems().map((item, index) => (
                    <Nav.Link 
                        key={index} 
                        as={NavLink} 
                        to={item.to} 
                        className="d-flex align-items-center mb-2 rounded px-3 py-2 text-dark"
                        style={({ isActive }) => ({
                            backgroundColor: isActive ? '#e9ecef' : 'transparent',
                            color: isActive ? '#0d6efd' : '#212529',
                            fontWeight: isActive ? 600 : 400
                        })}
                    >
                        <span className="me-3">{item.icon}</span>
                        {item.label}
                    </Nav.Link>
                ))}
            </Nav>

            <div className="p-3 border-top">
                <Button 
                    variant="outline-danger" 
                    className="w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={handleLogout}
                >
                    <LogOut size={18} /> Logout
                </Button>
            </div>
        </div>
    );
};

export default SidebarNav;
