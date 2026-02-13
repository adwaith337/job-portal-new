import React, { useState, useEffect } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { X, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AnnouncementBanner = () => {
    const { user } = useAuth();
    const [announcement, setAnnouncement] = useState(null);
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        const announcements = JSON.parse(localStorage.getItem('platform_announcements') || '[]');
        if (announcements.length > 0) {
            // Get the latest one that matches the user role
            const relevant = announcements.find(a => a.target === 'All' || a.target === user?.role);
            if (relevant) {
                // Check if already dismissed in session
                const dismissed = sessionStorage.getItem(`dismissed_announcement_${relevant.id}`);
                if (!dismissed) {
                    setAnnouncement(relevant);
                }
            }
        }
    }, [user]);

    const handleDismiss = () => {
        if (announcement) {
            sessionStorage.setItem(`dismissed_announcement_${announcement.id}`, 'true');
            setHidden(true);
        }
    };

    if (!announcement || hidden) return null;

    return (
        <Alert variant="info" className="mb-0 rounded-0 border-0 border-bottom d-flex align-items-center justify-content-between py-2">
            <div className="d-flex align-items-center">
                <Info size={18} className="me-2" />
                <strong>{announcement.title}:</strong>
                <span className="ms-2">{announcement.message}</span>
            </div>
            <Button variant="link" className="p-0 text-info" onClick={handleDismiss}>
                <X size={20} />
            </Button>
        </Alert>
    );
};

export default AnnouncementBanner;
