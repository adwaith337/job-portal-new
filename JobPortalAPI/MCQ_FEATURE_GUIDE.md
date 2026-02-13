# ?? Multiple Choice Mock Interview Questions - Complete Guide

## ? Feature Enhanced

Mock Interview Questions now support **Multiple Choice Questions (MCQ)** format in addition to open-ended questions!

---

## ?? What Changed

### Enhanced Entity: `MockInterviewQuestion`

The entity now supports both **Multiple Choice** and **Open-Ended** question formats:

```csharp
public class MockInterviewQuestion
{
    public int Id { get; set; }
    public string Question { get; set; } = null!;
    public string Category { get; set; } = null!; // Technical, Behavioral, HR
    public string DifficultyLevel { get; set; } = null!; // Easy, Medium, Hard
    
    // Multiple Choice Options (NULL for open-ended questions)
    public string? OptionA { get; set; }
    public string? OptionB { get; set; }
    public string? OptionC { get; set; }
    public string? OptionD { get; set; }
    
    // Correct answer (A, B, C, or D) - NULL for open-ended
    public string? CorrectAnswer { get; set; }
    
    // For open-ended questions or additional context
    public string? SampleAnswer { get; set; }
    
    // Explanation for the correct answer
    public string? Explanation { get; set; }
    
    public bool IsActive { get; set; } = true;
}
```

---

## ?? Database Changes

### New Columns Added:

```sql
ALTER TABLE MockInterviewQuestions ADD OptionA NVARCHAR(MAX) NULL
ALTER TABLE MockInterviewQuestions ADD OptionB NVARCHAR(MAX) NULL
ALTER TABLE MockInterviewQuestions ADD OptionC NVARCHAR(MAX) NULL
ALTER TABLE MockInterviewQuestions ADD OptionD NVARCHAR(MAX) NULL
ALTER TABLE MockInterviewQuestions ADD CorrectAnswer NVARCHAR(10) NULL
ALTER TABLE MockInterviewQuestions ADD Explanation NVARCHAR(MAX) NULL
```

### Apply Migration:

```bash
# Create migration
dotnet ef migrations add AddMultipleChoiceToMockQuestions --project JobPortalAPI

# Apply migration
dotnet ef database update --project JobPortalAPI
```

---

## ?? Sample Data

The seeder now includes **20 questions** - mix of MCQ and open-ended:

### Multiple Choice Questions (10 Technical MCQs):

1. **What does OOP stand for in programming?**
   - A: Object-Oriented Programming ?
   - B: Order Of Precedence
   - C: Open Operation Protocol
   - D: Optimized Output Processing

2. **Which is NOT a pillar of OOP?**
   - A: Encapsulation
   - B: Inheritance
   - C: Compilation ?
   - D: Polymorphism

3. **Correct way to declare nullable int in C#?**
   - A: int? myNumber; ?
   - B: nullable int myNumber;
   - C: int myNumber = null;
   - D: Nullable<int> myNumber;

4. **Which HTTP method is idempotent for updates?**
   - A: POST
   - B: PUT ?
   - C: PATCH
   - D: DELETE

5. **Time complexity of binary search?**
   - A: O(n)
   - B: O(log n) ?
   - C: O(n log n)
   - D: O(n²)

6. **Keyword to prevent inheritance in C#?**
   - A: static
   - B: sealed ?
   - C: final
   - D: private

7. **What does ACID stand for in databases?**
   - A: Atomicity, Consistency, Isolation, Durability ?
   - B: Authentication, Compliance, Integrity, Distribution
   - C: Access, Control, Identity, Data
   - D: Asynchronous, Concurrent, Independent, Distributed

8. **Which pattern ensures single instance?**
   - A: Factory Pattern
   - B: Singleton Pattern ?
   - C: Observer Pattern
   - D: Strategy Pattern

9. **Default access modifier in C#?**
   - A: public
   - B: protected
   - C: internal
   - D: private ?

10. **True about RESTful APIs?**
    - A: Must use SOAP protocol
    - B: Stateful by default
    - C: Use standard HTTP methods ?
    - D: Require XML format

### Open-Ended Questions (10):

- Tell me about yourself (HR - Easy)
- What are your greatest strengths? (HR - Easy)
- Where do you see yourself in 5 years? (HR - Medium)
- Why should we hire you? (HR - Medium)
- Describe a challenging situation (Behavioral - Medium)
- Explain SOLID principles (Technical - Medium)
- Explain dependency injection (Technical - Medium)
- Learn new technology quickly (Behavioral - Medium)
- Handle team disagreements (Behavioral - Medium)
- Ensure code quality (Technical - Medium)

---

## ?? API Usage

### Get Mock Questions (Mixed Format)

```http
GET /api/interviews/mock-questions?count=5
Authorization: Bearer {candidate-token}
```

**Response with Mixed Formats:**

```json
[
  {
    "id": 1,
    "question": "What does OOP stand for in programming?",
    "category": "Technical",
    "difficultyLevel": "Easy",
    "optionA": "Object-Oriented Programming",
    "optionB": "Order Of Precedence",
    "optionC": "Open Operation Protocol",
    "optionD": "Optimized Output Processing",
    "correctAnswer": "A",
    "sampleAnswer": null,
    "explanation": "OOP stands for Object-Oriented Programming, a programming paradigm based on objects containing data and code.",
    "isActive": true
  },
  {
    "id": 11,
    "question": "Tell me about yourself.",
    "category": "HR",
    "difficultyLevel": "Easy",
    "optionA": null,
    "optionB": null,
    "optionC": null,
    "optionD": null,
    "correctAnswer": null,
    "sampleAnswer": "Start with your current role, highlight relevant experience, and explain your career goals.",
    "explanation": null,
    "isActive": true
  }
]
```

### Filter by Category

```http
GET /api/interviews/mock-questions?category=Technical&count=5
Authorization: Bearer {candidate-token}
```

### Filter by Difficulty

```http
GET /api/interviews/mock-questions?difficulty=Easy&count=5
Authorization: Bearer {candidate-token}
```

---

## ?? Frontend Integration

### Detecting Question Type

```javascript
function isMultipleChoice(question) {
  return question.optionA !== null && 
         question.optionB !== null && 
         question.optionC !== null && 
         question.optionD !== null;
}
```

### React Component Example

```jsx
import React, { useState } from 'react';

function MockInterviewQuestion({ question, onAnswer }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const isMultipleChoice = question.optionA !== null;

  const handleSubmit = () => {
    setShowResult(true);
    if (isMultipleChoice) {
      const isCorrect = selectedAnswer === question.correctAnswer;
      onAnswer(isCorrect);
    }
  };

  if (isMultipleChoice) {
    return (
      <div className="mcq-question">
        <h3>{question.question}</h3>
        <div className="difficulty-badge">{question.difficultyLevel}</div>
        <div className="category-badge">{question.category}</div>

        <div className="options">
          {['A', 'B', 'C', 'D'].map(option => {
            const optionText = question[`option${option}`];
            const isCorrect = option === question.correctAnswer;
            const isSelected = option === selectedAnswer;
            
            return (
              <div 
                key={option}
                className={`option ${isSelected ? 'selected' : ''} ${
                  showResult && isCorrect ? 'correct' : ''
                } ${showResult && isSelected && !isCorrect ? 'incorrect' : ''}`}
                onClick={() => !showResult && setSelectedAnswer(option)}
              >
                <span className="option-label">{option}.</span>
                <span className="option-text">{optionText}</span>
                {showResult && isCorrect && <span className="checkmark">?</span>}
                {showResult && isSelected && !isCorrect && <span className="crossmark">?</span>}
              </div>
            );
          })}
        </div>

        {!showResult && (
          <button 
            onClick={handleSubmit} 
            disabled={!selectedAnswer}
            className="submit-btn"
          >
            Submit Answer
          </button>
        )}

        {showResult && question.explanation && (
          <div className="explanation">
            <h4>Explanation:</h4>
            <p>{question.explanation}</p>
          </div>
        )}
      </div>
    );
  }

  // Open-ended question
  return (
    <div className="open-question">
      <h3>{question.question}</h3>
      <div className="difficulty-badge">{question.difficultyLevel}</div>
      <div className="category-badge">{question.category}</div>

      <textarea 
        placeholder="Type your answer here..."
        rows={6}
        className="answer-textarea"
      />

      {question.sampleAnswer && (
        <details className="sample-answer">
          <summary>View Sample Answer</summary>
          <p>{question.sampleAnswer}</p>
        </details>
      )}
    </div>
  );
}

export default MockInterviewQuestion;
```

### CSS Styling Example

```css
.mcq-question {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.options {
  margin: 20px 0;
}

.option {
  padding: 16px;
  margin: 10px 0;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
}

.option:hover {
  border-color: #2196F3;
  background: #f5f5f5;
}

.option.selected {
  border-color: #2196F3;
  background: #E3F2FD;
}

.option.correct {
  border-color: #4CAF50;
  background: #E8F5E9;
}

.option.incorrect {
  border-color: #f44336;
  background: #FFEBEE;
}

.option-label {
  font-weight: bold;
  margin-right: 12px;
  color: #666;
}

.checkmark {
  margin-left: auto;
  color: #4CAF50;
  font-size: 24px;
}

.crossmark {
  margin-left: auto;
  color: #f44336;
  font-size: 24px;
}

.explanation {
  margin-top: 20px;
  padding: 16px;
  background: #FFF3E0;
  border-left: 4px solid #FF9800;
  border-radius: 4px;
}

.difficulty-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  margin-right: 8px;
}

.difficulty-badge.Easy {
  background: #E8F5E9;
  color: #4CAF50;
}

.difficulty-badge.Medium {
  background: #FFF3E0;
  color: #FF9800;
}

.difficulty-badge.Hard {
  background: #FFEBEE;
  color: #f44336;
}

.category-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  background: #E3F2FD;
  color: #2196F3;
}
```

### Angular Component Example

```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';

interface MockQuestion {
  id: number;
  question: string;
  category: string;
  difficultyLevel: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: string;
  sampleAnswer?: string;
  explanation?: string;
}

@Component({
  selector: 'app-mock-question',
  template: `
    <div class="mcq-question" *ngIf="isMultipleChoice">
      <h3>{{ question.question }}</h3>
      <span class="badge" [ngClass]="question.difficultyLevel">
        {{ question.difficultyLevel }}
      </span>
      <span class="badge category">{{ question.category }}</span>

      <div class="options">
        <div 
          *ngFor="let option of options" 
          class="option"
          [ngClass]="{
            'selected': selectedAnswer === option.key,
            'correct': showResult && option.key === question.correctAnswer,
            'incorrect': showResult && selectedAnswer === option.key && option.key !== question.correctAnswer
          }"
          (click)="!showResult && selectAnswer(option.key)"
        >
          <span class="option-label">{{ option.key }}.</span>
          <span class="option-text">{{ option.value }}</span>
          <span *ngIf="showResult && option.key === question.correctAnswer" class="checkmark">?</span>
          <span *ngIf="showResult && selectedAnswer === option.key && option.key !== question.correctAnswer" class="crossmark">?</span>
        </div>
      </div>

      <button 
        *ngIf="!showResult" 
        (click)="submitAnswer()" 
        [disabled]="!selectedAnswer"
        class="btn-submit"
      >
        Submit Answer
      </button>

      <div *ngIf="showResult && question.explanation" class="explanation">
        <h4>Explanation:</h4>
        <p>{{ question.explanation }}</p>
      </div>
    </div>

    <div class="open-question" *ngIf="!isMultipleChoice">
      <h3>{{ question.question }}</h3>
      <span class="badge" [ngClass]="question.difficultyLevel">
        {{ question.difficultyLevel }}
      </span>
      <span class="badge category">{{ question.category }}</span>

      <textarea 
        placeholder="Type your answer here..."
        rows="6"
        [(ngModel)]="userAnswer"
      ></textarea>

      <details *ngIf="question.sampleAnswer">
        <summary>View Sample Answer</summary>
        <p>{{ question.sampleAnswer }}</p>
      </details>
    </div>
  `
})
export class MockQuestionComponent {
  @Input() question!: MockQuestion;
  @Output() answered = new EventEmitter<boolean>();

  selectedAnswer: string | null = null;
  showResult = false;
  userAnswer = '';

  get isMultipleChoice(): boolean {
    return !!(this.question.optionA && this.question.optionB);
  }

  get options() {
    return [
      { key: 'A', value: this.question.optionA },
      { key: 'B', value: this.question.optionB },
      { key: 'C', value: this.question.optionC },
      { key: 'D', value: this.question.optionD }
    ];
  }

  selectAnswer(option: string) {
    this.selectedAnswer = option;
  }

  submitAnswer() {
    this.showResult = true;
    const isCorrect = this.selectedAnswer === this.question.correctAnswer;
    this.answered.emit(isCorrect);
  }
}
```

### Vue Component Example

```vue
<template>
  <div>
    <!-- Multiple Choice Question -->
    <div v-if="isMultipleChoice" class="mcq-question">
      <h3>{{ question.question }}</h3>
      <span :class="`badge ${question.difficultyLevel}`">
        {{ question.difficultyLevel }}
      </span>
      <span class="badge category">{{ question.category }}</span>

      <div class="options">
        <div
          v-for="option in options"
          :key="option.key"
          :class="[
            'option',
            { 'selected': selectedAnswer === option.key },
            { 'correct': showResult && option.key === question.correctAnswer },
            { 'incorrect': showResult && selectedAnswer === option.key && option.key !== question.correctAnswer }
          ]"
          @click="!showResult && selectAnswer(option.key)"
        >
          <span class="option-label">{{ option.key }}.</span>
          <span class="option-text">{{ option.value }}</span>
          <span v-if="showResult && option.key === question.correctAnswer" class="checkmark">?</span>
          <span v-if="showResult && selectedAnswer === option.key && option.key !== question.correctAnswer" class="crossmark">?</span>
        </div>
      </div>

      <button 
        v-if="!showResult"
        @click="submitAnswer"
        :disabled="!selectedAnswer"
        class="btn-submit"
      >
        Submit Answer
      </button>

      <div v-if="showResult && question.explanation" class="explanation">
        <h4>Explanation:</h4>
        <p>{{ question.explanation }}</p>
      </div>
    </div>

    <!-- Open-Ended Question -->
    <div v-else class="open-question">
      <h3>{{ question.question }}</h3>
      <span :class="`badge ${question.difficultyLevel}`">
        {{ question.difficultyLevel }}
      </span>
      <span class="badge category">{{ question.category }}</span>

      <textarea
        v-model="userAnswer"
        placeholder="Type your answer here..."
        rows="6"
      ></textarea>

      <details v-if="question.sampleAnswer">
        <summary>View Sample Answer</summary>
        <p>{{ question.sampleAnswer }}</p>
      </details>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    question: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      selectedAnswer: null,
      showResult: false,
      userAnswer: ''
    }
  },
  computed: {
    isMultipleChoice() {
      return !!(this.question.optionA && this.question.optionB);
    },
    options() {
      return [
        { key: 'A', value: this.question.optionA },
        { key: 'B', value: this.question.optionB },
        { key: 'C', value: this.question.optionC },
        { key: 'D', value: this.question.optionD }
      ];
    }
  },
  methods: {
    selectAnswer(option) {
      this.selectedAnswer = option;
    },
    submitAnswer() {
      this.showResult = true;
      const isCorrect = this.selectedAnswer === this.question.correctAnswer;
      this.$emit('answered', isCorrect);
    }
  }
}
</script>
```

---

## ?? Practice Session Example

### Complete Mock Interview Session (React)

```jsx
import React, { useState, useEffect } from 'react';
import MockInterviewQuestion from './MockInterviewQuestion';

function MockInterviewSession() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    const response = await fetch('/api/interviews/mock-questions?count=10', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    setQuestions(data);
  };

  const handleAnswer = (isCorrect) => {
    if (isCorrect) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCompleted(true);
    }
  };

  if (completed) {
    return (
      <div className="completion-screen">
        <h2>?? Practice Session Complete!</h2>
        <div className="score-card">
          <p>Your Score:</p>
          <h1>{score} / {questions.filter(q => q.optionA).length}</h1>
          <p className="percentage">
            {Math.round((score / questions.filter(q => q.optionA).length) * 100)}%
          </p>
        </div>
        <button onClick={() => window.location.reload()}>
          Start New Session
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return <div className="loading">Loading questions...</div>;
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="mock-interview-session">
      <div className="progress-bar">
        <div 
          className="progress" 
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="question-counter">
        Question {currentIndex + 1} of {questions.length}
      </div>

      <MockInterviewQuestion 
        question={currentQuestion}
        onAnswer={handleAnswer}
      />

      <button 
        onClick={nextQuestion}
        className="next-btn"
      >
        {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish'}
      </button>
    </div>
  );
}

export default MockInterviewSession;
```

---

## ?? Question Statistics

### Database Query Examples

```sql
-- Count questions by type
SELECT 
    CASE 
        WHEN OptionA IS NOT NULL THEN 'Multiple Choice'
        ELSE 'Open-Ended'
    END AS QuestionType,
    COUNT(*) AS Count
FROM MockInterviewQuestions
GROUP BY 
    CASE 
        WHEN OptionA IS NOT NULL THEN 'Multiple Choice'
        ELSE 'Open-Ended'
    END

-- Questions by category and difficulty
SELECT 
    Category,
    DifficultyLevel,
    COUNT(*) AS Count
FROM MockInterviewQuestions
WHERE IsActive = 1
GROUP BY Category, DifficultyLevel
ORDER BY Category, DifficultyLevel

-- Get all MCQ questions
SELECT *
FROM MockInterviewQuestions
WHERE OptionA IS NOT NULL
AND IsActive = 1
```

---

## ?? Best Practices

### For Adding New Questions:

1. **Multiple Choice Questions:**
   - Provide 4 clear, distinct options
   - Ensure only ONE correct answer
   - Add detailed explanation
   - Avoid ambiguous options

2. **Open-Ended Questions:**
   - Provide sample answer as guidance
   - Use STAR method for behavioral questions
   - Include key points to cover

3. **Difficulty Levels:**
   - **Easy:** Basic concepts, definitions
   - **Medium:** Application, problem-solving
   - **Hard:** Complex scenarios, advanced topics

4. **Categories:**
   - **Technical:** Programming, frameworks, architecture
   - **Behavioral:** Teamwork, conflict resolution
   - **HR:** Career goals, strengths, motivation

---

## ?? Migration Steps

### To Apply This Feature:

1. **Create Migration:**
```bash
dotnet ef migrations add AddMultipleChoiceToMockQuestions --project JobPortalAPI
```

2. **Apply Migration:**
```bash
dotnet ef database update --project JobPortalAPI
```

3. **Or Drop and Recreate (if needed):**
```bash
dotnet ef database drop --project JobPortalAPI --force
dotnet ef database update --project JobPortalAPI
```

4. **Restart Application:**
```bash
dotnet run --project JobPortalAPI
```

The seeder will automatically populate 20 questions (10 MCQ + 10 Open-Ended).

---

## ? Testing Checklist

- [ ] MCQ questions display all 4 options
- [ ] Correct answer is marked properly
- [ ] Explanation shows after submission
- [ ] Open-ended questions show sample answer
- [ ] Category and difficulty filters work
- [ ] Random question selection works
- [ ] Score calculation is accurate
- [ ] Session completion works correctly

---

## ?? Related Documentation

- **API_TESTING_GUIDE.md** - Complete API testing
- **USER_CREDENTIALS.md** - Test user accounts
- **HOW_TO_RUN.md** - Setup instructions

---

## ?? Summary

### What's New:
- ? Multiple Choice Questions support
- ? 10 MCQ Technical questions added
- ? 10 Open-ended questions retained
- ? Correct answer validation
- ? Detailed explanations
- ? Mixed question formats in same session

### Benefits:
- ?? Better practice experience
- ?? Objective scoring for MCQs
- ?? Comprehensive interview preparation
- ?? Instant feedback with explanations

**Mock interviews are now more interactive and effective!** ??
