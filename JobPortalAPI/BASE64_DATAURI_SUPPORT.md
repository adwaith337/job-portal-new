# ?? Base64 Data URI Support for Profile Photos

## ? Feature Enhanced

Profile photos and company logos now support **both regular URLs and Base64 Data URIs**!

---

## ?? What's New

### Supported Formats:

#### 1. **Regular URLs** (Already supported)
```
https://example.com/photo.jpg
https://i.pravatar.cc/300?img=12
https://ui-avatars.com/api/?name=John+Doe&size=200
```

#### 2. **Base64 Data URIs** (NEW ?)
```
data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...
data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAw...
```

---

## ?? Technical Implementation

### Custom Validator Created

**File:** `JobPortalAPI\Application\Validators\UrlOrDataUriAttribute.cs`

This custom validation attribute checks:
1. ? Valid HTTP/HTTPS URLs
2. ? Valid Data URIs with base64 encoding
3. ? Supported image formats: PNG, JPG, JPEG, GIF, WebP, SVG

### Validation Pattern

```csharp
// Accepts Data URIs like:
data:image/png;base64,iVBORw0KGgo...
data:image/jpg;base64,/9j/4AAQSkZ...
data:image/jpeg;base64,/9j/4AAQSkZ...
data:image/gif;base64,R0lGODlhAQA...
data:image/webp;base64,UklGRiQAA...
data:image/svg+xml;base64,PHN2ZyB4...

// Also accepts regular URLs:
https://example.com/image.jpg
http://example.com/image.png
```

---

## ?? Updated DTOs

### Candidate DTOs
```csharp
public class CreateCandidateProfileDto
{
    [UrlOrDataUri]  // ? NEW validator
    public string? ProfilePhotoUrl { get; set; }
}

public class UpdateCandidateProfileDto
{
    [UrlOrDataUri]  // ? NEW validator
    public string? ProfilePhotoUrl { get; set; }
}
```

### Company DTOs
```csharp
public class CreateCompanyProfileDto
{
    [UrlOrDataUri]  // ? NEW validator
    public string? LogoUrl { get; set; }
}

public class UpdateCompanyProfileDto
{
    [UrlOrDataUri]  // ? NEW validator
    public string? LogoUrl { get; set; }
}
```

---

## ?? API Usage Examples

### 1. Create Profile with Base64 Image

#### Candidate Profile:
```http
POST /api/candidates/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St",
  "profilePhotoUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5OjcBCgoKDQwNGg8PGjclHyU3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc...",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

**Response:**
```json
{
  "id": 1,
  "userId": "user-123",
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St",
  "profilePhotoUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
  "resumeUrl": "https://example.com/resume.pdf",
  "qualifications": [],
  "skills": []
}
```

#### Company Profile:
```http
POST /api/companies/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "companyName": "Tech Corp",
  "description": "Leading tech company",
  "website": "https://techcorp.com",
  "industry": "Technology",
  "logoUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA..."
}
```

### 2. Update Profile Photo with Base64

```http
PUT /api/candidates/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Main St",
  "profilePhotoUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

### 3. Mix of URL and Base64

You can use regular URL for one and base64 for another:

```json
{
  "fullName": "Jane Smith",
  "age": 26,
  "address": "456 Oak St",
  "profilePhotoUrl": "https://i.pravatar.cc/300?img=47",
  "resumeUrl": "data:application/pdf;base64,JVBERi0xLjQKJeLjz9..."
}
```

---

## ?? Converting Images to Base64

### JavaScript/TypeScript (Frontend)

```javascript
// Convert File to Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

// Usage in React
const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (file) {
    try {
      const base64 = await fileToBase64(file);
      console.log(base64); // data:image/jpeg;base64,/9j/4AAQ...
      
      // Send to API
      const response = await fetch('/api/candidates/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: 'John Doe',
          age: 28,
          address: '123 Main St',
          profilePhotoUrl: base64
        })
      });
    } catch (error) {
      console.error('Error converting file:', error);
    }
  }
};

// In your component
<input 
  type="file" 
  accept="image/*" 
  onChange={handleFileChange} 
/>
```

### React with Preview

```jsx
import React, { useState } from 'react';

function ProfilePhotoUpload() {
  const [preview, setPreview] = useState(null);
  const [base64, setBase64] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Create preview
      setPreview(URL.createObjectURL(file));
      
      // Convert to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        setBase64(reader.result);
      };
    }
  };

  const handleSubmit = async () => {
    const response = await fetch('/api/candidates/profile', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fullName: 'John Doe',
        age: 28,
        address: '123 Main St',
        profilePhotoUrl: base64 // Send base64 directly
      })
    });
  };

  return (
    <div>
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleImageChange} 
      />
      {preview && (
        <img 
          src={preview} 
          alt="Preview" 
          style={{ width: '200px', height: '200px' }}
        />
      )}
      <button onClick={handleSubmit}>Upload</button>
    </div>
  );
}
```

### Angular Example

```typescript
// photo-upload.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-photo-upload',
  template: `
    <input 
      type="file" 
      accept="image/*" 
      (change)="onFileChange($event)"
    />
    <img *ngIf="preview" [src]="preview" />
    <button (click)="uploadPhoto()">Upload</button>
  `
})
export class PhotoUploadComponent {
  preview: string | null = null;
  base64: string = '';

  onFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    
    if (file) {
      // Preview
      this.preview = URL.createObjectURL(file);
      
      // Convert to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        this.base64 = reader.result as string;
      };
    }
  }

  async uploadPhoto() {
    const response = await this.http.post('/api/candidates/profile', {
      fullName: 'John Doe',
      age: 28,
      address: '123 Main St',
      profilePhotoUrl: this.base64
    }).toPromise();
  }
}
```

### Vue Example

```vue
<template>
  <div>
    <input 
      type="file" 
      accept="image/*" 
      @change="handleFileChange"
    />
    <img v-if="preview" :src="preview" style="width: 200px" />
    <button @click="uploadPhoto">Upload</button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      preview: null,
      base64: ''
    }
  },
  methods: {
    handleFileChange(event) {
      const file = event.target.files[0];
      if (file) {
        // Preview
        this.preview = URL.createObjectURL(file);
        
        // Convert to base64
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
          this.base64 = reader.result;
        };
      }
    },
    async uploadPhoto() {
      const response = await fetch('/api/candidates/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: 'John Doe',
          age: 28,
          address: '123 Main St',
          profilePhotoUrl: this.base64
        })
      });
    }
  }
}
</script>
```

---

## ?? Validation Examples

### ? Valid Inputs

```javascript
// Regular URLs
"https://example.com/photo.jpg"
"http://example.com/photo.png"
"https://i.pravatar.cc/300?img=12"

// Base64 Data URIs
"data:image/jpeg;base64,/9j/4AAQSkZJRg..."
"data:image/png;base64,iVBORw0KGgoAAAA..."
"data:image/gif;base64,R0lGODlhAQABAIA..."
"data:image/webp;base64,UklGRiQAAABXRU..."
"data:image/svg+xml;base64,PHN2ZyB4bWxu..."

// Null or empty (optional field)
null
""
undefined
```

### ? Invalid Inputs

```javascript
// Invalid URL scheme
"ftp://example.com/photo.jpg"  // Only http/https allowed

// Invalid Data URI format
"data:image/jpeg,/9j/4AAQSkZJRg..."  // Missing 'base64'
"data:text/plain;base64,SGVsbG8="    // Not an image type

// Invalid base64 encoding
"data:image/jpeg;base64,not-valid-base64!!!"

// Invalid format entirely
"just-a-string"
"C:\\local\\path\\photo.jpg"
```

---

## ?? Security Considerations

### ?? Important Notes

1. **File Size Limits**
   - Base64 encoding increases size by ~33%
   - Recommend max image size: 2-5 MB original
   - Consider implementing max request body size

2. **Database Storage**
   - Base64 strings can be very long
   - `NVARCHAR(MAX)` in SQL Server can handle up to 2GB
   - Consider blob storage for production

3. **Performance**
   - Base64 encoding/decoding has overhead
   - Large images in JSON can slow requests
   - Consider image optimization before encoding

4. **Best Practices**
   - ? Resize images on frontend before encoding
   - ? Use compression (JPEG quality 80-85%)
   - ? Validate file types on backend
   - ? Implement rate limiting for uploads
   - ? Consider using cloud storage for production

### Recommended Frontend Validation

```javascript
function validateAndConvertImage(file) {
  return new Promise((resolve, reject) => {
    // Check file type
    if (!file.type.startsWith('image/')) {
      reject('File must be an image');
      return;
    }
    
    // Check file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      reject('File size must be less than 5MB');
      return;
    }
    
    // Resize image if needed
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Max dimensions
      const maxWidth = 800;
      const maxHeight = 800;
      
      let width = img.width;
      let height = img.height;
      
      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to base64 (JPEG with 85% quality)
      const base64 = canvas.toDataURL('image/jpeg', 0.85);
      resolve(base64);
    };
    
    img.onerror = () => reject('Failed to load image');
    img.src = URL.createObjectURL(file);
  });
}
```

---

## ?? Testing Examples

### Test with Regular URL

```bash
curl -X POST https://localhost:7000/api/candidates/profile \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "age": 25,
    "address": "Test Address",
    "profilePhotoUrl": "https://i.pravatar.cc/300?img=1"
  }'
```

### Test with Base64 Data URI

```bash
curl -X POST https://localhost:7000/api/candidates/profile \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "age": 25,
    "address": "Test Address",
    "profilePhotoUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD..."
  }'
```

### Test Invalid Format (Should Fail)

```bash
curl -X POST https://localhost:7000/api/candidates/profile \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "age": 25,
    "address": "Test Address",
    "profilePhotoUrl": "not-a-valid-url-or-data-uri"
  }'
```

**Expected Error:**
```json
{
  "type": "https://tools.ietf.org/html/rfc7231#section-6.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "ProfilePhotoUrl": [
      "Must be a valid URL or Data URI (base64 encoded image)."
    ]
  }
}
```

---

## ?? Advantages of Base64 Data URIs

### ? Pros:
1. **No External Dependencies** - Image is embedded in the data
2. **Single Request** - No separate image upload needed
3. **Offline Support** - Works without external image hosting
4. **Simple Implementation** - No file upload handling needed
5. **Cross-Origin Safe** - No CORS issues

### ?? Cons:
1. **Larger Payload** - 33% size increase from base64 encoding
2. **Database Storage** - Takes more space than storing URLs
3. **No Caching** - Browser can't cache like regular images
4. **Performance** - Encoding/decoding overhead
5. **Not SEO Friendly** - Search engines prefer regular image URLs

---

## ?? Production Recommendations

For **production environments**, consider this hybrid approach:

1. **Accept Base64 on Upload** (for convenience)
2. **Store in Cloud Storage** (S3, Azure Blob, etc.)
3. **Return URL in Response** (for performance)

```csharp
// Example service method
public async Task<string> SaveProfilePhoto(string photoData)
{
    if (photoData.StartsWith("data:image/"))
    {
        // Extract base64 data
        var base64Data = photoData.Split(',')[1];
        var imageBytes = Convert.FromBase64String(base64Data);
        
        // Upload to cloud storage
        var fileName = $"{Guid.NewGuid()}.jpg";
        var url = await _storageService.UploadAsync(fileName, imageBytes);
        
        // Return cloud URL instead of base64
        return url;
    }
    
    // Already a URL, return as-is
    return photoData;
}
```

---

## ?? Frontend Display

### Displaying Base64 Images

Base64 Data URIs can be used directly in `<img>` tags:

```html
<!-- Works with both URLs and Data URIs -->
<img src="data:image/jpeg;base64,/9j/4AAQSkZJRg..." alt="Profile" />
<img src="https://example.com/photo.jpg" alt="Profile" />
```

### React Example

```jsx
function ProfileImage({ photoUrl }) {
  const defaultImage = '/default-avatar.png';
  
  return (
    <img 
      src={photoUrl || defaultImage}
      alt="Profile"
      onError={(e) => e.target.src = defaultImage}
      style={{ width: '100px', height: '100px', borderRadius: '50%' }}
    />
  );
}

// Works with both:
<ProfileImage photoUrl="https://example.com/photo.jpg" />
<ProfileImage photoUrl="data:image/jpeg;base64,/9j/..." />
```

---

## ?? Related Documentation

- **PROFILE_PHOTO_FEATURE.md** - Base profile photo feature
- **API_TESTING_GUIDE.md** - Complete API testing guide
- **SAMPLE_DATA_CREDENTIALS.md** - Sample user data

---

## ? Summary

### What's Supported:

| Format | Example | Status |
|--------|---------|--------|
| HTTP URL | `http://example.com/image.jpg` | ? Supported |
| HTTPS URL | `https://example.com/image.jpg` | ? Supported |
| Data URI (JPEG) | `data:image/jpeg;base64,/9j/...` | ? NEW! |
| Data URI (PNG) | `data:image/png;base64,iVBORw...` | ? NEW! |
| Data URI (GIF) | `data:image/gif;base64,R0lGOD...` | ? NEW! |
| Data URI (WebP) | `data:image/webp;base64,UklGR...` | ? NEW! |
| Data URI (SVG) | `data:image/svg+xml;base64,PH...` | ? NEW! |
| Null/Empty | `null` or `""` | ? Optional |

---

**?? Base64 Data URI Support is Ready!**

You can now accept profile photos as:
- Regular URLs (external hosting)
- Base64 encoded images (embedded data)
- Or leave it null (optional field)

No need to restart! Code changes applied successfully. ?
