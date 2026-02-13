import React, { useState } from 'react';
import { Container, Form, Button, Card, Alert } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import CustomNavbar from '../../components/layout/Navbar';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const role = await login(email, password);
            if (role === 'Recruiter') {
                navigate('/recruiter/dashboard');
            } else if (role === 'Admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError('Failed to login. Please check credentials.');
        }
    };

    return (
        <div className="bg-light min-vh-100 d-flex flex-column">
             <CustomNavbar />
            <Container className="d-flex justify-content-center align-items-center flex-grow-1 py-5">
                <Card className="p-4 border-0 shadow-lg rounded-4" style={{ width: '100%', maxWidth: '400px' }}>
                    <h3 className="text-center fw-bold mb-4">Welcome Back</h3>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control 
                                type="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                placeholder="name@example.com"
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-4">
                            <Form.Label>Password</Form.Label>
                            <Form.Control 
                                type="password" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                placeholder="Current password"
                                required
                            />
                        </Form.Group>
                        <Button variant="primary" type="submit" className="w-100 py-2 mb-3 fw-medium">
                            Sign In
                        </Button>
                        <div className="text-center">
                            <span className="text-muted">Don't have an account? </span>
                            <Link to="/register" className="text-decoration-none fw-bold">Sign up</Link>
                        </div>
                    </Form>
                </Card>
            </Container>
        </div>
    );
};

export default Login;
