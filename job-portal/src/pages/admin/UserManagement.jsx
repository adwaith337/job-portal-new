import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Badge, Form, InputGroup, Spinner, Modal } from 'react-bootstrap';
import { Search, Trash2, Power, PowerOff, CheckCircle, XCircle } from 'lucide-react';
import api from '../../api/axios';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredUsers, setFilteredUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if (!searchTerm) {
            setFilteredUsers(users);
        } else {
            const lower = searchTerm.toLowerCase();
            setFilteredUsers(users.filter(u => 
                (u.email && u.email.toLowerCase().includes(lower)) || 
                (u.roles && u.roles.some(r => r.toLowerCase().includes(lower)))
            ));
        }
    }, [searchTerm, users]);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
            setFilteredUsers(response.data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActivation = async (userId, isActive) => {
        try {
            if (isActive) {
                // Deactivate
                 if (window.confirm('Are you sure you want to deactivate this user? They will not be able to login.')) {
                    await api.put(`/admin/users/${userId}/deactivate`);
                 } else { return; }
            } else {
                // Activate
                await api.put(`/admin/users/${userId}/activate`);
            }
            fetchUsers();
        } catch (error) {
            alert("Action failed: " + (error.response?.data?.message || 'Unknown error'));
        }
    };

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to PERMANENTLY delete this user? This cannot be undone.')) {
            try {
                // Assuming DELETE endpoint exists based on summary
                await api.delete(`/admin/users/${userId}`);
                fetchUsers();
            } catch (error) {
                alert("Delete failed. User might have related data.");
            }
        }
    };

    const getRoleBadge = (role) => {
        switch(role) {
            case 'Admin': return <Badge bg="dark">Admin</Badge>;
            case 'Recruiter': return <Badge bg="info">Recruiter</Badge>;
            case 'Candidate': return <Badge bg="primary">Candidate</Badge>;
            default: return <Badge bg="secondary">{role}</Badge>;
        }
    };

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">User Management</h2>

            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <InputGroup style={{ maxWidth: '300px' }}>
                            <InputGroup.Text className="bg-white"><Search size={18} /></InputGroup.Text>
                            <Form.Control 
                                placeholder="Search by email or role..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </InputGroup>
                        <Button variant="outline-primary" onClick={fetchUsers}>Refresh List</Button>
                    </div>

                    {loading ? (
                        <div className="text-center py-5"><Spinner animation="border" /></div>
                    ) : (
                        <div className="table-responsive">
                            <Table hover className="align-middle">
                                <thead>
                                    <tr>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th>Created Date</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.length === 0 ? (
                                        <tr><td colSpan="5" className="text-center py-4 text-muted">No users found.</td></tr>
                                    ) : filteredUsers.map(user => (
                                        <tr key={user.id}>
                                            <td>
                                                <div className="fw-bold">{user.email}</div>
                                                <div className="small text-muted">{user.id}</div>
                                            </td>
                                            <td>{user.roles && user.roles.map((role, idx) => (
                                                <span key={idx} className="me-1">{getRoleBadge(role)}</span>
                                            ))}</td>
                                            <td>
                                                {user.isActive ? (
                                                    <Badge bg="success" className="d-inline-flex align-items-center"><CheckCircle size={12} className="me-1"/> Active</Badge>
                                                ) : (
                                                    <Badge bg="danger" className="d-inline-flex align-items-center"><XCircle size={12} className="me-1"/> Inactive</Badge>
                                                )}
                                            </td>
                                            <td>{new Date(user.createdAt || Date.now()).toLocaleDateString()}</td>
                                            <td className="text-end">
                                                {user.role !== 'Admin' && ( // Prevent admin self-lockout usually
                                                    <>
                                                        <Button 
                                                            size="sm" 
                                                            variant={user.isActive ? "outline-warning" : "outline-success"} 
                                                            className="me-2"
                                                            onClick={() => handleToggleActivation(user.id, user.isActive)}
                                                            title={user.isActive ? "Deactivate User" : "Activate User"}
                                                        >
                                                            {user.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                                                        </Button>
                                                        <Button 
                                                            size="sm" 
                                                            variant="outline-danger" 
                                                            onClick={() => handleDelete(user.id)}
                                                            title="Delete User"
                                                        >
                                                            <Trash2 size={16} />
                                                        </Button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default UserManagement;
