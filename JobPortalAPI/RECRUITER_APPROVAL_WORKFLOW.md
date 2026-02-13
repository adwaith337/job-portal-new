# ????? Recruiter Approval Workflow - Complete Implementation Guide

## ? Feature Implemented

Recruiters must now get **admin approval** before they can post jobs!

---

## ?? How It Works

### **Workflow Overview:**

```
1. Recruiter registers ? Creates account
2. Recruiter creates company profile ? Status: Pending (IsApproved = false)
3. Admin reviews company profile ? Can approve or reject
4. If approved ? Recruiter can post jobs
5. If not approved ? Recruiter CANNOT post jobs (error message shown)
```

---

## ?? Database Changes

### **New Fields in `CompanyProfile`:**

| Field | Type | Description |
|-------|------|-------------|
| `IsApproved` | bool | Default: `false`. Set to `true` by admin |
| `ApprovedDate` | DateTime? | Timestamp when approved |
| `ApprovedByUserId` | string? | Admin user ID who approved |

### **Migration Applied:**
```sql
ALTER TABLE [CompanyProfiles] ADD [IsApproved] bit NOT NULL DEFAULT 0;
ALTER TABLE [CompanyProfiles] ADD [ApprovedDate] datetime2 NULL;
ALTER TABLE [CompanyProfiles] ADD [ApprovedByUserId] nvarchar(max) NULL;
```

---

## ?? Backend API Endpoints

### **For Admins (Manage Company Approvals)**

#### 1. Get Pending Companies
```http
GET /api/admin/companies/pending
Authorization: Bearer {admin-token}
```

**Response:**
```json
[
  {
    "id": 1,
    "companyName": "New Tech Startup",
    "description": "A new technology company",
    "industry": "Technology",
    "website": "https://newtech.com",
    "logoUrl": "https://...",
    "createdDate": "2024-02-13T10:00:00Z",
    "recruiterEmail": "hr@newtech.com",
    "recruiterName": "hr@newtech.com"
  }
]
```

#### 2. Get All Companies (Approved + Pending)
```http
GET /api/admin/companies/all
Authorization: Bearer {admin-token}
```

**Response:**
```json
[
  {
    "id": 1,
    "companyName": "Tech Corp",
    "isApproved": true,
    "approvedDate": "2024-02-10T10:00:00Z",
    "createdDate": "2024-02-09T10:00:00Z"
  },
  {
    "id": 2,
    "companyName": "New Startup",
    "isApproved": false,
    "approvedDate": null,
    "createdDate": "2024-02-13T10:00:00Z"
  }
]
```

#### 3. Approve Company
```http
PUT /api/admin/companies/{companyId}/approve
Authorization: Bearer {admin-token}
```

**Response:**
```json
{
  "message": "Company approved successfully",
  "companyName": "New Tech Startup",
  "approvedDate": "2024-02-13T10:30:00Z"
}
```

#### 4. Reject Company
```http
PUT /api/admin/companies/{companyId}/reject
Authorization: Bearer {admin-token}
```

**Response:**
```json
{
  "message": "Company rejected"
}
```

#### 5. Delete Company
```http
DELETE /api/admin/companies/{companyId}
Authorization: Bearer {admin-token}
```

---

### **For Recruiters (Check Approval Status)**

#### Get My Company Profile
```http
GET /api/companies/profile
Authorization: Bearer {recruiter-token}
```

**Response:**
```json
{
  "id": 1,
  "userId": "recruiter-user-id",
  "companyName": "My Company",
  "description": "Company description",
  "industry": "Technology",
  "isApproved": false,
  "approvedDate": null,
  "createdDate": "2024-02-13T10:00:00Z"
}
```

#### Try to Post Job (Before Approval)
```http
POST /api/jobs
Authorization: Bearer {recruiter-token}
Content-Type: application/json

{
  "title": "Senior Developer",
  "description": "...",
  "minSalary": 80000,
  "maxSalary": 120000,
  "location": "Remote",
  "jobRequirements": []
}
```

**Response (If Not Approved):**
```json
{
  "message": "Your company profile must be approved by an admin before you can post jobs. Please wait for admin approval."
}
```

**HTTP Status:** `400 Bad Request`

---

## ?? Frontend Implementation

### **React Implementation**

#### 1. Check Approval Status Component

```jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function RecruiterDashboard() {
  const [companyProfile, setCompanyProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyProfile();
  }, []);

  const fetchCompanyProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/companies/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCompanyProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  if (!companyProfile) {
    return <CreateCompanyProfile />;
  }

  return (
    <div className="recruiter-dashboard">
      <h1>Recruiter Dashboard</h1>
      
      {/* Approval Status Banner */}
      {!companyProfile.isApproved && (
        <div className="alert alert-warning">
          <h3>? Pending Admin Approval</h3>
          <p>
            Your company profile is pending approval from an administrator.
            You will be able to post jobs once your profile is approved.
          </p>
          <p><strong>Company:</strong> {companyProfile.companyName}</p>
          <p><strong>Submitted:</strong> {new Date(companyProfile.createdDate).toLocaleDateString()}</p>
        </div>
      )}

      {companyProfile.isApproved && (
        <div className="alert alert-success">
          <h3>? Company Approved</h3>
          <p><strong>Approved on:</strong> {new Date(companyProfile.approvedDate).toLocaleDateString()}</p>
          <p>You can now post jobs!</p>
        </div>
      )}

      {/* Show Post Job button only if approved */}
      {companyProfile.isApproved ? (
        <button onClick={() => navigateToPostJob()} className="btn btn-primary">
          + Post New Job
        </button>
      ) : (
        <button disabled className="btn btn-secondary">
          + Post New Job (Approval Required)
        </button>
      )}

      {/* Rest of dashboard */}
    </div>
  );
}

export default RecruiterDashboard;
```

#### 2. Admin Approval Management Component

```jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminCompanyApprovals() {
  const [pendingCompanies, setpendingCompanies] = useState([]);
  const [allCompanies, setAllCompanies] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    const token = localStorage.getItem('token');
    
    try {
      const [pendingRes, allRes] = await Promise.all([
        axios.get('/api/admin/companies/pending', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/admin/companies/all', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setPendingCompanies(pendingRes.data);
      setAllCompanies(allRes.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const handleApprove = async (companyId) => {
    if (!confirm('Approve this company?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/admin/companies/${companyId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Company approved successfully!');
      fetchCompanies(); // Refresh list
    } catch (error) {
      alert('Error approving company: ' + error.response?.data?.message);
    }
  };

  const handleReject = async (companyId) => {
    if (!confirm('Reject this company?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/admin/companies/${companyId}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Company rejected');
      fetchCompanies();
    } catch (error) {
      alert('Error rejecting company: ' + error.response?.data?.message);
    }
  };

  const handleDelete = async (companyId) => {
    if (!confirm('Delete this company? This action cannot be undone.')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/companies/${companyId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Company deleted successfully');
      fetchCompanies();
    } catch (error) {
      alert('Error deleting company: ' + error.response?.data?.message);
    }
  };

  return (
    <div className="admin-approvals">
      <h2>Company Approvals</h2>

      <div className="tabs">
        <button 
          className={activeTab === 'pending' ? 'active' : ''}
          onClick={() => setActiveTab('pending')}
        >
          Pending ({pendingCompanies.length})
        </button>
        <button 
          className={activeTab === 'all' ? 'active' : ''}
          onClick={() => setActiveTab('all')}
        >
          All Companies ({allCompanies.length})
        </button>
      </div>

      {activeTab === 'pending' && (
        <div className="pending-companies">
          <h3>Pending Approvals</h3>
          {pendingCompanies.length === 0 ? (
            <p>No pending approvals</p>
          ) : (
            <div className="company-grid">
              {pendingCompanies.map(company => (
                <div key={company.id} className="company-card pending">
                  <div className="company-header">
                    {company.logoUrl && (
                      <img src={company.logoUrl} alt={company.companyName} className="logo" />
                    )}
                    <h4>{company.companyName}</h4>
                  </div>
                  
                  <div className="company-details">
                    <p><strong>Industry:</strong> {company.industry}</p>
                    <p><strong>Description:</strong> {company.description}</p>
                    <p><strong>Website:</strong> 
                      <a href={company.website} target="_blank" rel="noopener noreferrer">
                        {company.website}
                      </a>
                    </p>
                    <p><strong>Recruiter:</strong> {company.recruiterEmail}</p>
                    <p><strong>Submitted:</strong> {new Date(company.createdDate).toLocaleDateString()}</p>
                  </div>

                  <div className="actions">
                    <button 
                      onClick={() => handleApprove(company.id)}
                      className="btn btn-success"
                    >
                      ? Approve
                    </button>
                    <button 
                      onClick={() => handleReject(company.id)}
                      className="btn btn-warning"
                    >
                      ? Reject
                    </button>
                    <button 
                      onClick={() => handleDelete(company.id)}
                      className="btn btn-danger"
                    >
                      ?? Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'all' && (
        <div className="all-companies">
          <h3>All Companies</h3>
          <table className="companies-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Industry</th>
                <th>Recruiter</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Approved Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allCompanies.map(company => (
                <tr key={company.id}>
                  <td>{company.companyName}</td>
                  <td>{company.industry}</td>
                  <td>{company.recruiterEmail}</td>
                  <td>
                    <span className={`badge ${company.isApproved ? 'success' : 'warning'}`}>
                      {company.isApproved ? '? Approved' : '? Pending'}
                    </span>
                  </td>
                  <td>{new Date(company.createdDate).toLocaleDateString()}</td>
                  <td>
                    {company.approvedDate 
                      ? new Date(company.approvedDate).toLocaleDateString()
                      : '-'
                    }
                  </td>
                  <td>
                    {!company.isApproved && (
                      <button 
                        onClick={() => handleApprove(company.id)}
                        className="btn btn-sm btn-success"
                      >
                        Approve
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(company.id)}
                      className="btn btn-sm btn-danger"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminCompanyApprovals;
```

#### 3. CSS Styling

```css
/* Approval Status Banners */
.alert {
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  border-left: 4px solid;
}

.alert-warning {
  background-color: #fff3cd;
  border-color: #ffc107;
  color: #856404;
}

.alert-success {
  background-color: #d4edda;
  border-color: #28a745;
  color: #155724;
}

.alert h3 {
  margin-top: 0;
  font-size: 1.5rem;
}

/* Company Cards */
.company-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.company-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.company-card.pending {
  border-color: #ffc107;
  background: #fffbf0;
}

.company-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.company-header .logo {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.company-details p {
  margin: 8px 0;
  font-size: 14px;
}

.company-details strong {
  color: #666;
  display: inline-block;
  min-width: 100px;
}

/* Action Buttons */
.actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #218838;
}

.btn-warning {
  background: #ffc107;
  color: #333;
}

.btn-warning:hover:not(:disabled) {
  background: #e0a800;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #c82333;
}

/* Tabs */
.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  border-bottom: 2px solid #e0e0e0;
}

.tabs button {
  padding: 10px 20px;
  border: none;
  background: none;
  cursor: pointer;
  font-weight: 600;
  color: #666;
  border-bottom: 3px solid transparent;
  transition: all 0.3s;
}

.tabs button.active {
  color: #2196F3;
  border-bottom-color: #2196F3;
}

.tabs button:hover {
  color: #2196F3;
}

/* Badge */
.badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.badge.success {
  background: #d4edda;
  color: #155724;
}

.badge.warning {
  background: #fff3cd;
  color: #856404;
}

/* Table */
.companies-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.companies-table th,
.companies-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e0e0e0;
}

.companies-table th {
  background: #f5f5f5;
  font-weight: 600;
  color: #333;
}

.companies-table tr:hover {
  background: #f9f9f9;
}

.companies-table td button {
  margin-right: 5px;
}
```

---

### **Angular Implementation**

#### Service

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

interface CompanyProfile {
  id: number;
  companyName: string;
  isApproved: boolean;
  approvedDate?: string;
  createdDate: string;
  // ... other fields
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'https://localhost:7234/api/admin';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getPendingCompanies(): Observable<CompanyProfile[]> {
    return this.http.get<CompanyProfile[]>(
      `${this.apiUrl}/companies/pending`,
      { headers: this.getHeaders() }
    );
  }

  getAllCompanies(): Observable<CompanyProfile[]> {
    return this.http.get<CompanyProfile[]>(
      `${this.apiUrl}/companies/all`,
      { headers: this.getHeaders() }
    );
  }

  approveCompany(companyId: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/companies/${companyId}/approve`,
      {},
      { headers: this.getHeaders() }
    );
  }

  rejectCompany(companyId: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/companies/${companyId}/reject`,
      {},
      { headers: this.getHeaders() }
    );
  }

  deleteCompany(companyId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/companies/${companyId}`,
      { headers: this.getHeaders() }
    );
  }
}
```

#### Component

```typescript
import { Component, OnInit } from '@angular/core';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-company-approvals',
  templateUrl: './company-approvals.component.html',
  styleUrls: ['./company-approvals.component.css']
})
export class CompanyApprovalsComponent implements OnInit {
  pendingCompanies: any[] = [];
  allCompanies: any[] = [];
  activeTab = 'pending';
  loading = true;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.loading = true;
    
    this.adminService.getPendingCompanies().subscribe({
      next: (data) => {
        this.pendingCompanies = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading pending companies:', err);
        this.loading = false;
      }
    });

    this.adminService.getAllCompanies().subscribe({
      next: (data) => {
        this.allCompanies = data;
      },
      error: (err) => {
        console.error('Error loading all companies:', err);
      }
    });
  }

  approveCompany(companyId: number): void {
    if (!confirm('Approve this company?')) return;

    this.adminService.approveCompany(companyId).subscribe({
      next: () => {
        alert('Company approved successfully!');
        this.loadCompanies();
      },
      error: (err) => {
        alert('Error: ' + err.error.message);
      }
    });
  }

  rejectCompany(companyId: number): void {
    if (!confirm('Reject this company?')) return;

    this.adminService.rejectCompany(companyId).subscribe({
      next: () => {
        alert('Company rejected');
        this.loadCompanies();
      },
      error: (err) => {
        alert('Error: ' + err.error.message);
      }
    });
  }

  deleteCompany(companyId: number): void {
    if (!confirm('Delete this company permanently?')) return;

    this.adminService.deleteCompany(companyId).subscribe({
      next: () => {
        alert('Company deleted');
        this.loadCompanies();
      },
      error: (err) => {
        alert('Error: ' + err.error.message);
      }
    });
  }
}
```

---

### **Vue.js Implementation**

```vue
<template>
  <div class="company-approvals">
    <h2>Company Approvals</h2>

    <div class="tabs">
      <button 
        :class="{ active: activeTab === 'pending' }"
        @click="activeTab = 'pending'"
      >
        Pending ({{ pendingCompanies.length }})
      </button>
      <button 
        :class="{ active: activeTab === 'all' }"
        @click="activeTab = 'all'"
      >
        All Companies ({{ allCompanies.length }})
      </button>
    </div>

    <div v-if="activeTab === 'pending'" class="pending-companies">
      <h3>Pending Approvals</h3>
      <div v-if="pendingCompanies.length === 0">
        <p>No pending approvals</p>
      </div>
      <div v-else class="company-grid">
        <div 
          v-for="company in pendingCompanies" 
          :key="company.id"
          class="company-card pending"
        >
          <div class="company-header">
            <img 
              v-if="company.logoUrl" 
              :src="company.logoUrl" 
              :alt="company.companyName"
              class="logo"
            />
            <h4>{{ company.companyName }}</h4>
          </div>

          <div class="company-details">
            <p><strong>Industry:</strong> {{ company.industry }}</p>
            <p><strong>Description:</strong> {{ company.description }}</p>
            <p><strong>Website:</strong> 
              <a :href="company.website" target="_blank">{{ company.website }}</a>
            </p>
            <p><strong>Recruiter:</strong> {{ company.recruiterEmail }}</p>
            <p><strong>Submitted:</strong> {{ formatDate(company.createdDate) }}</p>
          </div>

          <div class="actions">
            <button @click="approve(company.id)" class="btn btn-success">
              ? Approve
            </button>
            <button @click="reject(company.id)" class="btn btn-warning">
              ? Reject
            </button>
            <button @click="deleteCompany(company.id)" class="btn btn-danger">
              ?? Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      pendingCompanies: [],
      allCompanies: [],
      activeTab: 'pending'
    };
  },
  mounted() {
    this.loadCompanies();
  },
  methods: {
    async loadCompanies() {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [pending, all] = await Promise.all([
          axios.get('/api/admin/companies/pending', { headers }),
          axios.get('/api/admin/companies/all', { headers })
        ]);

        this.pendingCompanies = pending.data;
        this.allCompanies = all.data;
      } catch (error) {
        console.error('Error loading companies:', error);
      }
    },
    async approve(companyId) {
      if (!confirm('Approve this company?')) return;

      try {
        const token = localStorage.getItem('token');
        await axios.put(
          `/api/admin/companies/${companyId}/approve`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert('Company approved!');
        this.loadCompanies();
      } catch (error) {
        alert('Error: ' + error.response?.data?.message);
      }
    },
    async reject(companyId) {
      if (!confirm('Reject this company?')) return;

      try {
        const token = localStorage.getItem('token');
        await axios.put(
          `/api/admin/companies/${companyId}/reject`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert('Company rejected');
        this.loadCompanies();
      } catch (error) {
        alert('Error: ' + error.response?.data?.message);
      }
    },
    async deleteCompany(companyId) {
      if (!confirm('Delete this company?')) return;

      try {
        const token = localStorage.getItem('token');
        await axios.delete(
          `/api/admin/companies/${companyId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert('Company deleted');
        this.loadCompanies();
      } catch (error) {
        alert('Error: ' + error.response?.data?.message);
      }
    },
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString();
    }
  }
};
</script>
```

---

## ?? Testing Guide

### **1. Test as Recruiter (Before Approval)**

```bash
# Login as new recruiter
POST /api/auth/login
{
  "email": "hr@newcompany.com",
  "password": "Recruiter@123456"
}

# Create company profile
POST /api/companies/profile
Authorization: Bearer {token}
{
  "companyName": "New Company",
  "description": "Test company",
  "industry": "Technology",
  "website": "https://newcompany.com"
}

# Try to post job (SHOULD FAIL)
POST /api/jobs
Authorization: Bearer {token}
{
  "title": "Developer",
  "description": "Job description",
  "minSalary": 80000,
  "maxSalary": 120000,
  "location": "Remote",
  "jobRequirements": []
}

# Expected Response:
# 400 Bad Request
# "Your company profile must be approved by an admin before you can post jobs"
```

### **2. Test as Admin (Approve Company)**

```bash
# Login as admin
POST /api/auth/login
{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}

# Get pending companies
GET /api/admin/companies/pending
Authorization: Bearer {admin-token}

# Approve the company
PUT /api/admin/companies/{companyId}/approve
Authorization: Bearer {admin-token}
```

### **3. Test as Recruiter (After Approval)**

```bash
# Try to post job again (SHOULD SUCCEED)
POST /api/jobs
Authorization: Bearer {recruiter-token}
{
  "title": "Senior Developer",
  "description": "Job description",
  "minSalary": 90000,
  "maxSalary": 130000,
  "location": "Remote",
  "jobRequirements": []
}

# Expected: 201 Created
```

---

## ?? Complete Workflow Diagram

```
???????????????????????????????????????????????????????????????
?                    RECRUITER WORKFLOW                        ?
???????????????????????????????????????????????????????????????

1. REGISTER
   ?
   ?
2. CREATE COMPANY PROFILE
   ? (IsApproved = false)
   ?
3. WAITING FOR APPROVAL
   ? (Dashboard shows pending status)
   ?
   ?
4. ADMIN REVIEWS
   ?
   ?? APPROVED ? IsApproved = true, ApprovedDate = now
   ?              ?
   ?         CAN POST JOBS ?
   ?
   ?? REJECTED ? IsApproved = false
                 ?
            CANNOT POST JOBS ?


???????????????????????????????????????????????????????????????
?                     ADMIN WORKFLOW                           ?
???????????????????????????????????????????????????????????????

1. VIEW PENDING COMPANIES
   ? GET /api/admin/companies/pending
   ?
2. REVIEW COMPANY DETAILS
   ? - Company name
   ? - Description
   ? - Industry
   ? - Website
   ? - Recruiter info
   ?
3. MAKE DECISION
   ?
   ?? APPROVE
   ?  ? PUT /api/admin/companies/{id}/approve
   ?  ?
   ?  Company can post jobs
   ?
   ?? REJECT
   ?  ? PUT /api/admin/companies/{id}/reject
   ?  ?
   ?  Company remains unapproved
   ?
   ?? DELETE
      ? DELETE /api/admin/companies/{id}
      ?
      Company profile deleted
```

---

## ? Checklist

### Backend:
- [x] Updated `CompanyProfile` entity with `IsApproved`, `ApprovedDate`, `ApprovedByUserId`
- [x] Created and applied migration
- [x] Updated `JobService.CreateJobAsync` to check approval status
- [x] Added admin endpoints for company approval management
- [x] Updated `CompanyProfileDto` to include approval fields
- [x] Tested API endpoints

### Frontend:
- [ ] Implement recruiter dashboard with approval status banner
- [ ] Disable/Enable job posting button based on approval status
- [ ] Implement admin approval management page
- [ ] Add pending companies list
- [ ] Add approve/reject/delete actions
- [ ] Add visual indicators for approval status
- [ ] Test complete workflow

---

## ?? Summary

**Recruiter Registration ? Company Profile ? Admin Approval ? Post Jobs**

? Recruiters must wait for admin approval  
? Clear error messages when trying to post before approval  
? Admin has full control over company approvals  
? Approval workflow is tracked (date, admin who approved)  
? Frontend examples provided for React, Angular, and Vue  

**The approval workflow is now fully implemented and ready to use!** ??
