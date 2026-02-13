# ?? Quick Reference - Sample Data Overview

## ?? ADMIN LOGIN
```
?? Email:    admin@jobportal.com
?? Password: Admin@123456
```

---

## ?? COMPANIES & RECRUITERS

### 1?? Tech Corp Inc.
**Recruiter Login:**
- ?? `hr@techcorp.com`
- ?? `Recruiter@123456`

**Jobs Posted:**
- ?? Senior .NET Developer - $90K-$130K - Remote
- ?? Lead Software Architect - $150K-$200K - Hybrid

---

### 2?? InnovateSoft Solutions
**Recruiter Login:**
- ?? `hr@innovatesoft.com`
- ?? `Recruiter@123456`

**Jobs Posted:**
- ?? Full Stack Developer - $75K-$110K - On-site
- ?? Machine Learning Engineer - $100K-$145K - Remote

---

### 3?? StartupZone
**Recruiter Login:**
- ?? `hr@startupzone.com`
- ?? `Recruiter@123456`

**Jobs Posted:**
- ?? Junior Software Developer - $60K-$80K - On-site
- ?? DevOps Engineer - $85K-$120K - Hybrid

---

## ?? CANDIDATES

### ?? John Doe
- ?? `john.doe@email.com` | ?? `Candidate@123456`
- ?? Bachelor's + Master's in CS (Stanford, MIT)
- ?? C#, ASP.NET Core, SQL Server, Azure
- ?? Applications: 2 | Status: Shortlisted + Interview Scheduled

### ?? Jane Smith
- ?? `jane.smith@email.com` | ?? `Candidate@123456`
- ?? Bachelor's in IT (University of Texas)
- ?? JavaScript, React, Node.js
- ?? Applications: 1 | Status: Shortlisted

### ?? Mike Johnson
- ?? `mike.johnson@email.com` | ?? `Candidate@123456`
- ?? Bachelor's in CS + Master's in Data Science
- ?? Python, Machine Learning, TensorFlow
- ?? Applications: 1 | Status: Applied

### ?? Sarah Williams
- ?? `sarah.williams@email.com` | ?? `Candidate@123456`
- ?? Bachelor's in CS (Columbia University)
- ?? Java, Spring Boot, Docker
- ?? Applications: 1 | Status: Applied

### ?? David Brown
- ?? `david.brown@email.com` | ?? `Candidate@123456`
- ?? Bachelor's + PhD in AI (Harvard, Stanford)
- ?? C#, System Design, Microservices, Kubernetes
- ?? Applications: 2 | Status: 1 Accepted ?, 1 Rejected ?

---

## ?? DATABASE SUMMARY

| Entity | Count |
|--------|-------|
| ?? Users | 9 (1 Admin, 3 Recruiters, 5 Candidates) |
| ?? Companies | 3 |
| ?? Jobs | 6 |
| ?? Applications | 7 |
| ?? Interviews | 2 (Scheduled) |
| ?? Education Records | 8 |
| ?? Skills | 18 |
| ? Mock Questions | 20 |

---

## ?? Quick Test Flow

### For Recruiters:
1. Login ? View Jobs ? Check Applications ? Shortlist ? Schedule Interview

### For Candidates:
1. Login ? View Profile ? Browse Eligible Jobs ? Apply ? Track Status

### For Admin:
1. Login ? View Users ? Manage Accounts ? View Analytics

---

## ?? Application Status Examples

| Candidate | Job | Status |
|-----------|-----|--------|
| John Doe | Senior .NET Dev | ?? Shortlisted |
| John Doe | Lead Architect | ?? Interview Scheduled |
| Jane Smith | Full Stack Dev | ?? Shortlisted |
| Mike Johnson | ML Engineer | ?? Applied |
| Sarah Williams | Junior Dev | ?? Applied |
| David Brown | Lead Architect | ? Accepted |
| David Brown | Senior .NET Dev | ? Rejected |

---

## ?? Testing Tips

? **All passwords follow the pattern:** `{Role}@123456`

? **Business Rules in Action:**
- Qualification matching works (John can apply, others can't for certain jobs)
- Interview scheduling only for shortlisted candidates
- One application per job per candidate

? **Sample Workflows:**
- Complete recruiter flow with Tech Corp jobs
- Candidate application journey with John Doe
- Admin user management

---

## ?? Useful Endpoints

```
Auth:    POST /api/auth/login
Jobs:    GET  /api/jobs
Apply:   POST /api/applications
Profile: GET  /api/candidates/profile
Admin:   GET  /api/admin/users
```

---

**?? For detailed credentials and testing scenarios, see:**
`SAMPLE_DATA_CREDENTIALS.md`

**?? Start the app and login with any account above!**
