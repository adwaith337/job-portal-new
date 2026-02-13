using JobPortalAPI.Domain.Entities;
using JobPortalAPI.Infrastructure.Data;

namespace JobPortalAPI.Infrastructure.Data;

public static class DataSeeder
{
    public static async Task SeedMockInterviewQuestionsAsync(ApplicationDbContext context)
    {
        // Delete existing questions if they don't have MCQ data
        var existingQuestions = context.MockInterviewQuestions.ToList();
        if (existingQuestions.Any() && existingQuestions.All(q => q.OptionA == null))
        {
            // Old data without MCQ fields, remove it
            context.MockInterviewQuestions.RemoveRange(existingQuestions);
            await context.SaveChangesAsync();
        }
        else if (existingQuestions.Any())
        {
            // Already has MCQ data, skip seeding
            return;
        }

        var questions = new List<MockInterviewQuestion>
        {
            // Multiple Choice Questions - Technical
            new MockInterviewQuestion
            {
                Question = "What does OOP stand for in programming?",
                Category = "Technical",
                DifficultyLevel = "Easy",
                OptionA = "Object-Oriented Programming",
                OptionB = "Order Of Precedence",
                OptionC = "Open Operation Protocol",
                OptionD = "Optimized Output Processing",
                CorrectAnswer = "A",
                Explanation = "OOP stands for Object-Oriented Programming, a programming paradigm based on objects containing data and code."
            },
            new MockInterviewQuestion
            {
                Question = "Which of the following is NOT a pillar of Object-Oriented Programming?",
                Category = "Technical",
                DifficultyLevel = "Easy",
                OptionA = "Encapsulation",
                OptionB = "Inheritance",
                OptionC = "Compilation",
                OptionD = "Polymorphism",
                CorrectAnswer = "C",
                Explanation = "The four pillars of OOP are Encapsulation, Inheritance, Polymorphism, and Abstraction. Compilation is not a pillar of OOP."
            },
            new MockInterviewQuestion
            {
                Question = "What is the correct way to declare a nullable integer in C#?",
                Category = "Technical",
                DifficultyLevel = "Easy",
                OptionA = "int? myNumber;",
                OptionB = "nullable int myNumber;",
                OptionC = "int myNumber = null;",
                OptionD = "Nullable<int> myNumber;",
                CorrectAnswer = "A",
                Explanation = "In C#, you can declare a nullable value type using the ? syntax: int? myNumber; This is shorthand for Nullable<int>."
            },
            new MockInterviewQuestion
            {
                Question = "Which HTTP method is idempotent and used to update a resource?",
                Category = "Technical",
                DifficultyLevel = "Medium",
                OptionA = "POST",
                OptionB = "PUT",
                OptionC = "PATCH",
                OptionD = "DELETE",
                CorrectAnswer = "B",
                Explanation = "PUT is idempotent and used for full resource updates. Making the same PUT request multiple times will have the same effect as making it once."
            },
            new MockInterviewQuestion
            {
                Question = "What is the time complexity of binary search?",
                Category = "Technical",
                DifficultyLevel = "Medium",
                OptionA = "O(n)",
                OptionB = "O(log n)",
                OptionC = "O(n log n)",
                OptionD = "O(n²)",
                CorrectAnswer = "B",
                Explanation = "Binary search has O(log n) time complexity because it halves the search space with each comparison."
            },
            new MockInterviewQuestion
            {
                Question = "In C#, which keyword is used to prevent a class from being inherited?",
                Category = "Technical",
                DifficultyLevel = "Easy",
                OptionA = "static",
                OptionB = "sealed",
                OptionC = "final",
                OptionD = "private",
                CorrectAnswer = "B",
                Explanation = "The 'sealed' keyword prevents a class from being inherited. This is the C# equivalent of Java's 'final' keyword for classes."
            },
            new MockInterviewQuestion
            {
                Question = "What does ACID stand for in database transactions?",
                Category = "Technical",
                DifficultyLevel = "Medium",
                OptionA = "Atomicity, Consistency, Isolation, Durability",
                OptionB = "Authentication, Compliance, Integrity, Distribution",
                OptionC = "Access, Control, Identity, Data",
                OptionD = "Asynchronous, Concurrent, Independent, Distributed",
                CorrectAnswer = "A",
                Explanation = "ACID stands for Atomicity, Consistency, Isolation, and Durability - the four key properties that guarantee database transaction reliability."
            },
            new MockInterviewQuestion
            {
                Question = "Which design pattern ensures a class has only one instance?",
                Category = "Technical",
                DifficultyLevel = "Easy",
                OptionA = "Factory Pattern",
                OptionB = "Singleton Pattern",
                OptionC = "Observer Pattern",
                OptionD = "Strategy Pattern",
                CorrectAnswer = "B",
                Explanation = "The Singleton Pattern ensures a class has only one instance and provides a global point of access to it."
            },
            new MockInterviewQuestion
            {
                Question = "What is the default access modifier for a class member in C#?",
                Category = "Technical",
                DifficultyLevel = "Easy",
                OptionA = "public",
                OptionB = "protected",
                OptionC = "internal",
                OptionD = "private",
                CorrectAnswer = "D",
                Explanation = "In C#, if no access modifier is specified for a class member, it defaults to 'private'."
            },
            new MockInterviewQuestion
            {
                Question = "Which of the following is true about RESTful APIs?",
                Category = "Technical",
                DifficultyLevel = "Medium",
                OptionA = "They must use SOAP protocol",
                OptionB = "They are stateful by default",
                OptionC = "They use standard HTTP methods",
                OptionD = "They require XML format",
                CorrectAnswer = "C",
                Explanation = "RESTful APIs use standard HTTP methods (GET, POST, PUT, DELETE, etc.) and are stateless. They can use JSON or XML."
            },
            
            // Open-ended questions
            new MockInterviewQuestion
            {
                Question = "Tell me about yourself.",
                Category = "HR",
                DifficultyLevel = "Easy",
                SampleAnswer = "Start with your current role, highlight relevant experience, and explain your career goals."
            },
            new MockInterviewQuestion
            {
                Question = "What are your greatest strengths?",
                Category = "HR",
                DifficultyLevel = "Easy",
                SampleAnswer = "Focus on skills relevant to the job and provide specific examples."
            },
            new MockInterviewQuestion
            {
                Question = "Where do you see yourself in 5 years?",
                Category = "HR",
                DifficultyLevel = "Medium",
                SampleAnswer = "Show ambition while aligning with potential career paths at the company."
            },
            new MockInterviewQuestion
            {
                Question = "Why should we hire you?",
                Category = "HR",
                DifficultyLevel = "Medium",
                SampleAnswer = "Combine your skills, experience, and enthusiasm for the role and company."
            },
            new MockInterviewQuestion
            {
                Question = "Describe a challenging situation and how you handled it.",
                Category = "Behavioral",
                DifficultyLevel = "Medium",
                SampleAnswer = "Use the STAR method: Situation, Task, Action, Result."
            },
            new MockInterviewQuestion
            {
                Question = "Explain the SOLID principles in object-oriented programming.",
                Category = "Technical",
                DifficultyLevel = "Medium",
                SampleAnswer = "Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion."
            },
            new MockInterviewQuestion
            {
                Question = "Explain dependency injection and its benefits.",
                Category = "Technical",
                DifficultyLevel = "Medium",
                SampleAnswer = "DI is a design pattern that allows injecting dependencies from outside. Benefits include loose coupling, testability, and maintainability."
            },
            new MockInterviewQuestion
            {
                Question = "Describe a time when you had to learn a new technology quickly.",
                Category = "Behavioral",
                DifficultyLevel = "Medium",
                SampleAnswer = "Use STAR method. Emphasize learning strategy, resources used, and successful outcome."
            },
            new MockInterviewQuestion
            {
                Question = "How do you handle disagreements with team members?",
                Category = "Behavioral",
                DifficultyLevel = "Medium",
                SampleAnswer = "Listen actively, seek to understand their perspective, find common ground, focus on solutions."
            },
            new MockInterviewQuestion
            {
                Question = "How do you ensure code quality in your projects?",
                Category = "Technical",
                DifficultyLevel = "Medium",
                SampleAnswer = "Code reviews, unit tests, SOLID principles, design patterns, static analysis tools, documentation."
            }
        };

        await context.MockInterviewQuestions.AddRangeAsync(questions);
        await context.SaveChangesAsync();
    }
}
