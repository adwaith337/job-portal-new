import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Badge, Spinner, Form } from 'react-bootstrap';
import { HelpCircle, RefreshCw, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../../api/axios';

const QuestionCard = ({ q, index }) => {
    // Robust helper to get property case-insensitively
    const getProp = (obj, key) => {
        if (!obj) return null;
        // 1. Try exact match
        if (obj[key] !== undefined) return obj[key];
        // 2. Try PascalCase
        const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);
        if (obj[pascalKey] !== undefined) return obj[pascalKey];
        // 3. Try case-insensitive scan
        const lowerKey = key.toLowerCase();
        const foundKey = Object.keys(obj).find(k => k.toLowerCase() === lowerKey);
        return foundKey ? obj[foundKey] : null;
    };
    
    // Get fields using robust getter
    const optionA = getProp(q, 'optionA');
    const optionB = getProp(q, 'optionB');
    const optionC = getProp(q, 'optionC');
    const optionD = getProp(q, 'optionD');
    
    const isMCQ = optionA && String(optionA).trim() !== '';
    
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showResult, setShowResult] = useState(false);
    const [showHint, setShowHint] = useState(false);
    
    // Reset state if question object changes
    useEffect(() => {
        setSelectedAnswer(null);
        setShowResult(false);
        setShowHint(false);
    }, [q]);

    const handleOptionSelect = (option) => {
        if (!showResult) {
            setSelectedAnswer(option);
        }
    };

    const submitAnswer = () => {
        setShowResult(true);
    };

    const questionText = getProp(q, 'question') || getProp(q, 'questionText') || getProp(q, 'text');
    const difficulty = getProp(q, 'difficultyLevel') || 'Medium';
    const category = getProp(q, 'category') || 'General';
    const correctAnswer = getProp(q, 'correctAnswer');
    const explanation = getProp(q, 'explanation');
    const sampleAnswer = getProp(q, 'sampleAnswer');

    return (
        <Card className="border-0 shadow-sm mb-3">
            <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h5 className="fw-semi-bold mb-1">Question {index + 1}</h5>
                        <div className="d-flex gap-2 mt-2">
                             <Badge bg={difficulty === 'Easy' ? 'success' : difficulty === 'Hard' ? 'danger' : 'warning'}>
                                 {difficulty}
                             </Badge>
                             <Badge bg="info" text="dark">
                                 {category}
                             </Badge>
                        </div>
                    </div>
                </div>
                
                <p className="lead fs-6 mb-4">{questionText}</p>

                {isMCQ ? (
                    <div className="mcq-section">
                        <div className="d-flex flex-column gap-2 mb-3">
                            {['A', 'B', 'C', 'D'].map((opt) => {
                                // Dynamically get the option text using our robust getter
                                const optionText = getProp(q, `option${opt}`);
                                if (!optionText) return null;
                                
                                const isSelected = selectedAnswer === opt;
                                const isCorrect = opt === correctAnswer;
                                const isWrongSelection = showResult && isSelected && !isCorrect;

                                let borderClass = 'border';
                                let bgClass = 'bg-light';
                                let textClass = 'text-dark';

                                if (showResult) {
                                    if (isCorrect) {
                                        borderClass = 'border-success';
                                        bgClass = 'bg-success-subtle';
                                        textClass = 'text-success-emphasis';
                                    } else if (isSelected) {
                                        borderClass = 'border-danger';
                                        bgClass = 'bg-danger-subtle';
                                        textClass = 'text-danger-emphasis';
                                    }
                                } else if (isSelected) {
                                    borderClass = 'border-primary';
                                    bgClass = 'bg-primary-subtle';
                                    textClass = 'text-primary-emphasis';
                                }

                                return (
                                    <div 
                                        key={opt}
                                        className={`p-3 rounded cursor-pointer d-flex align-items-center justify-content-between ${borderClass} ${bgClass} ${textClass}`}
                                        onClick={() => handleOptionSelect(opt)}
                                        style={{ cursor: showResult ? 'default' : 'pointer', transition: 'all 0.2s' }}
                                    >
                                        <div>
                                            <span className="fw-bold me-2">{opt}.</span>
                                            {optionText}
                                        </div>
                                        {showResult && isCorrect && <CheckCircle size={20} className="text-success" />}
                                        {showResult && isWrongSelection && <XCircle size={20} className="text-danger" />}
                                    </div>
                                );
                            })}
                        </div>
                        
                        {!showResult ? (
                            <Button 
                                onClick={submitAnswer} 
                                disabled={!selectedAnswer} 
                                variant="primary"
                                className="mt-2"
                            >
                                Submit Answer
                            </Button>
                        ) : (
                            explanation && (
                                <div className="mt-3 p-3 bg-light rounded border-start border-4 border-info">
                                    <div className="d-flex align-items-center gap-2 mb-1 text-info-emphasis fw-bold">
                                        <AlertCircle size={16} />
                                        Explanation
                                    </div>
                                    <p className="mb-0 text-muted small">{explanation}</p>
                                </div>
                            )
                        )}
                    </div>
                ) : (
                    <div className="open-ended-section">
                        <Form.Group className="mb-3">
                            <Form.Control as="textarea" rows={3} placeholder="Type your answer here to practice..." />
                        </Form.Group>
                        
                        {showHint ? (
                            <div className="bg-light p-3 rounded">
                                <strong>Sample Answer / Key Points:</strong>
                                <p className="mb-0 mt-1 text-muted">{sampleAnswer || "Think about the STAR method (Situation, Task, Action, Result) when answering this."}</p>
                            </div>
                        ) : (
                            <Button variant="link" className="p-0 text-decoration-none" onClick={() => setShowHint(true)}>
                                Show Hint / Answer
                            </Button>
                        )}
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

const MockInterview = () => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [timerActive, setTimerActive] = useState(false);
    
    // New States for Job Specific Logic
    const [section, setSection] = useState('general'); // 'general' or 'job-specific'
    const [applications, setApplications] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState('');
    const [loadingApps, setLoadingApps] = useState(false);

    useEffect(() => {
        fetchApplications();
    }, []);

    useEffect(() => {
        let interval;
        if (timerActive) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timerActive]);

    const fetchApplications = async () => {
        setLoadingApps(true);
        try {
            const response = await api.get('/applications/my-applications');
            setApplications(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Failed to fetch applications", error);
        } finally {
            setLoadingApps(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const fetchQuestions = async () => {
        setLoading(true);
        setTimerActive(false);
        setElapsedTime(0);
        try {
            const params = { count: 5 };
            
            if (section === 'general') {
                params.scope = 'general';
            } else if (section === 'job-specific') {
                if (!selectedJobId) {
                    alert("Please select a job to practice for.");
                    setLoading(false);
                    return;
                }
                params.jobId = selectedJobId;
            }

            const response = await api.get('/interviews/mock-questions', { params });
            
            // Client-side Filtering safeguard
            let data = response.data;
            if (section === 'job-specific' && data.some(q => q.jobId)) {
                data = data.filter(q => q.jobId == selectedJobId);
            }
            
            setQuestions(data);
            setTimerActive(true);
        } catch (error) {
            console.error("Failed to fetch questions", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSectionChange = (newSection) => {
        setSection(newSection);
        setQuestions([]);
        setTimerActive(false);
        setElapsedTime(0);
        
        // Auto-select first job if available when switching to job-specific
        if (newSection === 'job-specific' && applications.length > 0 && !selectedJobId) {
            const firstJobId = applications[0].jobId || applications[0].job?.id;
            if (firstJobId) setSelectedJobId(firstJobId);
        }
    };

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-1">Mock Interview</h2>
                    <p className="text-muted mb-0">Practice common interview questions to prepare for the real thing.</p>
                </div>
                <div className="d-flex gap-2 align-items-center">
                    {section === 'job-specific' && selectedJobId && (
                         <Badge bg="info" className="p-2">
                             Job Specific Mode
                         </Badge>
                    )}
                    {timerActive && (
                        <Badge bg="light" text="dark" className="d-flex align-items-center gap-2 px-3 py-2 border">
                            <Clock size={16} />
                            <span className="fs-6 font-monospace">{formatTime(elapsedTime)}</span>
                        </Badge>
                    )}
                </div>
            </div>

            {/* Section Selection Tabs */}
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <div className="d-flex gap-2 mb-3">
                        <Button 
                            variant={section === 'general' ? 'primary' : 'light'} 
                            onClick={() => handleSectionChange('general')}
                            className="flex-grow-1"
                        >
                            General Practice
                        </Button>
                        <Button 
                            variant={section === 'job-specific' ? 'primary' : 'light'} 
                            onClick={() => handleSectionChange('job-specific')}
                            className="flex-grow-1"
                        >
                            Job Specific Practice
                        </Button>
                    </div>

                    {section === 'job-specific' && (
                        <div className="bg-light p-3 rounded">
                            <Form.Label className="fw-bold">Select Applied Job to Practice For:</Form.Label>
                            {loadingApps ? (
                                <div className="text-center py-2"><Spinner size="sm" /> Loading applications...</div>
                            ) : applications.length === 0 ? (
                                <Alert variant="warning" className="mb-0">
                                    You haven't applied to any jobs yet. Apply to jobs to unlock specific practice interviews.
                                </Alert>
                            ) : (
                                <Form.Select 
                                    value={selectedJobId} 
                                    onChange={(e) => setSelectedJobId(e.target.value)}
                                >
                                    <option value="">-- Select a Job --</option>
                                    {applications.map(app => (
                                        <option key={app.id} value={app.jobId || app.job?.id}>
                                            {app.jobTitle || app.job?.title} at {app.companyName || app.company || 'Company'}
                                        </option>
                                    ))}
                                </Form.Select>
                            )}
                        </div>
                    )}

                    <div className="d-grid mt-3">
                        <Button 
                            onClick={fetchQuestions} 
                            disabled={loading || (section === 'job-specific' && (!selectedJobId || applications.length === 0))} 
                            size="lg"
                            variant="success"
                            className="d-flex align-items-center justify-content-center gap-2"
                        >
                            {loading ? <Spinner size="sm" /> : <RefreshCw size={20} />}
                            {questions.length > 0 ? 'Get New Questions' : 'Start Practice Session'}
                        </Button>
                    </div>
                </Card.Body>
            </Card>

            {loading && (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-2 text-muted">Generating questions...</p>
                </div>
            )}

            {!loading && questions.length === 0 && !timerActive && section === 'general' && (
                <Card className="text-center py-5 border-0 shadow-sm">
                    <Card.Body>
                        <HelpCircle size={48} className="text-muted mb-3" />
                        <h4>Ready to practice?</h4>
                        <p className="text-muted">Click the button above to generate 5 random general interview questions.</p>
                    </Card.Body>
                </Card>
            )}

            {!loading && questions.length > 0 && (
                <div className="d-flex flex-column gap-3">
                    {questions.map((q, index) => (
                        <QuestionCard key={q.id || index} q={q} index={index} />
                    ))}
                </div>
            )}
        </Container>
    );
};

export default MockInterview;
