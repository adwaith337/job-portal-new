import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Tab, Nav } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../api/axios';
import { Briefcase } from 'lucide-react';
import CustomNavbar from '../../components/layout/Navbar';

const Register = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const validationSchema = Yup.object({
        email: Yup.string().email('Invalid email address').required('Email is required'),
        password: Yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
        confirmPassword: Yup.string()
            .oneOf([Yup.ref('password'), null], 'Passwords must match')
            .required('Confirm Password is required'),
        role: Yup.string().oneOf(['Candidate', 'Recruiter'], 'Invalid Role').required('Role is required')
    });

    const formik = useFormik({
        initialValues: {
            email: '',
            password: '',
            confirmPassword: '',
            role: 'Candidate' // Default role
        },
        validationSchema,
        onSubmit: async (values) => {
            setError('');
            setSuccess('');
            try {
                // Adjust payload to match API expectation
                const payload = {
                    email: values.email,
                    password: values.password,
                    role: values.role
                };
                
                await api.post('/auth/register', payload);
                setSuccess('Registration successful! Redirecting to login...');
                
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } catch (err) {
                setError(err.response?.data?.message || 'Registration failed. Please try again.');
            }
        },
    });

    const handleRoleSelect = (k) => {
        formik.setFieldValue('role', k);
    };

    return (
        <>
            <CustomNavbar />
            <Container className="py-5" style={{ minHeight: 'calc(100vh - 76px)' }}>
                <Row className="justify-content-center">
                    <Col md={8} lg={6} xl={5}>
                        <Card className="border-0 shadow-lg rounded-4 overflow-hidden">
                            <Card.Body className="p-5">
                                <div className="text-center mb-4">
                                    <div className="bg-primary bg-opacity-10 p-3 rounded-circle d-inline-block mb-3">
                                        <Briefcase className="text-primary" size={32} />
                                    </div>
                                    <h2 className="fw-bold">Create Account</h2>
                                    <p className="text-muted">Join the platform to access thousands of jobs</p>
                                </div>

                                {error && <Alert variant="danger">{error}</Alert>}
                                {success && <Alert variant="success">{success}</Alert>}

                                <Tab.Container id="role-tabs" activeKey={formik.values.role} onSelect={handleRoleSelect}>
                                    <Nav variant="pills" className="nav-fill mb-4 p-1 bg-light rounded-3">
                                        <Nav.Item>
                                            <Nav.Link eventKey="Candidate" className="rounded-3 fw-medium">
                                                I'm a Candidate
                                            </Nav.Link>
                                        </Nav.Item>
                                        <Nav.Item>
                                            <Nav.Link eventKey="Recruiter" className="rounded-3 fw-medium">
                                                I'm a Recruiter
                                            </Nav.Link>
                                        </Nav.Item>
                                    </Nav>
                                </Tab.Container>

                                <Form onSubmit={formik.handleSubmit}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Email Address</Form.Label>
                                        <Form.Control
                                            type="email"
                                            placeholder="name@example.com"
                                            {...formik.getFieldProps('email')}
                                            isInvalid={formik.touched.email && formik.errors.email}
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {formik.errors.email}
                                        </Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Password</Form.Label>
                                        <Form.Control
                                            type="password"
                                            placeholder="Create a strong password"
                                            {...formik.getFieldProps('password')}
                                            isInvalid={formik.touched.password && formik.errors.password}
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {formik.errors.password}
                                        </Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Label>Confirm Password</Form.Label>
                                        <Form.Control
                                            type="password"
                                            placeholder="Confirm your password"
                                            {...formik.getFieldProps('confirmPassword')}
                                            isInvalid={formik.touched.confirmPassword && formik.errors.confirmPassword}
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {formik.errors.confirmPassword}
                                        </Form.Control.Feedback>
                                    </Form.Group>

                                    <div className="d-grid">
                                        <Button 
                                            variant="primary" 
                                            size="lg" 
                                            type="submit" 
                                            disabled={formik.isSubmitting}
                                            className="fw-bold"
                                        >
                                            {formik.isSubmitting ? 'Creating Account...' : 'Sign Up'}
                                        </Button>
                                    </div>
                                </Form>

                                <div className="text-center mt-4">
                                    <p className="text-muted mb-0">
                                        Already have an account? <Link to="/login" className="fw-bold text-decoration-none">Log In</Link>
                                    </p>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </>
    );
};

export default Register;
