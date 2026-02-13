import React, { useState, useEffect } from 'react';
import { Modal, Form, ListGroup, InputGroup, Badge } from 'react-bootstrap';
import { Search, User, Briefcase, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const AdminSearch = ({ show, onHide }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query.length > 1) {
                performSearch(query);
            } else {
                setResults([]);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [query]);

    const performSearch = async (searchTerm) => {
        // In a real app, this would be a unified search endpoint.
        // For this demo, we'll fetch from multiple endpoints and filter client-side 
        // or assume the backend supports partial filters.
        // Simulating search with mock parallel requests for now.

        try {
            const [usersRes, jobsRes, appsRes] = await Promise.all([
                api.get('/admin/users'), 
                api.get('/jobs'),
                // api.get('/admin/applications') // Assuming this exists or we use what we have
            ]);

            const term = searchTerm.toLowerCase();

            const userMatches = (usersRes.data || [])
                .filter(u => u.email.toLowerCase().includes(term) || u.role.toLowerCase().includes(term))
                .map(u => ({ ...u, type: 'User', label: u.email, sub: u.role, link: '/admin/users' }));

            const jobMatches = (jobsRes.data || [])
                .filter(j => j.title.toLowerCase().includes(term) || j.companyName?.toLowerCase().includes(term))
                .map(j => ({ ...j, type: 'Job', label: j.title, sub: j.companyName, link: `/jobs/${j.id}` }));

            // Combine/Limit results
            setResults([...userMatches, ...jobMatches].slice(0, 10));
        } catch (error) {
            console.error("Search failed", error);
        }
    };

    const handleSelect = (item) => {
        navigate(item.link);
        onHide();
    };

    const getIcon = (type) => {
        switch(type) {
            case 'User': return <User size={16} />;
            case 'Job': return <Briefcase size={16} />;
            case 'Application': return <FileText size={16} />;
            default: return <Search size={16} />;
        }
    };

    return (
        <Modal show={show} onHide={onHide} size="lg" centered>
            <Modal.Header closeButton>
                <InputGroup>
                    <InputGroup.Text className="bg-white border-0">
                        <Search size={20} />
                    </InputGroup.Text>
                    <Form.Control
                        type="text"
                        placeholder="Search users, jobs, companies..."
                        className="border-0 shadow-none fs-5"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        autoFocus
                    />
                </InputGroup>
            </Modal.Header>
            <Modal.Body className="p-0">
                <ListGroup variant="flush">
                    {results.map((item, index) => (
                        <ListGroup.Item 
                            key={index} 
                            action 
                            onClick={() => handleSelect(item)}
                            className="d-flex align-items-center gap-3 py-3"
                        >
                            <div className="bg-light p-2 rounded text-muted">
                                {getIcon(item.type)}
                            </div>
                            <div>
                                <div className="fw-medium">{item.label}</div>
                                <div className="text-muted small">{item.sub}</div>
                            </div>
                            <div className="ms-auto">
                                <Badge bg="light" text="dark">{item.type}</Badge>
                            </div>
                        </ListGroup.Item>
                    ))}
                    {query.length > 1 && results.length === 0 && (
                        <div className="p-4 text-center text-muted">
                            No results found for "{query}"
                        </div>
                    )}
                    {query.length <= 1 && (
                        <div className="p-4 text-center text-muted small">
                            Type to start searching...
                        </div>
                    )}
                </ListGroup>
            </Modal.Body>
        </Modal>
    );
};

export default AdminSearch;
