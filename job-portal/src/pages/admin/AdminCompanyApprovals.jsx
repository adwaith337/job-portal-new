import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Table, Badge, Tab, Tabs, Alert, Spinner, Modal } from 'react-bootstrap';
import { Check, X, Trash2, Globe, Building, User, Eye, Link } from 'lucide-react';
import api from '../../api/axios';

const AdminCompanyApprovals = () => {
    const [pendingCompanies, setPendingCompanies] = useState([]);
    const [allCompanies, setAllCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [key, setKey] = useState('pending');
    const [error, setError] = useState(null);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        setLoading(true);
        try {
            const [pendingRes, allRes] = await Promise.all([
                api.get('/admin/companies/pending'),
                api.get('/admin/companies/all')
            ]);
            setPendingCompanies(pendingRes.data);
            setAllCompanies(allRes.data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch companies.");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        if (!window.confirm("Are you sure you want to approve this company?")) return;
        try {
            await api.put(`/admin/companies/${id}/approve`);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to approve company");
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm("Are you sure you want to reject this company?")) return;
        try {
            await api.put(`/admin/companies/${id}/reject`);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to reject company");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this company profile? This cannot be undone.")) return;
        try {
            await api.delete(`/admin/companies/${id}`);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete company");
        }
    };

    const handleViewCompany = (company) => {
        setSelectedCompany(company);
        setShowModal(true);
    };

    const CompanyDetailsModal = () => {
        if (!selectedCompany) return null;
        return (
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">{selectedCompany.companyName}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="text-center mb-4">
                        {selectedCompany.logoUrl ? (
                            <img 
                                src={selectedCompany.logoUrl} 
                                alt={`${selectedCompany.companyName} logo`} 
                                style={{ width: '120px', height: '120px', objectFit: 'contain', borderRadius: '50%', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} 
                            />
                        ) : (
                            <div className="rounded-circle bg-light d-flex align-items-center justify-content-center mx-auto" style={{ width: '120px', height: '120px', border: '2px dashed #ccc' }}>
                                <Building size={48} className="text-muted" />
                            </div>
                        )}
                        <h4 className="mt-3 mb-1">{selectedCompany.companyName}</h4>
                        <Badge bg="secondary">{selectedCompany.industry}</Badge>
                    </div>

                    <div className="row g-3">
                         <div className="col-md-6">
                            <h6 className="fw-bold text-muted">Recruiter Information</h6>
                            <div className="d-flex align-items-center mb-2">
                                <User size={18} className="me-2 text-primary" />
                                <div>
                                    <div>{selectedCompany.recruiterName}</div>
                                    <small className="text-muted">{selectedCompany.recruiterEmail}</small>
                                </div>
                            </div>
                         </div>
                         <div className="col-md-6">
                            <h6 className="fw-bold text-muted">Web Presence</h6>
                            <div className="d-flex align-items-center mb-2">
                                <Globe size={18} className="me-2 text-primary" />
                                <div>
                                    {selectedCompany.website ? (
                                        <a href={selectedCompany.website} target="_blank" rel="noreferrer" className="text-decoration-none">{selectedCompany.website}</a>
                                    ) : (
                                        <span className="text-muted">No website provided</span>
                                    )}
                                </div>
                            </div>
                         </div>
                    </div>

                    <hr />

                    <h6 className="fw-bold text-muted">About Company</h6>
                    <p className="text-secondary" style={{ whiteSpace: 'pre-wrap' }}>
                        {selectedCompany.description || "No description provided."}
                    </p>

                    <div className="mt-4 p-3 bg-light rounded text-muted small">
                        <div className="row">
                            <div className="col-6">
                                <strong>Submitted:</strong> {new Date(selectedCompany.createdDate).toLocaleString()}
                            </div>
                            <div className="col-6">
                                <strong>Status:</strong> {selectedCompany.isApproved ? <span className="text-success fw-bold">Approved</span> : <span className="text-warning fw-bold">Pending</span>}
                            </div>
                        </div>
                    </div>

                </Modal.Body>
                <Modal.Footer>
                    {!selectedCompany.isApproved && (
                        <>
                            <Button variant="success" onClick={() => { handleApprove(selectedCompany.id); setShowModal(false); }}>
                                Approve
                            </Button>
                            <Button variant="warning" onClick={() => { handleReject(selectedCompany.id); setShowModal(false); }}>
                                Reject
                            </Button>
                        </>
                    )}
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        );
    };

    if (loading && pendingCompanies.length === 0 && allCompanies.length === 0) {
        return <div className="text-center py-5"><Spinner animation="border" /></div>;
    }

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">Company Approvals</h2>
            
            {error && <Alert variant="danger">{error}</Alert>}

            <CompanyDetailsModal />

            <Tabs
                id="company-tabs"
                activeKey={key}
                onSelect={(k) => setKey(k)}
                className="mb-4"
            >
                <Tab eventKey="pending" title={`Pending Requests (${pendingCompanies.length})`}>
                    {pendingCompanies.length === 0 ? (
                        <Alert variant="info">No pending company approvals.</Alert>
                    ) : (
                        <div className="d-flex flex-wrap gap-4">
                            {pendingCompanies.map(company => (
                                <Card key={company.id} className="shadow-sm border-warning" style={{ width: '100%', maxWidth: '400px', backgroundColor: '#fffbf0' }}>
                                    <Card.Body>
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div>
                                                <h5 className="fw-bold mb-1">{company.companyName}</h5>
                                                <div className="text-muted small">{company.industry}</div>
                                            </div>
                                            <Badge bg="warning" text="dark">Pending</Badge>
                                        </div>

                                        <div className="text-muted small mb-3">
                                            <div className="d-flex align-items-center mb-1">
                                                <User size={14} className="me-2" /> 
                                                <span>{company.recruiterName} ({company.recruiterEmail})</span>
                                            </div>
                                            {company.website && (
                                                <div className="d-flex align-items-center mb-1">
                                                    <Globe size={14} className="me-2" /> 
                                                    <a href={company.website} target="_blank" rel="noreferrer" className="text-muted">{company.website}</a>
                                                </div>
                                            )}
                                            <div className="mt-2 text-dark">
                                                {company.description ? company.description.substring(0, 100) + '...' : 'No description provided.'}
                                            </div>
                                            <div className="mt-2 fst-italic">
                                                Submitted: {new Date(company.createdDate).toLocaleDateString()}
                                            </div>
                                        </div>

                                        <div className="d-flex gap-2 pt-2 border-top">
                                            <Button variant="outline-primary" size="sm" className="flex-grow-1" onClick={() => { setSelectedCompany(company); setShowModal(true); }}>
                                                <Eye size={16} className="me-1" /> View
                                            </Button>
                                            <Button variant="success" size="sm" className="flex-grow-1" onClick={() => handleApprove(company.id)}>
                                                <Check size={16} className="me-1" /> Approve
                                            </Button>
                                            <Button variant="warning" size="sm" className="flex-grow-1" onClick={() => handleReject(company.id)}>
                                                <X size={16} className="me-1" /> Reject
                                            </Button>
                                            <Button variant="danger" size="sm" onClick={() => handleDelete(company.id)}>
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            ))}
                        </div>
                    )}
                </Tab>
                <Tab eventKey="all" title="All Companies">
                    <Card className="border-0 shadow-sm">
                        <Card.Body className="p-0">
                            <Table responsive hover className="mb-0">
                                <thead className="bg-light">
                                    <tr>
                                        <th>Company</th>
                                        <th>Recruiter</th>
                                        <th>Date Created</th>
                                        <th>Status</th>
                                        <th>Date Approved</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allCompanies.map(company => (
                                        <tr key={company.id}>
                                            <td>
                                                <div className="fw-bold">{company.companyName}</div>
                                                <div className="text-muted small">{company.industry}</div>
                                            </td>
                                            <td>{company.recruiterEmail}</td>
                                            <td>{new Date(company.createdDate).toLocaleDateString()}</td>
                                            <td>
                                                {company.isApproved ? (
                                                    <Badge bg="success">Approved</Badge>
                                                ) : (
                                                    <Badge bg="warning" text="dark">Pending</Badge>
                                                )}
                                            </td>
                                            <td>
                                                {company.approvedDate ? new Date(company.approvedDate).toLocaleDateString() : '-'}
                                            </td>
                                            <td>
                                                <Button variant="outline-primary" size="sm" className="me-2" onClick={() => { setSelectedCompany(company); setShowModal(true); }}>
                                                    <Eye size={14} /> View
                                                </Button>
                                                {!company.isApproved && (
                                                    <Button variant="outline-success" size="sm" className="me-2" onClick={() => handleApprove(company.id)}>
                                                        <Check size={14} />
                                                    </Button>
                                                )}
                                                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(company.id)}>
                                                    <Trash2 size={14} />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {allCompanies.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4 text-muted">No companies found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default AdminCompanyApprovals;
