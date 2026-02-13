// Placeholder component for JobCard
import React from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { MapPin, DollarSign, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const JobCard = ({ job }) => {
    const salary = job.salary || (job.minSalary && job.maxSalary ? `$${job.minSalary.toLocaleString()} - $${job.maxSalary.toLocaleString()}` : 'Salary not disclosed');
    const jobType = job.type || job.jobType || 'Full-time';
    const company = job.company || job.companyName || 'Unknown Company';
    // Handle both flat logoUrl or nested company object structure
    const logoUrl = job.companyLogoUrl || job.logoUrl || (typeof job.company === 'object' ? job.company.logoUrl : null) || job.companyProfile?.logoUrl;
    
    // Generate fallback avatar URL using company name
    const companyInitials = typeof company === 'string' ? company.substring(0, 2).toUpperCase() : 'CO';
    const fallbackLogo = `https://ui-avatars.com/api/?name=${encodeURIComponent(companyInitials)}&background=random&color=fff&size=200`;

    return (
        <Card className="h-100 border-0 shadow-sm hover-shadow transition-all">
            <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex gap-3">
                        <div style={{ width: '50px', height: '50px', flexShrink: 0 }}>
                            <img 
                                src={logoUrl || fallbackLogo} 
                                alt={typeof company === 'string' ? company : 'Company Logo'}
                                className="rounded"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => { e.target.onerror = null; e.target.src = fallbackLogo; }}
                            />
                        </div>
                        <div>
                            <h5 className="fw-bold text-dark mb-1">{job.title}</h5>
                            <p className="text-muted small mb-0">{typeof company === 'string' ? company : company.companyName}</p>
                        </div>
                    </div>
                    {/* New badge logic could be date based if needed */}
                    {job.isNew && <Badge bg="success" className="rounded-pill">New</Badge>}
                </div>
                
                <div className="mb-4">
                    <div className="d-flex align-items-center text-muted mb-2 small">
                        <MapPin size={16} className="me-2" /> {job.location || 'Remote'}
                    </div>
                    <div className="d-flex align-items-center text-muted mb-2 small">
                        <DollarSign size={16} className="me-2" /> {salary}
                    </div>
                    <div className="d-flex align-items-center text-muted small">
                        <Clock size={16} className="me-2" /> {jobType}
                    </div>
                </div>
                
                <div className="d-grid">
                    <Button as={Link} to={`/candidate/jobs/${job.id}`} variant="outline-primary">View Details</Button>
                </div>
            </Card.Body>
        </Card>
    );
};

export default JobCard;
