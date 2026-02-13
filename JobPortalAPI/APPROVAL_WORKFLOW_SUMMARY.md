# ? RECRUITER APPROVAL WORKFLOW - IMPLEMENTATION COMPLETE!

## ?? **Feature Successfully Implemented**

Recruiters now **require admin approval** before posting jobs!

---

## ?? **What Changed:**

### **Database:**
? Added 3 new columns to `CompanyProfiles`:
- `IsApproved` (bool) - Default: `false`
- `ApprovedDate` (DateTime?) - Timestamp when approved
- `ApprovedByUserId` (string?) - Admin who approved

### **Backend API:**
? **5 New Admin Endpoints:**
1. `GET /api/admin/companies/pending` - View pending approvals
2. `GET /api/admin/companies/all` - View all companies
3. `PUT /api/admin/companies/{id}/approve` - Approve company
4. `PUT /api/admin/companies/{id}/reject` - Reject company
5. `DELETE /api/admin/companies/{id}` - Delete company

? **Updated Job Posting:**
- `POST /api/jobs` now checks if `company.IsApproved == true`
- Returns error if not approved: "Your company profile must be approved by an admin before you can post jobs"

? **Updated Company Profile Response:**
- `GET /api/companies/profile` now includes approval status

---

## ?? **How It Works:**

```
1. Recruiter registers ? Creates account ?
2. Recruiter creates company profile ? IsApproved = false ?
3. Admin views pending companies ? Reviews details ??
4. Admin approves company ? IsApproved = true ?
5. Recruiter can now post jobs ? Posts successfully ??
```

---

## ?? **API Examples:**

### **Admin: Get Pending Companies**
```http
GET https://localhost:7234/api/admin/companies/pending
Authorization: Bearer {admin-token}
```

### **Admin: Approve Company**
```http
PUT https://localhost:7234/api/admin/companies/1/approve
Authorization: Bearer {admin-token}
```

### **Recruiter: Check Status**
```http
GET https://localhost:7234/api/companies/profile
Authorization: Bearer {recruiter-token}

Response:
{
  "id": 1,
  "companyName": "My Company",
  "isApproved": false,  ? Pending
  "approvedDate": null,
  "createdDate": "2024-02-13T10:00:00Z"
}
```

### **Recruiter: Try to Post Job (Before Approval)**
```http
POST https://localhost:7234/api/jobs
Authorization: Bearer {recruiter-token}

Response: 400 Bad Request
{
  "message": "Your company profile must be approved by an admin before you can post jobs. Please wait for admin approval."
}
```

---

## ?? **Frontend Implementation:**

### **React: Check Approval Status**
```jsx
const [companyProfile, setCompanyProfile] = useState(null);

useEffect(() => {
  fetchCompanyProfile();
}, []);

// Show warning if not approved
{!companyProfile.isApproved && (
  <div className="alert alert-warning">
    ? Pending Admin Approval
    <p>You cannot post jobs until your company is approved.</p>
  </div>
)}

// Disable button if not approved
<button 
  disabled={!companyProfile.isApproved}
  onClick={postJob}
>
  {companyProfile.isApproved ? 'Post Job' : 'Post Job (Approval Required)'}
</button>
```

### **Admin Dashboard:**
```jsx
const [pendingCompanies, setPendingCompanies] = useState([]);

// Load pending companies
useEffect(() => {
  fetch('/api/admin/companies/pending', {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  .then(res => res.json())
  .then(data => setPendingCompanies(data));
}, []);

// Approve button
<button onClick={() => approveCompany(companyId)}>
  ? Approve
</button>
```

---

## ?? **Complete Documentation:**

See **RECRUITER_APPROVAL_WORKFLOW.md** for:
- ? Complete API reference
- ? Frontend examples (React, Angular, Vue)
- ? CSS styling
- ? Testing guide
- ? Workflow diagrams

---

## ?? **Testing Steps:**

### **1. Test Workflow:**
```bash
# Step 1: Login as new recruiter
POST /api/auth/login
{ "email": "hr@newcompany.com", "password": "Recruiter@123456" }

# Step 2: Create company profile
POST /api/companies/profile
{ "companyName": "New Company", ... }

# Step 3: Try to post job (SHOULD FAIL)
POST /api/jobs
Response: 400 - "must be approved by admin"

# Step 4: Login as admin
POST /api/auth/login
{ "email": "admin@jobportal.com", "password": "Admin@123456" }

# Step 5: View pending companies
GET /api/admin/companies/pending

# Step 6: Approve the company
PUT /api/admin/companies/1/approve

# Step 7: Login as recruiter again
# Step 8: Try to post job (SHOULD SUCCEED)
POST /api/jobs
Response: 201 Created ?
```

---

## ?? **Migration Applied:**

```
Migration: 20260213094511_AddCompanyApprovalWorkflow
? Applied successfully
```

**Database updated with:**
- ? `CompanyProfiles.IsApproved`
- ? `CompanyProfiles.ApprovedDate`
- ? `CompanyProfiles.ApprovedByUserId`

---

## ?? **Benefits:**

? **Quality Control** - Only verified companies can post jobs  
? **Spam Prevention** - Prevents fake job postings  
? **Admin Oversight** - Full control over recruiters  
? **User Trust** - Candidates see only legitimate companies  
? **Audit Trail** - Track who approved and when  

---

## ?? **Next Steps for Frontend:**

1. ? Implement recruiter dashboard with approval status
2. ? Add admin approval management page
3. ? Show pending badge on recruiter UI
4. ? Disable job posting if not approved
5. ? Add notifications when approved

---

## ?? **Support:**

For complete implementation details:
- **Full Documentation:** `RECRUITER_APPROVAL_WORKFLOW.md`
- **API Testing:** Use Swagger UI at `https://localhost:7234/swagger`

---

**?? Recruiter approval workflow is live and ready to use!** ??

**All existing seeded recruiters are automatically unapproved. Use admin login to approve them!**

```bash
# Admin credentials:
Email: admin@jobportal.com
Password: Admin@123456
```
