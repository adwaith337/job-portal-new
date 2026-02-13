# ??? Profile Photo & Logo Upload Guide - Base64 & URL Support

## ? Feature: Flexible Image Upload

Both **URL** and **Base64 Data URI** formats are supported for:
- ? Candidate Profile Photos (`ProfilePhotoUrl`)
- ? Company Logos (`LogoUrl`)

---

## ?? Supported Formats

### **Option 1: Regular URLs**
```
https://example.com/images/profile.jpg
https://i.pravatar.cc/300?img=12
https://ui-avatars.com/api/?name=John+Doe&size=200
```

### **Option 2: Base64 Data URIs**
```
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA...
data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAA...
data:image/jpg;base64,/9j/4AAQSkZJRgABAQAA...
data:image/gif;base64,R0lGODlhAQABAIAAAP///...
data:image/webp;base64,UklGRiQAAABXRUJQVlA4...
data:image/svg+xml;base64,PHN2ZyB4bWxucz0i...
```

---

## ?? When to Use Each Format

### **Use Regular URLs When:**
- ? Images are hosted on external services (Imgur, Cloudinary, etc.)
- ? Using placeholder services (Pravatar, UI Avatars, Robohash)
- ? Images are on cloud storage (AWS S3, Azure Blob)
- ? Bandwidth is a concern (URLs are much smaller)

### **Use Base64 Data URIs When:**
- ? Implementing direct upload from browser
- ? No external storage available
- ? Need immediate preview without server upload
- ? Prototyping or testing
- ?? **Warning:** Not recommended for production (increases database size)

---

## ?? Backend Validation

### **Validator: `UrlOrDataUriAttribute`**

Located in: `JobPortalAPI\Application\Validators\UrlOrDataUriAttribute.cs`

**Validates:**
- ? Valid HTTP/HTTPS URLs
- ? Valid Base64 Data URIs for images (png, jpg, jpeg, gif, webp, svg+xml)
- ? Proper Base64 encoding
- ? Rejects invalid formats

**Usage in DTOs:**
```csharp
public class CreateCandidateProfileDto
{
    [UrlOrDataUri]  // ? Custom validator
    public string? ProfilePhotoUrl { get; set; }
}

public class CreateCompanyProfileDto
{
    [UrlOrDataUri]  // ? Custom validator
    public string? LogoUrl { get; set; }
}
```

---

## ?? Frontend Implementation

### **1. File Upload with Base64 Conversion (React)**

```jsx
import React, { useState } from 'react';
import axios from 'axios';

function ProfilePhotoUpload() {
  const [photoBase64, setPhotoBase64] = useState('');
  const [preview, setPreview] = useState('');

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    
    if (!file) return;

    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (PNG, JPG, GIF, WebP)');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert('File size must be less than 5MB');
      return;
    }

    // Convert to Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setPhotoBase64(base64String);
      setPreview(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.post('/api/candidates/profile', {
        fullName: 'John Doe',
        age: 25,
        address: '123 Main St',
        profilePhotoUrl: photoBase64  // ? Send Base64 string
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      alert('Profile created successfully!');
    } catch (error) {
      alert('Error: ' + error.response?.data?.message);
    }
  };

  return (
    <div className="photo-upload">
      <h3>Upload Profile Photo</h3>
      
      {/* File Input */}
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleFileChange}
      />

      {/* Preview */}
      {preview && (
        <div className="preview">
          <img src={preview} alt="Preview" style={{ maxWidth: '200px', maxHeight: '200px' }} />
        </div>
      )}

      {/* Submit Button */}
      <button onClick={handleSubmit} disabled={!photoBase64}>
        Upload Photo
      </button>
    </div>
  );
}

export default ProfilePhotoUpload;
```

---

### **2. URL or Upload Toggle (React)**

```jsx
import React, { useState } from 'react';

function PhotoInput() {
  const [uploadMethod, setUploadMethod] = useState('url'); // 'url' or 'file'
  const [photoValue, setPhotoValue] = useState('');

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoValue(reader.result); // Base64 string
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="photo-input">
      <div className="method-selector">
        <label>
          <input 
            type="radio" 
            checked={uploadMethod === 'url'}
            onChange={() => setUploadMethod('url')}
          />
          Enter URL
        </label>
        <label>
          <input 
            type="radio" 
            checked={uploadMethod === 'file'}
            onChange={() => setUploadMethod('file')}
          />
          Upload File
        </label>
      </div>

      {uploadMethod === 'url' ? (
        <input 
          type="url"
          placeholder="https://example.com/photo.jpg"
          value={photoValue}
          onChange={(e) => setPhotoValue(e.target.value)}
        />
      ) : (
        <input 
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
        />
      )}

      {/* Preview */}
      {photoValue && (
        <img src={photoValue} alt="Preview" style={{ maxWidth: '200px' }} />
      )}
    </div>
  );
}

export default PhotoInput;
```

---

### **3. Angular File Upload**

```typescript
import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-photo-upload',
  template: `
    <div class="photo-upload">
      <h3>Upload Photo</h3>
      
      <input 
        type="file" 
        accept="image/*" 
        (change)="onFileSelected($event)"
      />

      <img *ngIf="preview" [src]="preview" alt="Preview" style="max-width: 200px"/>

      <button (click)="uploadPhoto()" [disabled]="!photoBase64">
        Upload
      </button>
    </div>
  `
})
export class PhotoUploadComponent {
  photoBase64: string = '';
  preview: string = '';

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Convert to Base64
    const reader = new FileReader();
    reader.onload = () => {
      this.photoBase64 = reader.result as string;
      this.preview = this.photoBase64;
    };
    reader.readAsDataURL(file);
  }

  uploadPhoto(): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.post('/api/candidates/profile', {
      fullName: 'John Doe',
      age: 25,
      address: '123 Main St',
      profilePhotoUrl: this.photoBase64
    }, { headers }).subscribe({
      next: () => alert('Photo uploaded!'),
      error: (err) => alert('Error: ' + err.error.message)
    });
  }

  constructor(private http: HttpClient) {}
}
```

---

### **4. Vue.js File Upload**

```vue
<template>
  <div class="photo-upload">
    <h3>Upload Photo</h3>
    
    <input 
      type="file" 
      accept="image/*" 
      @change="handleFileChange"
    />

    <img v-if="preview" :src="preview" alt="Preview" style="max-width: 200px"/>

    <button @click="uploadPhoto" :disabled="!photoBase64">
      Upload
    </button>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      photoBase64: '',
      preview: ''
    };
  },
  methods: {
    handleFileChange(event) {
      const file = event.target.files[0];
      if (!file) return;

      // Validate
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Convert to Base64
      const reader = new FileReader();
      reader.onload = () => {
        this.photoBase64 = reader.result;
        this.preview = this.photoBase64;
      };
      reader.readAsDataURL(file);
    },
    async uploadPhoto() {
      try {
        const token = localStorage.getItem('token');
        await axios.post('/api/candidates/profile', {
          fullName: 'John Doe',
          age: 25,
          address: '123 Main St',
          profilePhotoUrl: this.photoBase64
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Photo uploaded!');
      } catch (error) {
        alert('Error: ' + error.response?.data?.message);
      }
    }
  }
};
</script>
```

---

## ?? API Examples

### **1. Create Profile with URL**
```http
POST /api/candidates/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St",
  "profilePhotoUrl": "https://i.pravatar.cc/300?img=12"
}
```

### **2. Create Profile with Base64**
```http
POST /api/candidates/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St",
  "profilePhotoUrl": "data:image/png;base64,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"
}
```

### **3. Create Company with Logo URL**
```http
POST /api/companies/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "companyName": "My Company",
  "description": "Company description",
  "industry": "Technology",
  "website": "https://mycompany.com",
  "logoUrl": "https://ui-avatars.com/api/?name=My+Company&size=200&background=0D8ABC&color=fff&bold=true"
}
```

---

## ?? Important Considerations

### **Base64 Pros & Cons:**

**? Advantages:**
- No external dependencies
- Immediate preview
- Works offline
- No CORS issues

**? Disadvantages:**
- **33% larger** than original file
- Increases database size significantly
- Slower API responses
- Not recommended for production
- No CDN caching benefits

### **Recommendations:**

**For Development/Testing:**
- ? Use Base64 for quick prototyping
- ? Good for testing without cloud storage

**For Production:**
- ? Use cloud storage (AWS S3, Azure Blob, Cloudinary)
- ? Store only URLs in database
- ? Implement separate upload endpoint
- ? Use CDN for image delivery

---

## ?? Migration to Cloud Storage (Recommended for Production)

### **Step 1: Upload to Cloud Storage First**
```javascript
// Frontend: Upload to cloud first
async function uploadImageToCloud(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('YOUR_CLOUD_UPLOAD_ENDPOINT', {
    method: 'POST',
    body: formData
  });

  const data = await response.json();
  return data.url; // Get URL from cloud storage
}

// Then create profile with URL
async function createProfile(imageFile) {
  const imageUrl = await uploadImageToCloud(imageFile);
  
  await axios.post('/api/candidates/profile', {
    fullName: 'John Doe',
    age: 28,
    address: '123 Main St',
    profilePhotoUrl: imageUrl  // ? Use URL from cloud
  });
}
```

### **Step 2: Add Upload Endpoint (Optional)**
```csharp
[HttpPost("upload-photo")]
public async Task<ActionResult> UploadPhoto(IFormFile photo)
{
    // Upload to cloud storage
    var url = await _cloudStorageService.UploadAsync(photo);
    return Ok(new { url });
}
```

---

## ?? CSS for File Upload UI

```css
.photo-upload {
  padding: 20px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s;
}

.photo-upload:hover {
  border-color: #2196F3;
  background: #f5f5f5;
}

.photo-upload input[type="file"] {
  display: none;
}

.photo-upload label {
  display: inline-block;
  padding: 10px 20px;
  background: #2196F3;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.photo-upload label:hover {
  background: #1976D2;
}

.preview {
  margin-top: 20px;
}

.preview img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.method-selector {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-bottom: 20px;
}

.method-selector label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
```

---

## ? Summary

### **What's Supported:**
- ? Regular URLs (http://, https://)
- ? Base64 Data URIs (data:image/...)
- ? PNG, JPG, JPEG, GIF, WebP, SVG formats
- ? Custom validation attribute
- ? Frontend examples for React, Angular, Vue

### **Best Practices:**
- ? Use URLs for production
- ? Use Base64 for development/testing
- ? Validate file size (max 5MB recommended)
- ? Validate file types
- ? Show preview before upload
- ? Implement cloud storage for production

---

## ?? Related Documentation

- **PROFILE_PHOTO_FEATURE.md** - Profile photo feature guide
- **API_TESTING_GUIDE.md** - Complete API testing
- **RECRUITER_APPROVAL_WORKFLOW.md** - Approval workflow

---

**?? Both URL and Base64 image formats are fully supported and validated!** ???
