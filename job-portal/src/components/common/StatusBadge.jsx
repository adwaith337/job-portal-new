import React from 'react';
import { Badge } from 'react-bootstrap';

const StatusBadge = ({ status }) => {
    // Map integer status to string if necessary
    const mapStatus = (s) => {
        if (typeof s === 'number') {
            const statuses = ['Applied', 'Shortlisted', 'InterviewScheduled', 'Rejected', 'Accepted'];
            return statuses[s] || 'Unknown';
        }
        return s;
    };

    const statusStr = mapStatus(status);

    const getVariant = (s) => {
        switch (s) {
            case 'Applied': return 'secondary';
            case 'Shortlisted': return 'info';
            case 'InterviewScheduled': return 'warning'; 
            case 'Interview Scheduled': return 'warning';
            case 'Accepted': return 'success';
            case 'Rejected': return 'danger';
            case 'Completed': return 'success';
            case 'Cancelled': return 'danger';
            case 'NoShow': return 'dark';
            default: return 'light';
        }
    };
    
    const getLabel = (s) => {
         if (s === 'InterviewScheduled') return 'Interview Scheduled';
         return s;
    };

    return (
        <Badge bg={getVariant(statusStr)} className="px-3 py-2 fw-normal">
            {getLabel(statusStr)}
        </Badge>
    );
};

export default StatusBadge;
