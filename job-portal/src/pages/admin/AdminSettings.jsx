import React from 'react';
import { Container, Card, Form, Button } from 'react-bootstrap';
import { Save } from 'lucide-react';

const AdminSettings = () => {
    return (
        <Container fluid className="py-4">
            <h2 className="fw-bold mb-4">System Settings</h2>
            
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body className="p-4">
                    <h5 className="mb-4">General Configuration</h5>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Site Name</Form.Label>
                            <Form.Control type="text" defaultValue="JobPortal" />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Contact Email</Form.Label>
                            <Form.Control type="email" defaultValue="support@jobportal.com" />
                        </Form.Group>
                        <Form.Group className="mb-4">
                            <Form.Check 
                                type="switch"
                                id="maintenance-mode"
                                label="Maintenance Mode"
                            />
                            <Form.Text className="text-muted">
                                When enabled, only admins can access the site.
                            </Form.Text>
                        </Form.Group>
                        
                        <Button variant="primary">
                            <Save size={18} className="me-2" /> Save Changes
                        </Button>
                    </Form>
                </Card.Body>
            </Card>

             <Card className="border-0 shadow-sm">
                <Card.Body className="p-4">
                    <h5 className="mb-4 text-danger">Danger Zone</h5>
                    <p>Actions here can cause irreversible data loss.</p>
                    <Button variant="outline-danger">Clear System Cache</Button>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default AdminSettings;
