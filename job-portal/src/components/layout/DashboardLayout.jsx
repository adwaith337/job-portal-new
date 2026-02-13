import React from 'react';
import SidebarNav from './SidebarNav';
import AnnouncementBanner from '../common/AnnouncementBanner';

const DashboardLayout = ({ children }) => {
    return (
        <div className="d-flex bg-light min-vh-100">
            <SidebarNav />
            <div className="flex-grow-1" style={{ marginLeft: '250px' }}>
                <AnnouncementBanner />
                <div className="p-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;
