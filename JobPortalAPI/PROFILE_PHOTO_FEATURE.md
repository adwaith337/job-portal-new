# ?? Profile Photo Feature - Complete Guide

## ? Feature Added

Both **Candidates** and **Companies** now have profile photo support!

---

## ?? What Changed

### 1. **Candidate Profile Photo**
- **Field Added:** `ProfilePhotoUrl` to `CandidateProfile` entity
- **Location:** Stores URL to profile photo (can be external URL or file path)
- **Validation:** Optional field - accepts both regular URLs and Base64 Data URIs
- **? NEW:** Now supports `data:image/...;base64,...` format!

### 2. **Company Logo/Photo**
- **Field:** `LogoUrl` (already existed, now enhanced)
- **Location:** Stores URL to company logo/profile picture
- **Validation:** Optional field - accepts both regular URLs and Base64 Data URIs
- **? NEW:** Now supports `data:image/...;base64,...` format!

---

## ?? Database Changes

### Migration Created: `AddProfilePhotoUrlToCandidateProfile`

**New Column:**
```sql
ALTER TABLE CandidateProfiles
ADD ProfilePhotoUrl NVARCHAR(MAX) NULL
```

### Apply Migration:
```bash
dotnet ef database update --project JobPortalAPI
```

---

## ?? Updated Components

### Domain Entities:

#### ? CandidateProfile.cs
```csharp
public class CandidateProfile
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public int Age { get; set; }
    public string Address { get; set; } = null!;
    public string? ProfilePhotoUrl { get; set; }  // ? NEW
    public string? ResumeUrl { get; set; }
    // ...
}
```

#### ? CompanyProfile.cs (unchanged - already has LogoUrl)
```csharp
public class CompanyProfile
{
    // ...
    public string? LogoUrl { get; set; }  // ? Acts as company photo
    // ...
}
```

### DTOs Updated:

#### ? CandidateProfileDto
```csharp
public class CandidateProfileDto
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public int Age { get; set; }
    public string Address { get; set; } = null!;
    public string? ProfilePhotoUrl { get; set; }  // ? NEW
    public string? ResumeUrl { get; set; }
    // ...
}
```

#### ? CreateCandidateProfileDto
```csharp
public class CreateCandidateProfileDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = null!;

    [Required]
    [Range(18, 100)]
    public int Age { get; set; }

    [Required]
    [StringLength(500)]
    public string Address { get; set; } = null!;

    [UrlOrDataUri]  // ? Validates URL or Base64 format
    public string? ProfilePhotoUrl { get; set; }  // ? NEW

    public string? ResumeUrl { get; set; }
}
```

#### ? UpdateCandidateProfileDto
```csharp
public class UpdateCandidateProfileDto
{
    // ... same structure with ProfilePhotoUrl
    [UrlOrDataUri]  // ? Validates URL or Base64 format
    public string? ProfilePhotoUrl { get; set; }  // ? NEW
}
```

### Services Updated:

#### ? CandidateService
- `CreateProfileAsync` - Now accepts and stores ProfilePhotoUrl
- `UpdateProfileAsync` - Now updates ProfilePhotoUrl
- `GetProfileByUserIdAsync` - Now returns ProfilePhotoUrl

---

## ?? Sample Data

Sample users now have profile photos using placeholder services:

### Candidates (using Pravatar - random avatars):
```csharp
John Doe        ? https://i.pravatar.cc/300?img=12
Jane Smith      ? https://i.pravatar.cc/300?img=47
Mike Johnson    ? https://i.pravatar.cc/300?img=33
Sarah Williams  ? https://i.pravatar.cc/300?img=44
David Brown     ? https://i.pravatar.cc/300?img=68
```

### Companies (using UI Avatars - generated logos):
```csharp
Tech Corp Inc.          ? https://ui-avatars.com/api/?name=Tech+Corp&size=200&background=0D8ABC&color=fff&bold=true
InnovateSoft Solutions  ? https://ui-avatars.com/api/?name=InnovateSoft&size=200&background=6366F1&color=fff&bold=true
StartupZone            ? https://ui-avatars.com/api/?name=StartupZone&size=200&background=10B981&color=fff&bold=true
```

---

## ?? API Usage

### 1. Create Candidate Profile with Photo

```http
POST /api/candidates/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St, City, State",
  "profilePhotoUrl": "https://example.com/photos/john-doe.jpg",
  "resumeUrl": "https://example.com/resumes/john-doe.pdf"
}
```

**Response:**
```json
{
  "id": 1,
  "userId": "user-id-here",
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St, City, State",
  "profilePhotoUrl": "https://example.com/photos/john-doe.jpg",
  "resumeUrl": "https://example.com/resumes/john-doe.pdf",
  "qualifications": [],
  "skills": []
}
```

### 2. Update Candidate Profile Photo

```http
PUT /api/candidates/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St, City, State",
  "profilePhotoUrl": "https://example.com/photos/new-photo.jpg",
  "resumeUrl": "https://example.com/resumes/john-doe.pdf"
}
```

### 3. Get Candidate Profile (includes photo)

```http
GET /api/candidates/profile
Authorization: Bearer {token}
```

**Response includes ProfilePhotoUrl:**
```json
{
  "id": 1,
  "profilePhotoUrl": "https://example.com/photos/john-doe.jpg",
  "fullName": "John Doe",
  ...
}
```

### 4. Create Company Profile with Logo

```http
POST /api/companies/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "companyName": "My Tech Company",
  "description": "We build awesome software",
  "website": "https://mytechcompany.com",
  "industry": "Technology",
  "logoUrl": "https://example.com/logos/company-logo.png"
}
```

### 5. Update Company Logo

```http
PUT /api/companies/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "companyName": "My Tech Company",
  "description": "We build awesome software",
  "website": "https://mytechcompany.com",
  "industry": "Technology",
  "logoUrl": "https://example.com/logos/new-logo.png"
}
```

---

## ?? Photo URL Options

You have several options for storing profile photos:

### Option 1: External URLs (Current Implementation)
? **Easiest to implement**
- Use image hosting services (Imgur, Cloudinary, etc.)
- Use placeholder services for testing
- Store full URL in database

**Example URLs:**
```
https://example.com/photos/profile.jpg
https://i.imgur.com/abc123.jpg
https://res.cloudinary.com/yourapp/image/upload/v123/profile.jpg
```

### Option 2: Cloud Storage (AWS S3, Azure Blob, Google Cloud Storage)
? **Production recommended**
- Upload images to cloud storage
- Store the public URL
- Manage access and permissions

**Example:**
```
https://your-bucket.s3.amazonaws.com/profiles/user-123.jpg
https://yourapp.blob.core.windows.net/photos/profile.jpg
```

### Option 3: Local File Storage
? **For development/testing**
- Save files to wwwroot/uploads folder
- Store relative path
- Serve via static files middleware

**Example:**
```
/uploads/profiles/user-123.jpg
```

### Option 4: Placeholder Services (Testing)
? **Great for development**

**Pravatar (Random Avatars):**
```
https://i.pravatar.cc/300?img=12
```

**UI Avatars (Generated Initials):**
```
https://ui-avatars.com/api/?name=John+Doe&size=200
```

**Robohash (Robot Avatars):**
```
https://robohash.org/john-doe.png?size=200x200
```

**DiceBear (Various Styles):**
```
https://avatars.dicebear.com/api/avataaars/john-doe.svg
```

---

## ?? Migration Steps

### If Database Already Exists:

1. **Run the migration:**
```bash
dotnet ef database update --project JobPortalAPI
```

2. **Restart the application:**
```bash
dotnet run --project JobPortalAPI
```

3. **Sample data will be updated** with profile photos automatically!

### If Starting Fresh:

```bash
# Drop existing database
dotnet ef database drop --project JobPortalAPI --force

# Apply all migrations
dotnet ef database update --project JobPortalAPI

# Run the app (seeds data with photos)
dotnet run --project JobPortalAPI
```

---

## ?? Frontend Integration Examples

### React Example:

```jsx
// Display candidate profile photo
function CandidateCard({ profile }) {
  return (
    <div className="candidate-card">
      <img 
        src={profile.profilePhotoUrl || '/default-avatar.png'} 
        alt={profile.fullName}
        className="profile-photo"
        onError={(e) => e.target.src = '/default-avatar.png'}
      />
      <h3>{profile.fullName}</h3>
      <p>{profile.address}</p>
    </div>
  );
}

// Display company logo
function CompanyCard({ company }) {
  return (
    <div className="company-card">
      <img 
        src={company.logoUrl || '/default-company-logo.png'} 
        alt={company.companyName}
        className="company-logo"
      />
      <h3>{company.companyName}</h3>
      <p>{company.industry}</p>
    </div>
  );
}
```

### Angular Example:

```typescript
// candidate-profile.component.ts
export class CandidateProfileComponent {
  profile: CandidateProfile;
  
  get profilePhoto(): string {
    return this.profile?.profilePhotoUrl || 'assets/default-avatar.png';
  }
}

// Template
<div class="profile-card">
  <img 
    [src]="profilePhoto" 
    [alt]="profile.fullName"
    (error)="handleImageError($event)"
    class="profile-photo"
  />
  <h3>{{ profile.fullName }}</h3>
</div>
```

### Vue Example:

```vue
<template>
  <div class="profile-card">
    <img 
      :src="profilePhotoUrl" 
      :alt="profile.fullName"
      @error="handleImageError"
      class="profile-photo"
    />
    <h3>{{ profile.fullName }}</h3>
  </div>
</template>

<script>
export default {
  data() {
    return {
      profile: null,
      defaultPhoto: '/default-avatar.png'
    }
  },
  computed: {
    profilePhotoUrl() {
      return this.profile?.profilePhotoUrl || this.defaultPhoto;
    }
  },
  methods: {
    handleImageError(e) {
      e.target.src = this.defaultPhoto;
    }
  }
}
</script>
```

---

## ?? Security Considerations

### ? URL Validation
- DTOs use `[Url]` attribute for validation
- Ensures valid URL format
- Protects against malicious input

### ? External URLs
- Always validate URLs on backend
- Consider implementing URL whitelist
- Check image size/type if uploading

### ?? Recommendations:
1. **Implement file upload limits** (if uploading files)
2. **Validate image formats** (JPEG, PNG, WebP)
3. **Scan for malware** (if uploading)
4. **Use CDN** for better performance
5. **Implement image optimization** (resize, compress)

---

## ?? Testing the Feature

### Test Checklist:

- [ ] Create candidate profile with photo URL
- [ ] Create candidate profile without photo URL (should work)
- [ ] Update candidate profile photo
- [ ] Get candidate profile (returns photo URL)
- [ ] Create company profile with logo URL
- [ ] Update company logo
- [ ] View all candidates (photos displayed)
- [ ] View all companies (logos displayed)
- [ ] Invalid URL format rejected
- [ ] NULL photo URL handled gracefully

### Sample Test Requests:

```bash
# Test with valid URL
curl -X POST https://localhost:7000/api/candidates/profile \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "age": 25,
    "address": "Test Address",
    "profilePhotoUrl": "https://i.pravatar.cc/300?img=1"
  }'

# Test without photo URL (should work)
curl -X POST https://localhost:7000/api/candidates/profile \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "age": 25,
    "address": "Test Address"
  }'
```

---

## ?? Quick Summary

### ? What's New:
- Candidates can have profile photos (`ProfilePhotoUrl`)
- Companies can have logos (`LogoUrl` - already existed)
- Both are optional fields
- URL validation included
- Sample data includes placeholder photos

### ? Migration Required:
```bash
dotnet ef database update --project JobPortalAPI
```

### ? Backward Compatible:
- Existing code will work (field is optional)
- NULL values handled gracefully
- No breaking changes

---

## ?? Related Documentation

- **API_TESTING_GUIDE.md** - API endpoint examples
- **SAMPLE_DATA_CREDENTIALS.md** - Sample users with photos
- **HOW_TO_RUN.md** - Setup and migration guide

---

## ? Next Steps (Optional Enhancements)

Consider implementing:
1. **File Upload Endpoint** - Upload images directly
2. **Image Validation** - Check size, format, dimensions
3. **Image Processing** - Resize, compress, crop
4. **Multiple Photos** - Profile photo + cover photo
5. **Photo Gallery** - Portfolio for candidates
6. **Default Avatars** - Generate initials-based avatars

---

**?? Profile Photo Feature is Ready!**

Candidates and companies can now have beautiful profile pictures to make the job portal more engaging and professional!

---

_Need help? See **REFRESH_TOKEN_FIX.md** for database updates or **API_TESTING_GUIDE.md** for testing._
