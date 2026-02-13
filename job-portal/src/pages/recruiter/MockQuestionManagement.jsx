import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Form, Modal, Badge, Row, Col, Table, Alert } from 'react-bootstrap';
import { Plus, Edit, Trash2, CheckCircle, XCircle, AlertCircle, HelpCircle } from 'lucide-react';
import api from '../../api/axios';

const MockQuestionManagement = () => {
    const [questions, setQuestions] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ category: '', difficulty: '' });
    
    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [formData, setFormData] = useState({
        question: '',
        category: 'Technical',
        difficultyLevel: 'Medium',
        jobId: '', 
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: '',
        sampleAnswer: '',
        explanation: ''
    });
    const [isMCQ, setIsMCQ] = useState(true);

    useEffect(() => {
        fetchData();
    }, [filters]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.category) params.category = filters.category;
            if (filters.difficulty) params.difficulty = filters.difficulty;
            
            const [questionsRes, jobsRes] = await Promise.all([
                api.get('/mockquestions', { params }),
                api.get('/jobs/my-jobs')
            ]);
            
            setQuestions(questionsRes.data);
            setJobs(jobsRes.data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this question?')) return;
        
        try {
            await api.delete(`/mockquestions/${id}`);
            fetchData();
        } catch (error) {
            console.error("Failed to delete question", error);
            alert("Failed to delete question");
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await api.patch(`/mockquestions/${id}/toggle-status`);
            fetchData();
        } catch (error) {
            console.error("Failed to toggle status", error);
        }
    };

    const openModal = (question = null) => {
        if (question) {
            setEditingQuestion(question);
            const isQuestionMCQ = !!question.optionA;
            setIsMCQ(isQuestionMCQ);
            setFormData({
                question: question.question,
                category: question.category,
                difficultyLevel: question.difficultyLevel,
                jobId: question.jobId || '',
                optionA: question.optionA || '',
                optionB: question.optionB || '',
                optionC: question.optionC || '',
                optionD: question.optionD || '',
                correctAnswer: question.correctAnswer || '',
                sampleAnswer: question.sampleAnswer || '',
                explanation: question.explanation || ''
            });
        } else {
            setEditingQuestion(null);
            setIsMCQ(true);
            setFormData({
                question: '',
                category: 'Technical',
                difficultyLevel: 'Medium',
                jobId: '',
                optionA: '',
                optionB: '',
                optionC: '',
                optionD: '',
                correctAnswer: '',
                sampleAnswer: '',
                explanation: ''
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const payload = { ...formData };
        if (payload.jobId === '') payload.jobId = null; 
        
        if (!isMCQ) {
            payload.optionA = null;
            payload.optionB = null;
            payload.optionC = null;
            payload.optionD = null;
            payload.correctAnswer = null;
        } else {
             // Ensure all MCQ fields are present
             if (!payload.optionA || !payload.optionB || !payload.optionC || !payload.optionD || !payload.correctAnswer) {
                 alert("Please fill in all multiple choice fields");
                 return;
             }
        }

        try {
            if (editingQuestion) {
                await api.put(`/mockquestions/${editingQuestion.id}`, payload);
            } else {
                await api.post('/mockquestions', payload);
            }
            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error("Failed to save question", error);
            alert("Failed to save question");
        }
    };
    
    const getJobTitle = (jobId) => {
        if (!jobId) return null;
        const job = jobs.find(j => j.id === jobId);
        return job ? job.title : 'Unknown Job';
    };

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0">Mock Question Management</h2>
                <Button onClick={() => openModal()} className="d-flex align-items-center gap-2">
                    <Plus size={20} /> Add Question
                </Button>
            </div>

            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <Row className="g-3">
                        <Col md={3}>
                            <Form.Select 
                                value={filters.category} 
                                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                            >
                                <option value="">All Categories</option>
                                <option value="Technical">Technical</option>
                                <option value="Behavioral">Behavioral</option>
                                <option value="HR">HR</option>
                            </Form.Select>
                        </Col>
                        <Col md={3}>
                            <Form.Select 
                                value={filters.difficulty} 
                                onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
                            >
                                <option value="">All Difficulties</option>
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <div className="d-flex flex-column gap-3">
                {questions.map(q => (
                    <Card key={q.id} className="border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                                <div>
                                    <h5 className="fw-semi-bold">{q.question}</h5>
                                    <div className="d-flex gap-2 mb-2">
                                        <Badge bg={q.category === 'Technical' ? 'info' : q.category === 'Behavioral' ? 'primary' : 'secondary'} text="white">{q.category}</Badge>
                                        <Badge bg={q.difficultyLevel === 'Easy' ? 'success' : q.difficultyLevel === 'Hard' ? 'danger' : 'warning'}>
                                            {q.difficultyLevel}
                                        </Badge>
                                        <Badge bg={q.isActive ? 'success' : 'secondary'} className="bg-opacity-75">
                                            {q.isActive ? 'Active' : 'Inactive'}
                                        </Badge>
                                        <Badge bg={q.optionA ? 'primary' : 'secondary'}>
                                            {q.optionA ? 'Multiple Choice' : 'Open Ended'}
                                        </Badge>
                                        {q.jobId && (
                                            <Badge bg="dark" text="light" className="d-flex align-items-center gap-1">
                                                Job: {getJobTitle(q.jobId)}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                                <div className="d-flex gap-2">
                                    <Button variant="outline-primary" size="sm" onClick={() => openModal(q)}>
                                        <Edit size={16} />
                                    </Button>
                                    <Button 
                                        variant={q.isActive ? "outline-warning" : "outline-success"} 
                                        size="sm" 
                                        onClick={() => handleToggleStatus(q.id)}
                                        title={q.isActive ? "Deactivate" : "Activate"}
                                    >
                                        {q.isActive ? <XCircle size={16} /> : <CheckCircle size={16} />}
                                    </Button>
                                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(q.id)}>
                                        <Trash2 size={16} />
                                    </Button>
                                    
                                </div>
                            </div>

                            {q.optionA && (
                                <div className="bg-light p-3 rounded mb-2">
                                    <Row>
                                        <Col md={6}><strong>A:</strong> {q.optionA}</Col>
                                        <Col md={6}><strong>B:</strong> {q.optionB}</Col>
                                        <Col md={6}><strong>C:</strong> {q.optionC}</Col>
                                        <Col md={6}><strong>D:</strong> {q.optionD}</Col>
                                    </Row>
                                    <div className="mt-2 text-primary"><strong>Correct Answer:</strong> {q.correctAnswer}</div>
                                </div>
                            )}

                            {(q.explanation || q.sampleAnswer) && (
                                <div className="text-muted small mt-2">
                                    {q.explanation && <div><strong>Explanation:</strong> {q.explanation}</div>}
                                    {q.sampleAnswer && <div><strong>Sample Answer:</strong> {q.sampleAnswer}</div>}
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                ))}
                
                {!loading && questions.length === 0 && (
                     <div className="text-center py-5">
                        <HelpCircle size={48} className="text-muted mb-3" />
                        <p className="text-muted">No questions found matching your filters.</p>
                     </div>
                )}
            </div>

            {/* Questions Form Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{editingQuestion ? 'Edit Question' : 'Add New Question'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Question Type</Form.Label>
                            <div>
                                <Form.Check
                                    inline
                                    type="radio"
                                    label="Multiple Choice"
                                    name="questionType"
                                    checked={isMCQ}
                                    onChange={() => setIsMCQ(true)}
                                />
                                <Form.Check
                                    inline
                                    type="radio"
                                    label="Open Ended"
                                    name="questionType"
                                    checked={!isMCQ}
                                    onChange={() => setIsMCQ(false)}
                                />
                            </div>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Question Text</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={2}
                                value={formData.question}
                                onChange={e => setFormData({...formData, question: e.target.value})}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Associated Job (Optional)</Form.Label>
                            <Form.Select
                                value={formData.jobId}
                                onChange={e => setFormData({...formData, jobId: e.target.value})}
                            >
                                <option value="">-- General Question (Available to all) --</option>
                                {jobs.map(job => (
                                    <option key={job.id} value={job.id}>
                                        {job.title}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Text className="text-muted">
                                Select a job to make this question exclusive to candidates applying for it.
                            </Form.Text>
                        </Form.Group>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Category</Form.Label>
                                    <Form.Select
                                        value={formData.category}
                                        onChange={e => setFormData({...formData, category: e.target.value})}
                                    >
                                        <option value="Technical">Technical</option>
                                        <option value="Behavioral">Behavioral</option>
                                        <option value="HR">HR</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Difficulty</Form.Label>
                                    <Form.Select
                                        value={formData.difficultyLevel}
                                        onChange={e => setFormData({...formData, difficultyLevel: e.target.value})}
                                    >
                                        <option value="Easy">Easy</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Hard">Hard</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        {isMCQ ? (
                            <>
                                <Row className="mb-2">
                                    <Col md={6}>
                                        <Form.Group className="mb-2">
                                            <Form.Label>Option A</Form.Label>
                                            <Form.Control
                                                type="text"
                                                value={formData.optionA}
                                                onChange={e => setFormData({...formData, optionA: e.target.value})}
                                                required={isMCQ}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-2">
                                            <Form.Label>Option B</Form.Label>
                                            <Form.Control
                                                type="text"
                                                value={formData.optionB}
                                                onChange={e => setFormData({...formData, optionB: e.target.value})}
                                                required={isMCQ}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-2">
                                            <Form.Label>Option C</Form.Label>
                                            <Form.Control
                                                type="text"
                                                value={formData.optionC}
                                                onChange={e => setFormData({...formData, optionC: e.target.value})}
                                                required={isMCQ}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-2">
                                            <Form.Label>Option D</Form.Label>
                                            <Form.Control
                                                type="text"
                                                value={formData.optionD}
                                                onChange={e => setFormData({...formData, optionD: e.target.value})}
                                                required={isMCQ}
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <Form.Group className="mb-3">
                                    <Form.Label>Correct Answer</Form.Label>
                                    <Form.Select
                                        value={formData.correctAnswer}
                                        onChange={e => setFormData({...formData, correctAnswer: e.target.value})}
                                        required={isMCQ}
                                    >
                                        <option value="">Select Option</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                    </Form.Select>
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Explanation</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        value={formData.explanation}
                                        onChange={e => setFormData({...formData, explanation: e.target.value})}
                                    />
                                </Form.Group>
                            </>
                        ) : (
                            <Form.Group className="mb-3">
                                <Form.Label>Sample Answer / Key Points</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={4}
                                    value={formData.sampleAnswer}
                                    onChange={e => setFormData({...formData, sampleAnswer: e.target.value})}
                                />
                            </Form.Group>
                        )}

                        <div className="d-flex justify-content-end gap-2">
                            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button variant="primary" type="submit">save Question</Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default MockQuestionManagement;