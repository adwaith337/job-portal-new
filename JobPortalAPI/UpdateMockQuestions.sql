-- SQL Script to Update Existing Mock Interview Questions with MCQ Data
-- Run this script to populate MCQ fields for existing questions

USE JobPortalDB;
GO

-- Clear existing questions (optional - if you want fresh data)
-- DELETE FROM MockInterviewQuestions;

-- Or Update existing questions with MCQ data
-- Update question 1
UPDATE MockInterviewQuestions
SET OptionA = 'Object-Oriented Programming',
    OptionB = 'Order Of Precedence',
    OptionC = 'Open Operation Protocol',
    OptionD = 'Optimized Output Processing',
    CorrectAnswer = 'A',
    Explanation = 'OOP stands for Object-Oriented Programming, a programming paradigm based on objects containing data and code.'
WHERE Question LIKE '%OOP stand for%'
  OR Question LIKE '%SOLID principles%';

-- For questions that should remain open-ended, we don't update OptionA-D
-- They will stay as NULL

-- Insert new MCQ questions if they don't exist
IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question = 'What does OOP stand for in programming?')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('What does OOP stand for in programming?', 'Technical', 'Easy', 
     'Object-Oriented Programming', 'Order Of Precedence', 'Open Operation Protocol', 'Optimized Output Processing',
     'A', 'OOP stands for Object-Oriented Programming, a programming paradigm based on objects containing data and code.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%NOT a pillar of OOP%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('Which of the following is NOT a pillar of Object-Oriented Programming?', 'Technical', 'Easy', 
     'Encapsulation', 'Inheritance', 'Compilation', 'Polymorphism',
     'C', 'The four pillars of OOP are Encapsulation, Inheritance, Polymorphism, and Abstraction. Compilation is not a pillar of OOP.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%nullable integer%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('What is the correct way to declare a nullable integer in C#?', 'Technical', 'Easy', 
     'int? myNumber;', 'nullable int myNumber;', 'int myNumber = null;', 'Nullable<int> myNumber;',
     'A', 'In C#, you can declare a nullable value type using the ? syntax: int? myNumber; This is shorthand for Nullable<int>.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%HTTP method%idempotent%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('Which HTTP method is idempotent and used to update a resource?', 'Technical', 'Medium', 
     'POST', 'PUT', 'PATCH', 'DELETE',
     'B', 'PUT is idempotent and used for full resource updates. Making the same PUT request multiple times will have the same effect as making it once.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%time complexity of binary search%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('What is the time complexity of binary search?', 'Technical', 'Medium', 
     'O(n)', 'O(log n)', 'O(n log n)', 'O(n²)',
     'B', 'Binary search has O(log n) time complexity because it halves the search space with each comparison.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%prevent a class from being inherited%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('In C#, which keyword is used to prevent a class from being inherited?', 'Technical', 'Easy', 
     'static', 'sealed', 'final', 'private',
     'B', 'The ''sealed'' keyword prevents a class from being inherited. This is the C# equivalent of Java''s ''final'' keyword for classes.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%ACID stand for%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('What does ACID stand for in database transactions?', 'Technical', 'Medium', 
     'Atomicity, Consistency, Isolation, Durability', 'Authentication, Compliance, Integrity, Distribution', 
     'Access, Control, Identity, Data', 'Asynchronous, Concurrent, Independent, Distributed',
     'A', 'ACID stands for Atomicity, Consistency, Isolation, and Durability - the four key properties that guarantee database transaction reliability.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%design pattern%single instance%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('Which design pattern ensures a class has only one instance?', 'Technical', 'Easy', 
     'Factory Pattern', 'Singleton Pattern', 'Observer Pattern', 'Strategy Pattern',
     'B', 'The Singleton Pattern ensures a class has only one instance and provides a global point of access to it.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%default access modifier%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('What is the default access modifier for a class member in C#?', 'Technical', 'Easy', 
     'public', 'protected', 'internal', 'private',
     'D', 'In C#, if no access modifier is specified for a class member, it defaults to ''private''.', 1);
END

IF NOT EXISTS (SELECT 1 FROM MockInterviewQuestions WHERE Question LIKE '%RESTful API%')
BEGIN
    INSERT INTO MockInterviewQuestions (Question, Category, DifficultyLevel, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation, IsActive)
    VALUES 
    ('Which of the following is true about RESTful APIs?', 'Technical', 'Medium', 
     'They must use SOAP protocol', 'They are stateful by default', 'They use standard HTTP methods', 'They require XML format',
     'C', 'RESTful APIs use standard HTTP methods (GET, POST, PUT, DELETE, etc.) and are stateless. They can use JSON or XML.', 1);
END

GO

-- Verify the data
SELECT 
    Id,
    Question,
    Category,
    DifficultyLevel,
    CASE 
        WHEN OptionA IS NOT NULL THEN 'MCQ'
        ELSE 'Open-Ended'
    END AS QuestionType,
    IsActive
FROM MockInterviewQuestions
ORDER BY Category, DifficultyLevel;
