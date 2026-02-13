import React, { useState, useEffect } from 'react';
import { Card, Badge, Spinner } from 'react-bootstrap';
import { Bell, Calendar, Megaphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UserAnnouncements = () => {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate API delay
        const timer = setTimeout(() => {
            try {
                const allAnnouncements = JSON.parse(localStorage.getItem('platform_announcements') || '[]');
                
                // Filter based on user role
                const filtered = allAnnouncements.filter(item => 
                    item.target === 'All' || item.target === user?.role
                );
                
                setAnnouncements(filtered);
            } catch (error) {
                console.error("Failed to load announcements", error);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [user]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
                <Spinner animation="border" variant="primary" />
            </div>
        );
    }

    return (
        <div className="container-fluid py-4">
            <h2 className="fw-bold mb-4 d-flex align-items-center gap-2">
                <Megaphone className="text-primary" /> 
                Announcements
            </h2>

            {announcements.length === 0 ? (
                <Card className="border-0 shadow-sm text-center py-5">
                    <Card.Body>
                        <Bell size={48} className="text-muted mb-3" />
                        <h4 className="text-muted">No announcements yet</h4>
                        <p className="text-secondary">Check back later for updates from the admin team.</p>
                    </Card.Body>
                </Card>
            ) : (
                <div className="row">
                    <div className="col-lg-8">
                        {announcements.map((item) => (
                            <Card key={item.id} className="border-0 shadow-sm mb-3">
                                <Card.Body className="p-4">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <h5 className="fw-bold text-dark mb-1">{item.title}</h5>
                                        <Badge bg={item.target === 'All' ? 'info' : 'primary'} pill>
                                            {item.target === 'All' ? 'General' : item.target}
                                        </Badge>
                                    </div>
                                    <div className="text-muted small mb-3 d-flex align-items-center gap-2">
                                        <Calendar size={14} />
                                        {new Date(item.date).toLocaleDateString(undefined, {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </div>
                                    <p className="card-text text-secondary mb-0" style={{ whiteSpace: 'pre-line' }}>
                                        {item.message}
                                    </p>
                                </Card.Body>
                            </Card>
                        ))}
                    </div>
                    <div className="col-lg-4">
                        <Card className="border-0 shadow-sm bg-primary text-white">
                            <Card.Body>
                                <h5 className="fw-bold mb-3">Stay Updated!</h5>
                                <p className="small opacity-75">
                                    This page contains important updates regarding platform maintenance, new features, and policy changes.
                                </p>
                            </Card.Body>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserAnnouncements;
