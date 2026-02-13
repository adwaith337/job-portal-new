# Database Migration Guide

## Creating and Applying Migrations

### Step 1: Install EF Core Tools (if not already installed)

```bash
dotnet tool install --global dotnet-ef
```

Or update to latest version:
```bash
dotnet tool update --global dotnet-ef
```

### Step 2: Create Initial Migration

From the solution root directory, run:

```bash
dotnet ef migrations add InitialCreate --project JobPortalAPI
```

This will create a `Migrations` folder with the initial database schema.

### Step 3: Review Generated Migration

Check the generated files in `JobPortalAPI/Migrations/`:
- `XXXXXX_InitialCreate.cs` - Contains Up() and Down() methods
- `ApplicationDbContextModelSnapshot.cs` - Current model snapshot

### Step 4: Apply Migration to Database

```bash
dotnet ef database update --project JobPortalAPI
```

This will:
1. Create the database (if it doesn't exist)
2. Apply all pending migrations
3. Create all tables and relationships
4. Seed roles (Admin, Recruiter, Candidate)
5. Seed mock interview questions

### Step 5: Verify Database Creation

Connect to your database and verify tables exist:
- AspNetUsers
- AspNetRoles
- AspNetUserRoles
- CandidateProfiles
- CompanyProfiles
- Educations
- Skills
- Jobs
- JobRequirements
- JobApplications
- Interviews
- MockInterviewQuestions

## Alternative: Automatic Migration on Startup

The application is configured to automatically apply migrations on startup in `Program.cs`:

```csharp
await context.Database.MigrateAsync();
```

So you can simply run the application, and it will create/update the database automatically!

## Common Migration Commands

### List All Migrations
```bash
dotnet ef migrations list --project JobPortalAPI
```

### Remove Last Migration (if not applied)
```bash
dotnet ef migrations remove --project JobPortalAPI
```

### Create New Migration (for schema changes)
```bash
dotnet ef migrations add MigrationName --project JobPortalAPI
```

### Rollback to Specific Migration
```bash
dotnet ef database update MigrationName --project JobPortalAPI
```

### Drop Database (careful!)
```bash
dotnet ef database drop --project JobPortalAPI
```

## Connection String Examples

### LocalDB (Default)
```json
"DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=JobPortalDB;Trusted_Connection=true;MultipleActiveResultSets=true;TrustServerCertificate=true"
```

### SQL Server Express
```json
"DefaultConnection": "Server=.\\SQLEXPRESS;Database=JobPortalDB;Trusted_Connection=true;MultipleActiveResultSets=true;TrustServerCertificate=true"
```

### SQL Server with Credentials
```json
"DefaultConnection": "Server=localhost;Database=JobPortalDB;User Id=sa;Password=YourPassword;TrustServerCertificate=true"
```

### Azure SQL Database
```json
"DefaultConnection": "Server=tcp:yourserver.database.windows.net,1433;Database=JobPortalDB;User ID=yourusername;Password=yourpassword;Encrypt=True;TrustServerCertificate=False;"
```

## Troubleshooting

### Error: "Cannot open database"
- Check SQL Server is running
- Verify connection string is correct
- Ensure you have permissions

### Error: "A network-related or instance-specific error"
- SQL Server service might be stopped
- Check firewall settings
- Verify server name

### Error: "Build failed"
- Ensure all NuGet packages are restored
- Clean and rebuild solution

### Error: "The term 'dotnet-ef' is not recognized"
- Install EF Core tools: `dotnet tool install --global dotnet-ef`
- Restart terminal/command prompt

## Initial Data

After migration, the database will contain:

### Roles (Auto-seeded)
- Admin
- Recruiter
- Candidate

### Mock Interview Questions (Auto-seeded)
- 20 pre-defined questions
- Categories: HR, Technical, Behavioral
- Difficulty levels: Easy, Medium, Hard

## Migration Best Practices

1. **Always review migrations** before applying
2. **Backup production databases** before updating
3. **Test migrations** in development first
4. **Keep migrations small** and focused
5. **Use descriptive names** for migrations
6. **Version control** your migrations
7. **Never modify** applied migrations

## Database Schema Overview

After migration, you'll have:
- **11 Core Tables** (Entities + Identity)
- **5 Identity Tables** (AspNet*)
- **Multiple Indexes** for performance
- **Foreign Key Relationships** with proper cascading
- **Unique Constraints** for data integrity

---

**Ready to migrate!** ??

Just run: `dotnet ef database update --project JobPortalAPI`

Or simply start the application, and migrations will apply automatically!
