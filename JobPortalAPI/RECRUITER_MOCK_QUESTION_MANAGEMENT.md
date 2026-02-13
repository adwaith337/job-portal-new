# ????? Recruiter Mock Question Management - Complete Guide

## ? Feature Added

Recruiters and Admins can now **create, update, delete, and manage** Mock Interview Questions!

---

## ?? What's New

### New Controller: `MockQuestionsController`

Recruiters now have full CRUD access to manage mock interview questions.

**Authorization:** Requires `Recruiter` or `Admin` role

---

## ?? API Endpoints

### 1. Get All Questions

```http
GET /api/mockquestions
Authorization: Bearer {recruiter-token}
```

**Query Parameters:**
- `category` (optional): Filter by category (Technical, Behavioral, HR)
- `difficulty` (optional): Filter by difficulty (Easy, Medium, Hard)

**Response:**
```json
[
  {
    "id": 1,
    "question": "What does OOP stand for?",
    "category": "Technical",
    "difficultyLevel": "Easy",
    "optionA": "Object-Oriented Programming",
    "optionB": "Order Of Precedence",
    "optionC": "Open Operation Protocol",
    "optionD": "Optimized Output Processing",
    "correctAnswer": "A",
    "sampleAnswer": null,
    "explanation": "OOP stands for...",
    "isActive": true
  }
]
```

### 2. Get Single Question

```http
GET /api/mockquestions/{id}
Authorization: Bearer {recruiter-token}
```

**Response:**
```json
{
  "id": 1,
  "question": "What does OOP stand for?",
  "category": "Technical",
  "difficultyLevel": "Easy",
  "optionA": "Object-Oriented Programming",
  "optionB": "Order Of Precedence",
  "optionC": "Open Operation Protocol",
  "optionD": "Optimized Output Processing",
  "correctAnswer": "A",
  "explanation": "OOP stands for...",
  "isActive": true
}
```

### 3. Create Question (MCQ)

```http
POST /api/mockquestions
Authorization: Bearer {recruiter-token}
Content-Type: application/json

{
  "question": "What is polymorphism in OOP?",
  "category": "Technical",
  "difficultyLevel": "Medium",
  "optionA": "Ability of objects to take multiple forms",
  "optionB": "Having multiple classes",
  "optionC": "Creating multiple objects",
  "optionD": "Using multiple inheritance",
  "correctAnswer": "A",
  "explanation": "Polymorphism allows objects of different classes to be treated as objects of a common parent class."
}
```

**Response:**
```json
{
  "id": 21,
  "question": "What is polymorphism in OOP?",
  "category": "Technical",
  "difficultyLevel": "Medium",
  "optionA": "Ability of objects to take multiple forms",
  "optionB": "Having multiple classes",
  "optionC": "Creating multiple objects",
  "optionD": "Using multiple inheritance",
  "correctAnswer": "A",
  "explanation": "Polymorphism allows...",
  "isActive": true
}
```

### 4. Create Question (Open-Ended)

```http
POST /api/mockquestions
Authorization: Bearer {recruiter-token}
Content-Type: application/json

{
  "question": "Describe your experience with Agile methodology",
  "category": "Behavioral",
  "difficultyLevel": "Medium",
  "sampleAnswer": "Discuss sprint planning, daily standups, retrospectives, and how you collaborate with team members in an Agile environment."
}
```

**Note:** For open-ended questions, leave `optionA`, `optionB`, `optionC`, `optionD`, and `correctAnswer` as NULL.

### 5. Update Question

```http
PUT /api/mockquestions/{id}
Authorization: Bearer {recruiter-token}
Content-Type: application/json

{
  "question": "What is polymorphism in OOP? (Updated)",
  "category": "Technical",
  "difficultyLevel": "Medium",
  "optionA": "Ability of objects to take multiple forms",
  "optionB": "Having multiple classes",
  "optionC": "Creating multiple objects",
  "optionD": "Using multiple inheritance",
  "correctAnswer": "A",
  "explanation": "Updated explanation: Polymorphism is one of the four pillars of OOP..."
}
```

### 6. Delete Question

```http
DELETE /api/mockquestions/{id}
Authorization: Bearer {recruiter-token}
```

**Response:**
```json
{
  "message": "Question deleted successfully"
}
```

### 7. Toggle Question Status (Activate/Deactivate)

```http
PATCH /api/mockquestions/{id}/toggle-status
Authorization: Bearer {recruiter-token}
```

**Response:**
```json
{
  "message": "Question deactivated successfully",
  "isActive": false
}
```

### 8. Get Statistics

```http
GET /api/mockquestions/statistics
Authorization: Bearer {recruiter-token}
```

**Response:**
```json
{
  "total": 20,
  "active": 18,
  "inactive": 2,
  "multipleChoice": 10,
  "openEnded": 10,
  "byCategory": [
    { "category": "Technical", "count": 10 },
    { "category": "Behavioral", "count": 5 },
    { "category": "HR", "count": 5 }
  ],
  "byDifficulty": [
    { "difficulty": "Easy", "count": 7 },
    { "difficulty": "Medium", "count": 10 },
    { "difficulty": "Hard", "count": 3 }
  ]
}
```

---

## ?? Frontend Examples

### React - Question Management Dashboard

```jsx
import React, { useState, useEffect } from 'react';

function MockQuestionManagement() {
  const [questions, setQuestions] = useState([]);
  const [filter, setFilter] = useState({ category: '', difficulty: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [filter]);

  const fetchQuestions = async () => {
    const params = new URLSearchParams();
    if (filter.category) params.append('category', filter.category);
    if (filter.difficulty) params.append('difficulty', filter.difficulty);

    const response = await fetch(`/api/mockquestions?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    setQuestions(data);
  };

  const deleteQuestion = async (id) => {
    if (!confirm('Are you sure you want to delete this question?')) return;

    await fetch(`/api/mockquestions/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    fetchQuestions();
  };

  const toggleStatus = async (id) => {
    await fetch(`/api/mockquestions/${id}/toggle-status`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    fetchQuestions();
  };

  return (
    <div className="question-management">
      <div className="header">
        <h2>Mock Interview Questions</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          + Add New Question
        </button>
      </div>

      <div className="filters">
        <select 
          value={filter.category} 
          onChange={(e) => setFilter({ ...filter, category: e.target.value })}
        >
          <option value="">All Categories</option>
          <option value="Technical">Technical</option>
          <option value="Behavioral">Behavioral</option>
          <option value="HR">HR</option>
        </select>

        <select 
          value={filter.difficulty} 
          onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}
        >
          <option value="">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      <div className="questions-list">
        {questions.map(question => (
          <div key={question.id} className="question-card">
            <div className="question-header">
              <h3>{question.question}</h3>
              <div className="badges">
                <span className={`badge ${question.difficultyLevel}`}>
                  {question.difficultyLevel}
                </span>
                <span className="badge category">{question.category}</span>
                <span className={`badge ${question.isActive ? 'active' : 'inactive'}`}>
                  {question.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {question.optionA && (
              <div className="options">
                <p><strong>A:</strong> {question.optionA}</p>
                <p><strong>B:</strong> {question.optionB}</p>
                <p><strong>C:</strong> {question.optionC}</p>
                <p><strong>D:</strong> {question.optionD}</p>
                <p className="correct-answer">
                  <strong>Correct:</strong> {question.correctAnswer}
                </p>
              </div>
            )}

            {question.explanation && (
              <p className="explanation"><strong>Explanation:</strong> {question.explanation}</p>
            )}

            {question.sampleAnswer && (
              <p className="sample-answer"><strong>Sample:</strong> {question.sampleAnswer}</p>
            )}

            <div className="actions">
              <button onClick={() => editQuestion(question)} className="btn-edit">
                Edit
              </button>
              <button onClick={() => toggleStatus(question.id)} className="btn-toggle">
                {question.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button onClick={() => deleteQuestion(question.id)} className="btn-delete">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && <QuestionForm onClose={() => setShowForm(false)} onSuccess={fetchQuestions} />}
    </div>
  );
}
```

### React - Question Form

```jsx
function QuestionForm({ question, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    question: question?.question || '',
    category: question?.category || 'Technical',
    difficultyLevel: question?.difficultyLevel || 'Medium',
    optionA: question?.optionA || '',
    optionB: question?.optionB || '',
    optionC: question?.optionC || '',
    optionD: question?.optionD || '',
    correctAnswer: question?.correctAnswer || '',
    sampleAnswer: question?.sampleAnswer || '',
    explanation: question?.explanation || ''
  });

  const [isMCQ, setIsMCQ] = useState(question?.optionA ? true : false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = question 
      ? `/api/mockquestions/${question.id}` 
      : '/api/mockquestions';
    
    const method = question ? 'PUT' : 'POST';

    const payload = { ...formData };
    
    // Clear MCQ fields if not MCQ
    if (!isMCQ) {
      payload.optionA = null;
      payload.optionB = null;
      payload.optionC = null;
      payload.optionD = null;
      payload.correctAnswer = null;
    }

    await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    onSuccess();
    onClose();
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>{question ? 'Edit' : 'Create'} Question</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Question Type:</label>
            <div>
              <label>
                <input 
                  type="radio" 
                  checked={isMCQ} 
                  onChange={() => setIsMCQ(true)} 
                />
                Multiple Choice
              </label>
              <label>
                <input 
                  type="radio" 
                  checked={!isMCQ} 
                  onChange={() => setIsMCQ(false)} 
                />
                Open-Ended
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Question:</label>
            <textarea 
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              required
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category:</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="Technical">Technical</option>
                <option value="Behavioral">Behavioral</option>
                <option value="HR">HR</option>
              </select>
            </div>

            <div className="form-group">
              <label>Difficulty:</label>
              <select 
                value={formData.difficultyLevel}
                onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
                required
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {isMCQ && (
            <>
              <div className="form-group">
                <label>Option A:</label>
                <input 
                  type="text"
                  value={formData.optionA}
                  onChange={(e) => setFormData({ ...formData, optionA: e.target.value })}
                  required={isMCQ}
                />
              </div>

              <div className="form-group">
                <label>Option B:</label>
                <input 
                  type="text"
                  value={formData.optionB}
                  onChange={(e) => setFormData({ ...formData, optionB: e.target.value })}
                  required={isMCQ}
                />
              </div>

              <div className="form-group">
                <label>Option C:</label>
                <input 
                  type="text"
                  value={formData.optionC}
                  onChange={(e) => setFormData({ ...formData, optionC: e.target.value })}
                  required={isMCQ}
                />
              </div>

              <div className="form-group">
                <label>Option D:</label>
                <input 
                  type="text"
                  value={formData.optionD}
                  onChange={(e) => setFormData({ ...formData, optionD: e.target.value })}
                  required={isMCQ}
                />
              </div>

              <div className="form-group">
                <label>Correct Answer:</label>
                <select 
                  value={formData.correctAnswer}
                  onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                  required={isMCQ}
                >
                  <option value="">Select correct answer</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              <div className="form-group">
                <label>Explanation:</label>
                <textarea 
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  rows={3}
                />
              </div>
            </>
          )}

          {!isMCQ && (
            <div className="form-group">
              <label>Sample Answer:</label>
              <textarea 
                value={formData.sampleAnswer}
                onChange={(e) => setFormData({ ...formData, sampleAnswer: e.target.value })}
                rows={4}
              />
            </div>
          )}

          <div className="form-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {question ? 'Update' : 'Create'} Question
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

---

## ?? Fixing Existing Data

### Option 1: Restart Application (Automatic Re-seed)

The DataSeeder now automatically detects old questions without MCQ data and replaces them:

```bash
# Just restart the application
dotnet run --project JobPortalAPI
```

The seeder will:
1. Check if questions exist
2. If they have no MCQ fields (OptionA is NULL for all), delete them
3. Re-seed with proper MCQ data

### Option 2: Manual SQL Update

Run the provided SQL script:

```bash
# Run UpdateMockQuestions.sql in your SQL Server Management Studio
# Or via command line:
sqlcmd -S localhost -d JobPortalDB -i UpdateMockQuestions.sql
```

### Option 3: Drop and Recreate Database

```bash
dotnet ef database drop --project JobPortalAPI --force
dotnet ef database update --project JobPortalAPI
dotnet run --project JobPortalAPI
```

---

## ? Validation Rules

### Create/Update Question DTOs:

- **Question:** Required, max 1000 characters
- **Category:** Required, max 50 characters (Technical, Behavioral, HR)
- **DifficultyLevel:** Required, max 20 characters (Easy, Medium, Hard)
- **OptionA-D:** Optional, max 500 characters each (required if MCQ)
- **CorrectAnswer:** Optional, must be A, B, C, or D (required if MCQ)
- **SampleAnswer:** Optional, max 2000 characters
- **Explanation:** Optional, max 2000 characters

---

## ?? Use Cases

### 1. Add Technical MCQ

**Recruiter Action:** Create a new MCQ for C# knowledge

```json
POST /api/mockquestions
{
  "question": "What is the difference between 'ref' and 'out' keywords in C#?",
  "category": "Technical",
  "difficultyLevel": "Medium",
  "optionA": "ref requires initialization, out doesn't",
  "optionB": "out requires initialization, ref doesn't",
  "optionC": "They are identical",
  "optionD": "ref is for classes, out is for structs",
  "correctAnswer": "A",
  "explanation": "The 'ref' keyword requires the variable to be initialized before passing, while 'out' doesn't require initialization but must be assigned before the method returns."
}
```

### 2. Add Behavioral Question

```json
POST /api/mockquestions
{
  "question": "Tell me about a time when you had to deal with a difficult team member.",
  "category": "Behavioral",
  "difficultyLevel": "Medium",
  "sampleAnswer": "Use the STAR method: Situation - describe the context, Task - what needed to be done, Action - steps you took to resolve the issue, Result - positive outcome achieved."
}
```

### 3. Update Question

```json
PUT /api/mockquestions/15
{
  "question": "What is dependency injection? (Updated with better explanation)",
  "category": "Technical",
  "difficultyLevel": "Medium",
  "sampleAnswer": "Dependency Injection is a design pattern where dependencies are provided to a class from the outside rather than created within the class. Benefits include: loose coupling, easier testing with mocks, better code maintainability, and adherence to SOLID principles."
}
```

### 4. Deactivate Outdated Question

```http
PATCH /api/mockquestions/5/toggle-status
```

---

## ?? Question Management Best Practices

### For Recruiters:

1. **Keep Questions Updated**
   - Review questions quarterly
   - Update based on industry trends
   - Remove outdated technology questions

2. **Balance Difficulty**
   - Mix of Easy, Medium, Hard questions
   - Appropriate for different experience levels

3. **Diverse Categories**
   - Technical: Framework-specific, algorithms, best practices
   - Behavioral: Teamwork, conflict resolution, leadership
   - HR: Career goals, motivation, company fit

4. **Quality MCQs**
   - Clear, unambiguous questions
   - Distinct answer options
   - Detailed explanations
   - Avoid trick questions

5. **Monitor Usage**
   - Check statistics regularly
   - Identify frequently used questions
   - Rotate questions to avoid pattern recognition

---

## ?? Security

- ? Only **Recruiters** and **Admins** can manage questions
- ? Candidates can only **view/practice** questions
- ? All endpoints require authentication
- ? Role-based authorization enforced

---

## ?? Related Documentation

- **MCQ_FEATURE_GUIDE.md** - Complete MCQ feature documentation
- **USER_CREDENTIALS.md** - Test user accounts
- **API_TESTING_GUIDE.md** - API testing guide

---

## ?? Summary

### What Recruiters Can Do:

- ? View all mock interview questions
- ? Filter by category and difficulty
- ? Create new MCQ questions
- ? Create new open-ended questions
- ? Update existing questions
- ? Delete questions
- ? Activate/Deactivate questions
- ? View question statistics

### Benefits:

- ?? Customize interview preparation for candidates
- ?? Keep questions relevant and up-to-date
- ?? Easy question management
- ?? Track question usage and effectiveness
- ?? Support diverse interview formats

**Recruiters now have full control over the interview preparation content!** ??
