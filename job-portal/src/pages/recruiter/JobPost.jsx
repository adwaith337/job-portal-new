import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Spinner, Row, Col, InputGroup } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { useFormik, FieldArray, FormikProvider } from 'formik';
import * as Yup from 'yup';
import api from '../../api/axios';
import { Trash2, Plus, ArrowLeft } from 'lucide-react';

const JobPost = () => {
    const { id } = useParams(); // If id exists, it's edit mode
    const navigate = useNavigate();
    const [loading, setLoading] = useState(!!id);
    const [alert, setAlert] = useState(null);

    const initialValues = {
        title: '',
        description: '',
        requirements: '',
        minSalary: '',
        maxSalary: '',
        location: '',
        expiryDate: '',
        jobRequirements: [] // { degree, fieldOfStudy, minYearOfCompletion, minCGPA }
    };

    const [formValues, setFormValues] = useState(initialValues);

    useEffect(() => {
        if (id) {
            fetchJob();
        }
    }, [id]);

    const fetchJob = async () => {
        try {
            const response = await api.get(`/jobs/${id}`);
            const job = response.data;
            // careful with date formatting for input type="date"
            const formattedDate = job.expiryDate ? new Date(job.expiryDate).toISOString().split('T')[0] : '';
            
            setFormValues({
                ...job,
                expiryDate: formattedDate,
                minSalary: job.minSalary || '',
                maxSalary: job.maxSalary || '',
                jobRequirements: job.jobRequirements || []
            });
        } catch (error) {
            console.error(error);
            setAlert({ type: 'danger', message: 'Failed to fetch job details' });
        } finally {
            setLoading(false);
        }
    };

    const validationSchema = Yup.object({
        title: Yup.string().required('Job Title is required'),
        description: Yup.string().required('Description is required'),
        requirements: Yup.string().required('Requirements text is required'),
        minSalary: Yup.number().positive(),
        maxSalary: Yup.number().positive().moreThan(Yup.ref('minSalary'), 'Max salary must be greater than min salary'),
        location: Yup.string().required('Location is required'),
        expiryDate: Yup.date().min(new Date(), 'Expiry date must be in the future').required('Expiry Date is required'),
        jobRequirements: Yup.array().of(
            Yup.object({
                degree: Yup.string().required('Degree is required'),
                fieldOfStudy: Yup.string().required('Field is required'),
                minYearOfCompletion: Yup.number().min(1900).max(2100),
                minCGPA: Yup.number().min(0).max(10)
            })
        )
    });

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: formValues,
        validationSchema,
        onSubmit: async (values) => {
            try {
                // Ensure numbers
                const payload = {
                    ...values,
                    minSalary: Number(values.minSalary),
                    maxSalary: Number(values.maxSalary),
                    // Ensure jobRequirements numbers are numbers
                    jobRequirements: values.jobRequirements.map(req => ({
                        ...req,
                        minYearOfCompletion: Number(req.minYearOfCompletion),
                        minCGPA: Number(req.minCGPA)
                    }))
                };

                if (id) {
                    await api.put(`/jobs/${id}`, payload);
                    setAlert({ type: 'success', message: 'Job updated successfully' });
                } else {
                    await api.post('/jobs', payload);
                    setAlert({ type: 'success', message: 'Job posted successfully' });
                    // Optional: redirect to dashboard or job list
                    setTimeout(() => navigate('/recruiter/dashboard'), 1500);
                }
            } catch (error) {
                console.error(error);
                setAlert({ type: 'danger', message: 'Failed to save job. ' + (error.response?.data?.title || error.message) });
            }
        }
    });

    if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;

    return (
        <Container fluid className="py-4">
             <div className="d-flex align-items-center mb-4">
                <Button variant="link" className="p-0 me-3 text-dark" onClick={() => navigate(-1)}>
                    <ArrowLeft size={24} />
                </Button>
                <h2 className="fw-bold mb-0">{id ? 'Edit Job' : 'Post a New Job'}</h2>
            </div>

            {alert && <Alert variant={alert.type} onClose={() => setAlert(null)} dismissible>{alert.message}</Alert>}

            <FormikProvider value={formik}>
                <Form onSubmit={formik.handleSubmit}>
                    <Row className="g-4">
                        <Col lg={8}>
                            <Card className="border-0 shadow-sm mb-4">
                                <Card.Body className="p-4">
                                    <h5 className="mb-4">Job Details</h5>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Job Title</Form.Label>
                                        <Form.Control {...formik.getFieldProps('title')} isInvalid={formik.touched.title && formik.errors.title} />
                                        <Form.Control.Feedback type="invalid">{formik.errors.title}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Row className="mb-3">
                                        <Col md={6}>
                                            <Form.Group>
                                                <Form.Label>Location</Form.Label>
                                                <Form.Control {...formik.getFieldProps('location')} isInvalid={formik.touched.location && formik.errors.location} />
                                                 <Form.Control.Feedback type="invalid">{formik.errors.location}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group>
                                                <Form.Label>Expiry Date</Form.Label>
                                                <Form.Control type="date" {...formik.getFieldProps('expiryDate')} isInvalid={formik.touched.expiryDate && formik.errors.expiryDate} />
                                                 <Form.Control.Feedback type="invalid">{formik.errors.expiryDate}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row className="mb-3">
                                        <Col md={6}>
                                            <Form.Group>
                                                <Form.Label>Min Salary</Form.Label>
                                                <InputGroup>
                                                    <InputGroup.Text>$</InputGroup.Text>
                                                    <Form.Control type="number" {...formik.getFieldProps('minSalary')} isInvalid={formik.touched.minSalary && formik.errors.minSalary} />
                                                </InputGroup>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group>
                                                <Form.Label>Max Salary</Form.Label>
                                                <InputGroup>
                                                    <InputGroup.Text>$</InputGroup.Text>
                                                     <Form.Control type="number" {...formik.getFieldProps('maxSalary')} isInvalid={formik.touched.maxSalary && formik.errors.maxSalary} />
                                                </InputGroup>
                                                 <Form.Control.Feedback type="invalid" className="d-block">{formik.errors.maxSalary}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Job Description</Form.Label>
                                        <Form.Control as="textarea" rows={6} {...formik.getFieldProps('description')} isInvalid={formik.touched.description && formik.errors.description} />
                                         <Form.Control.Feedback type="invalid">{formik.errors.description}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>General Requirements (Text)</Form.Label>
                                        <Form.Control as="textarea" rows={4} {...formik.getFieldProps('requirements')} isInvalid={formik.touched.requirements && formik.errors.requirements} />
                                         <Form.Text className="text-muted">Describe skills and soft skills required.</Form.Text>
                                         <Form.Control.Feedback type="invalid">{formik.errors.requirements}</Form.Control.Feedback>
                                    </Form.Group>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col lg={4}>
                            <Card className="border-0 shadow-sm mb-4">
                                <Card.Body className="p-4">
                                    <h5 className="mb-3">Education Constraints</h5>
                                    <p className="text-muted small">Only candidates matching these rules can apply. Leave empty to allow anyone.</p>
                                    
                                    <FieldArray name="jobRequirements">
                                        {({ push, remove }) => (
                                            <div>
                                                {formik.values.jobRequirements.map((req, index) => (
                                                    <div key={index} className="bg-light p-3 rounded mb-3 position-relative">
                                                        <Button 
                                                            variant="link" 
                                                            className="text-danger position-absolute top-0 end-0 p-1"
                                                            onClick={() => remove(index)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </Button>
                                                        
                                                        <Form.Group className="mb-2">
                                                            <Form.Label className="small">Degree</Form.Label>
                                                            <Form.Control size="sm" {...formik.getFieldProps(`jobRequirements.${index}.degree`)} placeholder="Bachelor" />
                                                        </Form.Group>
                                                        <Form.Group className="mb-2">
                                                            <Form.Label className="small">Field</Form.Label>
                                                            <Form.Control size="sm" {...formik.getFieldProps(`jobRequirements.${index}.fieldOfStudy`)} placeholder="CS" />
                                                        </Form.Group>
                                                        <Row>
                                                            <Col>
                                                                <Form.Group>
                                                                    <Form.Label className="small">Min Year</Form.Label>
                                                                    <Form.Control size="sm" type="number" {...formik.getFieldProps(`jobRequirements.${index}.minYearOfCompletion`)} />
                                                                </Form.Group>
                                                            </Col>
                                                            <Col>
                                                                 <Form.Group>
                                                                    <Form.Label className="small">Min CGPA</Form.Label>
                                                                    <Form.Control size="sm" type="number" step="0.1" {...formik.getFieldProps(`jobRequirements.${index}.minCGPA`)} />
                                                                </Form.Group>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                ))}
                                                <Button variant="outline-primary" size="sm" className="w-100" onClick={() => push({ degree: '', fieldOfStudy: '', minYearOfCompletion: '', minCGPA: '' })}>
                                                    <Plus size={16} className="me-1" /> Add Rule
                                                </Button>
                                            </div>
                                        )}
                                    </FieldArray>
                                </Card.Body>
                            </Card>

                            <div className="d-grid gap-2">
                                <Button type="submit" variant="primary" size="lg">
                                    {id ? 'Update Job' : 'Post Job'}
                                </Button>
                                <Button variant="outline-secondary" onClick={() => navigate(-1)}>Cancel</Button>
                            </div>
                        </Col>
                    </Row>
                </Form>
            </FormikProvider>
        </Container>
    );
};

export default JobPost;
