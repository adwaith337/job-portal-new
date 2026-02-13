using JobPortalAPI.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using JobApplication = JobPortalAPI.Domain.Entities.JobApplication;

namespace JobPortalAPI.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<CandidateProfile> CandidateProfiles { get; set; }
    public DbSet<CompanyProfile> CompanyProfiles { get; set; }
    public DbSet<Education> Educations { get; set; }
    public DbSet<Skill> Skills { get; set; }
    public DbSet<Job> Jobs { get; set; }
    public DbSet<JobRequirement> JobRequirements { get; set; }
    public DbSet<JobApplication> JobApplications { get; set; }
    public DbSet<Interview> Interviews { get; set; }
    public DbSet<MockInterviewQuestion> MockInterviewQuestions { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<ApplicationUser>(entity =>
        {
            entity.HasOne(u => u.CandidateProfile)
                .WithOne(c => c.User)
                .HasForeignKey<CandidateProfile>(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(u => u.CompanyProfile)
                .WithOne(c => c.User)
                .HasForeignKey<CompanyProfile>(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<CandidateProfile>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.HasIndex(c => c.UserId).IsUnique();
            
            entity.HasMany(c => c.Qualifications)
                .WithOne(e => e.CandidateProfile)
                .HasForeignKey(e => e.CandidateProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(c => c.Skills)
                .WithOne(s => s.CandidateProfile)
                .HasForeignKey(s => s.CandidateProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(c => c.Applications)
                .WithOne(a => a.CandidateProfile)
                .HasForeignKey(a => a.CandidateProfileId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<CompanyProfile>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.HasIndex(c => c.UserId).IsUnique();

            entity.HasMany(c => c.Jobs)
                .WithOne(j => j.CompanyProfile)
                .HasForeignKey(j => j.CompanyProfileId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Job>(entity =>
        {
            entity.HasKey(j => j.Id);
            entity.Property(j => j.MinSalary).HasPrecision(18, 2);
            entity.Property(j => j.MaxSalary).HasPrecision(18, 2);

            entity.HasMany(j => j.JobRequirements)
                .WithOne(jr => jr.Job)
                .HasForeignKey(jr => jr.JobId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(j => j.Applications)
                .WithOne(a => a.Job)
                .HasForeignKey(a => a.JobId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<JobApplication>(entity =>
        {
            entity.HasKey(a => a.Id);
            entity.HasIndex(a => new { a.JobId, a.CandidateProfileId }).IsUnique();

            entity.HasOne(a => a.Interview)
                .WithOne(i => i.Application)
                .HasForeignKey<Interview>(i => i.ApplicationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Education>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.CGPA).HasPrecision(3, 2);
        });

        builder.Entity<JobRequirement>(entity =>
        {
            entity.HasKey(jr => jr.Id);
            entity.Property(jr => jr.MinCGPA).HasPrecision(3, 2);
        });

        builder.Entity<Interview>(entity =>
        {
            entity.HasKey(i => i.Id);
        });

        builder.Entity<MockInterviewQuestion>(entity =>
        {
            entity.HasKey(m => m.Id);
        });
    }
}
