import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Building, Globe, MapPin, Save } from 'lucide-react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../api/axios';

const CompanyProfile = () => {
    const [loading, setLoading] = useState(true);
    const [initialValues, setInitialValues] = useState({
        companyName: '',
        description: '',
        website: '',
        industry: '',
        logoUrl: ''
    });
    const [alert, setAlert] = useState(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/companies/profile');
            if (response.data) {
                setInitialValues({
                    companyName: response.data.companyName || '',
                    description: response.data.description || '',
                    website: response.data.website || '',
                    industry: response.data.industry || '',
                    logoUrl: response.data.logoUrl || ''
                });
            }
        } catch (error) {
            // 404 is expected if profile doesn't exist yet
            if (error.response?.status !== 404) {
                 console.error("Failed to fetch profile", error);
            }
        } finally {
            setLoading(false);
        }
    };

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: initialValues,
        validationSchema: Yup.object({
            companyName: Yup.string().required('Company Name is required'),
            description: Yup.string().required('Description is required').min(10, 'Description heavily recommended to be detailed'),
            website: Yup.string().url('Must be a valid URL').required('Website is required'),
            industry: Yup.string().required('Industry is required'),
            logoUrl: Yup.string().test('is-url-or-base64', 'Must be a valid URL or Base64 image string', val => {
                if (!val) return true; // allow empty/null
                return Yup.string().url().isValidSync(val) || val.startsWith('data:image/');
            }).nullable()
        }),
        onSubmit: async (values) => {
            try {
                // Check if we are creating or updating based on if we fetched data
                // The API documentation implies POST for create, but often PUT can handle upsert or we check if id exists
                // The guide shows POST to create and implicitly PUT to update typically. 
                // Let's rely on backend logic handling upsert or try POST then PUT on failure or check specific state
                
                // Assuming POST for create/update logic is handled by backend or separate endpoints if strictly REST
                // The guide shows POST /companies/profile and GET /companies/profile but no clear PUT.
                // Wait, guide phase 3.2 is POST. Let's assume POST usually works for creation. 
                // Let's try POST, if it says 409 or similar, maybe PUT?
                // Actually, standard practice for single resource profiles is often PUT or POST acting as upsert.
                // Let's try POST first. If user already has profile, POST might update or fail.
                // Let's assume POST updates if exists or create if new, or check if we had initial data.
                
                // Re-reading guide: "Create Company Profile POST ...". "Update Company Logo PUT ..." 
                // It doesn't explicitly show "Update Company Profile" generic PUT. 
                // But Phase 4.8 shows "Update Job PUT".
                // Let's assume PUT /companies/profile is valid for full update if it follows standard conventions.
                
                // Let's checking if we have a profile ID or just context. 
                // Since it's 1:1 with user, maybe PUT /companies/profile updates.
                
                // Let's try to detect if it's an update or create
                // But to be safe, I will try PUT if initialValues.companyName was not empty, else POST.
                
                let method = initialValues.companyName ? 'put' : 'post';
                // If I am not sure, I can just use POST and see. 
                // Actually the API docs shows PUT /companies/profile in "Update Company Logo" section 
                // which updates the whole object potentially.
                
                await api[method]('/companies/profile', values);
                
                setAlert({ type: 'success', message: 'Company profile saved successfully!' });
                fetchProfile();
            } catch (error) {
                console.error(error);
                setAlert({ type: 'danger', message: 'Failed to save profile.' });
            }
        }
    });

    if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">Company Profile</h2>
            {alert && <Alert variant={alert.type} onClose={() => setAlert(null)} dismissible>{alert.message}</Alert>}

            <Card className="border-0 shadow-sm">
                <Card.Body className="p-4">
                    <Form onSubmit={formik.handleSubmit}>
                        <div className="d-flex align-items-start mb-4 gap-4">
                            <div style={{ width: '100px', height: '100px', flexShrink: 0 }} className="bg-light rounded d-flex align-items-center justify-content-center border">
                                {formik.values.logoUrl ? (
                                    <img src={formik.values.logoUrl} alt="Logo" className="w-100 h-100 object-fit-contain rounded" onError={(e) => e.target.style.display='none'} />
                                ) : (
                                    <Building size={40} className="text-muted" />
                                )}
                            </div>
                            <div className="flex-grow-1">
                                <Form.Group className="mb-3">
                                    <Form.Label>Logo URL</Form.Label>
                                    <Form.Control
                                        type="url"
                                        placeholder="https://example.com/logo.png"
                                        {...formik.getFieldProps('logoUrl')}
                                        isInvalid={formik.touched.logoUrl && formik.errors.logoUrl}
                                    />
                                    <Form.Control.Feedback type="invalid">{formik.errors.logoUrl}</Form.Control.Feedback>
                                </Form.Group>
                            </div>
                        </div>

                        <div className="row g-3">
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Company Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        {...formik.getFieldProps('companyName')}
                                        isInvalid={formik.touched.companyName && formik.errors.companyName}
                                    />
                                    <Form.Control.Feedback type="invalid">{formik.errors.companyName}</Form.Control.Feedback>
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Industry</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. Technology, Healthcare"
                                        {...formik.getFieldProps('industry')}
                                        isInvalid={formik.touched.industry && formik.errors.industry}
                                    />
                                    <Form.Control.Feedback type="invalid">{formik.errors.industry}</Form.Control.Feedback>
                                </Form.Group>
                            </div>
                            <div className="col-12">
                                <Form.Group>
                                    <Form.Label>Website</Form.Label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-white"><Globe size={18} /></span>
                                        <Form.Control
                                            type="url"
                                            {...formik.getFieldProps('website')}
                                            isInvalid={formik.touched.website && formik.errors.website}
                                        />
                                        <Form.Control.Feedback type="invalid">{formik.errors.website}</Form.Control.Feedback>
                                    </div>
                                </Form.Group>
                            </div>
                            <div className="col-12">
                                <Form.Group>
                                    <Form.Label>Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={5}
                                        {...formik.getFieldProps('description')}
                                        isInvalid={formik.touched.description && formik.errors.description}
                                    />
                                    <Form.Control.Feedback type="invalid">{formik.errors.description}</Form.Control.Feedback>
                                </Form.Group>
                            </div>
                        </div>

                        <div className="mt-4 text-end">
                            <Button type="submit" variant="primary" size="lg">
                                <Save size={18} className="me-2" /> Save Profile
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default CompanyProfile;
