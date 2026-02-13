import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, ListGroup, Badge } from 'react-bootstrap';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Trash2, Plus, Save } from 'lucide-react';
import api from '../../api/axios';

const CandidateProfile = () => {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [skills, setSkills] = useState([]);
    const [educations, setEducations] = useState([]);
    const [alert, setAlert] = useState({ type: '', message: '' });

    // Forms
    const [showSkillForm, setShowSkillForm] = useState(false);
    const [showEduForm, setShowEduForm] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            // Fetch profile, skills, education in parallel
            // Assuming API structure returns nested or we fetch separate
            // For now, let's assume get profile returns everything or we try to hit profile
            const response = await api.get('/candidates/profile');
            setProfile(response.data);
            setSkills(response.data.skills || []);
            setEducations(response.data.educations || []); // Assuming API returns this structure
        } catch (error) {
            console.error("Fetch profile failed", error);
            if (error.response?.status === 404) {
               // No profile exists yet
               setProfile({});
            }
        } finally {
            setLoading(false);
        }
    };

    const profileFormik = useFormik({
        enableReinitialize: true,
        initialValues: {
            fullName: profile?.fullName || '',
            age: profile?.age || '',
            address: profile?.address || '',
            resumeUrl: profile?.resumeUrl || '',
            profilePhotoUrl: profile?.profilePhotoUrl || ''
        },
        validationSchema: Yup.object({
            fullName: Yup.string().required('Full Name is required'),
            age: Yup.number().required('Age is required').min(18, 'Must be at least 18').max(100, 'Must be 100 or less'),
            address: Yup.string().required('Address is required'),
            resumeUrl: Yup.string()
                .trim()
                .transform((curr, orig) => orig === '' ? null : curr)
                .url('Must be a valid URL (start with http:// or https://)')
                .nullable(),
            profilePhotoUrl: Yup.string()
                .trim()
                .transform((curr, orig) => orig === '' ? null : curr)
                .test('valid-image-url', 'Must be a valid URL or Base64 Image', value => {
                    if (!value) return true;
                    // Check if it's a valid http/https URL using Yup's own validator
                    const isUrl = Yup.string().url().isValidSync(value);
                    // Check if it's a valid Data URI (Base64 image)
                    const isDataUri = /^data:image\/(jpeg|png|gif|bmp|webp);base64,/.test(value);
                    return isUrl || isDataUri;
                })
                .nullable()
        }),
        onSubmit: async (values) => {
            try {
                // If profile exists update (PUT), else create (POST)
                if (profile && profile.id) {
                     await api.put('/candidates/profile', values);
                } else {
                     await api.post('/candidates/profile', values);
                }
                setAlert({ type: 'success', message: 'Profile updated successfully!' });
                fetchProfile(); // Refresh
            } catch (error) {
                setAlert({ type: 'danger', message: 'Failed to update profile.' });
            }
        }
    });

    // Simple Skill Add handler
    const handleAddSkill = async (e) => {
        e.preventDefault();
        const skillName = e.target.skillName.value;
        const level = e.target.proficiencyLevel.value;

        if(!skillName) return;

        try {
            await api.post('/candidates/skills', { skillName, proficiencyLevel: level });
            e.target.reset();
            setShowSkillForm(false);
            fetchProfile();
        } catch(err) {
            setAlert({ type: 'danger', message: 'Failed to add skill' });
        }
    };

    const handleDeleteSkill = async (id) => {
         try {
             // Assuming deletion is supported by ID (not exposed in base requirement but good to have)
             // If API doesn't support delete skill by ID, this might need adjustment
             // Placeholder for now
             console.log("Delete skill", id);
         } catch(err) { console.error(err); }
    };

    // Education Add Handler
    const handleAddEducation = async (e) => {
        e.preventDefault();
        const data = {
            degree: e.target.degree.value,
            fieldOfStudy: e.target.fieldOfStudy.value,
            institution: e.target.institution.value,
            yearOfCompletion: parseInt(e.target.year.value),
            cgpa: parseFloat(e.target.cgpa.value)
        };

        try {
            await api.post('/candidates/education', data);
            e.target.reset();
            setShowEduForm(false);
            fetchProfile();
        } catch(err) {
            setAlert({ type: 'danger', message: 'Failed to add education' });
        }
    }


    if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;

    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">My Profile</h2>
            {alert.message && <Alert variant={alert.type} onClose={() => setAlert({type:'', message:''})} dismissible>{alert.message}</Alert>}

            <Row className="g-4">
                <Col lg={8}>
                    {/* Personal Details */}
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Personal Information</h5>
                        </Card.Header>
                        <Card.Body>
                            {/* Profile Photo Display */}
                            <div className="d-flex justify-content-center mb-4">
                                <div style={{ width: '150px', height: '150px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #f8f9fa', boxShadow: '0 0.5rem 1rem rgba(0, 0, 0, 0.15)' }}>
                                    <img 
                                        src={profileFormik.values.profilePhotoUrl || 'https://ui-avatars.com/api/?name=User&background=random'} 
                                        alt="Profile" 
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://ui-avatars.com/api/?name=User&background=random'; }}
                                    />
                                </div>
                            </div>

                            <Form onSubmit={profileFormik.handleSubmit}>
                                <Row className="mb-3">
                                    <Col md={12}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Profile Photo URL</Form.Label>
                                            <Form.Control
                                                type="url"
                                                name="profilePhotoUrl"
                                                placeholder="https://example.com/photo.jpg"
                                                {...profileFormik.getFieldProps('profilePhotoUrl')}
                                                isInvalid={profileFormik.touched.profilePhotoUrl && profileFormik.errors.profilePhotoUrl}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {profileFormik.errors.profilePhotoUrl}
                                            </Form.Control.Feedback>
                                            <Form.Text className="text-muted">
                                                Provide a direct link to your profile image (optional).
                                            </Form.Text>
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <Row className="mb-3">
                                    <Col md={12}>
                                        <Form.Group>
                                            <Form.Label>Full Name</Form.Label>
                                            <Form.Control 
                                                {...profileFormik.getFieldProps('fullName')} 
                                                isInvalid={profileFormik.touched.fullName && profileFormik.errors.fullName}
                                            />
                                            <Form.Control.Feedback type="invalid">{profileFormik.errors.fullName}</Form.Control.Feedback>
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Row className="mb-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>Age</Form.Label>
                                            <Form.Control 
                                                type="number"
                                                {...profileFormik.getFieldProps('age')} 
                                                isInvalid={profileFormik.touched.age && profileFormik.errors.age}
                                            />
                                            <Form.Control.Feedback type="invalid">{profileFormik.errors.age}</Form.Control.Feedback>
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>Address</Form.Label>
                                            <Form.Control 
                                                {...profileFormik.getFieldProps('address')} 
                                                isInvalid={profileFormik.touched.address && profileFormik.errors.address}
                                            />
                                            <Form.Control.Feedback type="invalid">{profileFormik.errors.address}</Form.Control.Feedback>
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Row className="mb-3">
                                    <Col md={12}>
                                        <Form.Group>
                                            <Form.Label>Resume URL (PDF/Link)</Form.Label>
                                            <Form.Control 
                                                {...profileFormik.getFieldProps('resumeUrl')}
                                                placeholder="https://drive.google.com/..."
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <div className="text-end">
                                    <Button type="submit" variant="primary">
                                        <Save size={18} className="me-2" /> Save Changes
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>

                    {/* Education */}
                    <Card className="border-0 shadow-sm mb-4">
                         <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold">Education</h5>
                            <Button variant="outline-primary" size="sm" onClick={() => setShowEduForm(!showEduForm)}>
                                <Plus size={16} /> Add
                            </Button>
                        </Card.Header>
                        <Card.Body>
                            {showEduForm && (
                                <div className="bg-light p-3 rounded mb-3">
                                    <Form onSubmit={handleAddEducation}>
                                        <Row className="g-3">
                                            <Col md={6}><Form.Control name="degree" placeholder="Degree (e.g. Bachelor)" required /></Col>
                                            <Col md={6}><Form.Control name="fieldOfStudy" placeholder="Field (e.g. CS)" required /></Col>
                                            <Col md={12}><Form.Control name="institution" placeholder="University/Institution" required /></Col>
                                            <Col md={6}><Form.Control type="number" name="year" placeholder="Year" required /></Col>
                                            <Col md={6}><Form.Control type="number" step="0.1" name="cgpa" placeholder="CGPA" required /></Col>
                                            <Col md={12} className="text-end">
                                                <Button type="submit" size="sm" variant="success">Save</Button>
                                            </Col>
                                        </Row>
                                    </Form>
                                </div>
                            )}

                            {educations.length === 0 ? (
                                <p className="text-muted text-center">No education added yet.</p>
                            ) : (
                                <ListGroup variant="flush">
                                    {educations.map((edu, idx) => (
                                        <ListGroup.Item key={idx} className="ps-0 pe-0">
                                            <div className="d-flex justify-content-between">
                                                <div>
                                                    <h6 className="mb-0 fw-bold">{edu.degree} in {edu.fieldOfStudy}</h6>
                                                    <p className="text-muted small mb-0">{edu.institution} • {edu.yearOfCompletion}</p>
                                                </div>
                                                <Badge bg="light" text="dark" className="align-self-start border">
                                                    CGPA: {edu.cgpa}
                                                </Badge>
                                            </div>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            )}
                        </Card.Body>
                    </Card>

                    {/* Skills */}
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold">Skills</h5>
                             <Button variant="outline-primary" size="sm" onClick={() => setShowSkillForm(!showSkillForm)}>
                                <Plus size={16} /> Add
                            </Button>
                        </Card.Header>
                        <Card.Body>
                            {showSkillForm && (
                                <div className="bg-light p-3 rounded mb-3">
                                    <Form onSubmit={handleAddSkill} className="d-flex gap-2">
                                        <Form.Control name="skillName" placeholder="Skill Name" required />
                                        <Form.Select name="proficiencyLevel">
                                            <option value="Beginner">Beginner</option>
                                            <option value="Intermediate">Intermediate</option>
                                            <option value="Advanced">Advanced</option>
                                            <option value="Expert">Expert</option>
                                        </Form.Select>
                                        <Button type="submit" size="sm" variant="success">Add</Button>
                                    </Form>
                                </div>
                            )}

                             <div className="d-flex flex-wrap gap-2">
                                {skills.map((skill, idx) => (
                                    <Badge key={idx} bg="light" className="text-dark border px-3 py-2 d-flex align-items-center">
                                        {skill.skillName} <span className="text-muted ms-1 small">({skill.proficiencyLevel})</span>
                                    </Badge>
                                ))}
                                {skills.length === 0 && <span className="text-muted">No skills added.</span>}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="bg-primary text-white border-0 shadow-sm p-3">
                        <Card.Body>
                            <h5>Pro Tip</h5>
                            <p className="small opacity-75">Keep your profile updated. Recruiters search for candidates based on skills and education qualifications specifically.</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CandidateProfile;
