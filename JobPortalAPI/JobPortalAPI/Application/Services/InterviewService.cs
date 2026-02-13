using JobPortalAPI.Application.DTOs.Interview;
using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;
using JobApplication = JobPortalAPI.Domain.Entities.JobApplication;

namespace JobPortalAPI.Application.Services;

public class InterviewService : IInterviewService
{
    private readonly IUnitOfWork _unitOfWork;

    public InterviewService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<InterviewDto> ScheduleInterviewAsync(string recruiterId, ScheduleInterviewDto scheduleDto)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            throw new InvalidOperationException("Company profile not found");
        }

        var application = await _unitOfWork.Repository<JobApplication>()
            .GetByIdAsync(scheduleDto.ApplicationId);

        if (application == null)
        {
            throw new InvalidOperationException("Application not found");
        }

        if (application.Status != ApplicationStatus.Shortlisted)
        {
            throw new InvalidOperationException("Interviews can only be scheduled for shortlisted candidates");
        }

        var job = await _unitOfWork.Repository<Job>()
            .FirstOrDefaultAsync(j => j.Id == application.JobId && j.CompanyProfileId == companyProfile.Id);

        if (job == null)
        {
            throw new InvalidOperationException("Access denied - you can only schedule interviews for your own job applications");
        }

        var existingInterview = await _unitOfWork.Repository<Interview>()
            .FirstOrDefaultAsync(i => i.ApplicationId == scheduleDto.ApplicationId);

        if (existingInterview != null)
        {
            throw new InvalidOperationException("Interview already scheduled for this application");
        }

        var interview = new Interview
        {
            ApplicationId = scheduleDto.ApplicationId,
            ScheduledTime = scheduleDto.ScheduledTime,
            MeetingLink = scheduleDto.MeetingLink,
            Type = scheduleDto.Type,
            Status = InterviewStatus.Scheduled
        };

        await _unitOfWork.Repository<Interview>().AddAsync(interview);

        application.Status = ApplicationStatus.InterviewScheduled;
        _unitOfWork.Repository<JobApplication>().Update(application);

        await _unitOfWork.SaveChangesAsync();

        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .GetByIdAsync(application.CandidateProfileId);

        return new InterviewDto
        {
            Id = interview.Id,
            ApplicationId = interview.ApplicationId,
            JobTitle = job.Title,
            CandidateName = candidateProfile?.FullName ?? "Unknown",
            ScheduledTime = interview.ScheduledTime,
            MeetingLink = interview.MeetingLink,
            Feedback = interview.Feedback,
            Type = interview.Type,
            Status = interview.Status
        };
    }

    public async Task<InterviewDto> UpdateInterviewAsync(int interviewId, string recruiterId, UpdateInterviewDto updateDto)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            throw new InvalidOperationException("Company profile not found");
        }

        var interview = await _unitOfWork.Repository<Interview>().GetByIdAsync(interviewId);
        if (interview == null)
        {
            throw new InvalidOperationException("Interview not found");
        }

        var application = await _unitOfWork.Repository<JobApplication>()
            .GetByIdAsync(interview.ApplicationId);

        if (application == null)
        {
            throw new InvalidOperationException("Associated application not found");
        }

        var job = await _unitOfWork.Repository<Job>()
            .FirstOrDefaultAsync(j => j.Id == application.JobId && j.CompanyProfileId == companyProfile.Id);

        if (job == null)
        {
            throw new InvalidOperationException("Access denied");
        }

        interview.ScheduledTime = updateDto.ScheduledTime;
        interview.MeetingLink = updateDto.MeetingLink;
        interview.Feedback = updateDto.Feedback;
        interview.Status = updateDto.Status;

        _unitOfWork.Repository<Interview>().Update(interview);
        await _unitOfWork.SaveChangesAsync();

        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .GetByIdAsync(application.CandidateProfileId);

        return new InterviewDto
        {
            Id = interview.Id,
            ApplicationId = interview.ApplicationId,
            JobTitle = job.Title,
            CandidateName = candidateProfile?.FullName ?? "Unknown",
            ScheduledTime = interview.ScheduledTime,
            MeetingLink = interview.MeetingLink,
            Feedback = interview.Feedback,
            Type = interview.Type,
            Status = interview.Status
        };
    }

    public async Task<IEnumerable<InterviewDto>> GetInterviewsByRecruiterAsync(string recruiterId)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            return Enumerable.Empty<InterviewDto>();
        }

        var jobs = await _unitOfWork.Repository<Job>()
            .FindAsync(j => j.CompanyProfileId == companyProfile.Id);

        var result = new List<InterviewDto>();

        foreach (var job in jobs)
        {
            var applications = await _unitOfWork.Repository<JobApplication>()
                .FindAsync(a => a.JobId == job.Id);

            foreach (var app in applications)
            {
                var interview = await _unitOfWork.Repository<Interview>()
                    .FirstOrDefaultAsync(i => i.ApplicationId == app.Id);

                if (interview != null)
                {
                    var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
                        .GetByIdAsync(app.CandidateProfileId);

                    result.Add(new InterviewDto
                    {
                        Id = interview.Id,
                        ApplicationId = interview.ApplicationId,
                        JobTitle = job.Title,
                        CandidateName = candidateProfile?.FullName ?? "Unknown",
                        ScheduledTime = interview.ScheduledTime,
                        MeetingLink = interview.MeetingLink,
                        Feedback = interview.Feedback,
                        Type = interview.Type,
                        Status = interview.Status
                    });
                }
            }
        }

        return result;
    }

    public async Task<IEnumerable<InterviewDto>> GetInterviewsByCandidateAsync(string userId)
    {
        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (candidateProfile == null)
        {
            return Enumerable.Empty<InterviewDto>();
        }

        var applications = await _unitOfWork.Repository<JobApplication>()
            .FindAsync(a => a.CandidateProfileId == candidateProfile.Id);

        var result = new List<InterviewDto>();

        foreach (var app in applications)
        {
            var interview = await _unitOfWork.Repository<Interview>()
                .FirstOrDefaultAsync(i => i.ApplicationId == app.Id);

            if (interview != null)
            {
                var job = await _unitOfWork.Repository<Job>().GetByIdAsync(app.JobId);

                result.Add(new InterviewDto
                {
                    Id = interview.Id,
                    ApplicationId = interview.ApplicationId,
                    JobTitle = job?.Title ?? "Unknown",
                    CandidateName = candidateProfile.FullName,
                    ScheduledTime = interview.ScheduledTime,
                    MeetingLink = interview.MeetingLink,
                    Feedback = interview.Feedback,
                    Type = interview.Type,
                    Status = interview.Status
                });
            }
        }

        return result;
    }

    public async Task<IEnumerable<MockInterviewQuestionDto>> GetRandomMockQuestionsAsync(int count = 5)
    {
        var allQuestions = await _unitOfWork.Repository<MockInterviewQuestion>()
            .FindAsync(q => q.IsActive);

        var questionsList = allQuestions.ToList();
        var random = new Random();
        var selectedQuestions = questionsList.OrderBy(x => random.Next()).Take(count);

        return selectedQuestions.Select(q => new MockInterviewQuestionDto
        {
            Id = q.Id,
            Question = q.Question,
            Category = q.Category,
            DifficultyLevel = q.DifficultyLevel,
            OptionA = q.OptionA,
            OptionB = q.OptionB,
            OptionC = q.OptionC,
            OptionD = q.OptionD,
            CorrectAnswer = q.CorrectAnswer,
            SampleAnswer = q.SampleAnswer,
            Explanation = q.Explanation
        });
    }
}
