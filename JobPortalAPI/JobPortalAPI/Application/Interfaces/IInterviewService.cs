using JobPortalAPI.Application.DTOs.Interview;

namespace JobPortalAPI.Application.Interfaces;

public interface IInterviewService
{
    Task<InterviewDto> ScheduleInterviewAsync(string recruiterId, ScheduleInterviewDto scheduleDto);
    Task<InterviewDto> UpdateInterviewAsync(int interviewId, string recruiterId, UpdateInterviewDto updateDto);
    Task<IEnumerable<InterviewDto>> GetInterviewsByRecruiterAsync(string recruiterId);
    Task<IEnumerable<InterviewDto>> GetInterviewsByCandidateAsync(string userId);
    Task<IEnumerable<MockInterviewQuestionDto>> GetRandomMockQuestionsAsync(int count = 5);
}
