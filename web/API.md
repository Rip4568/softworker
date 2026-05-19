# Resume API Documentation

The SoftWorker Resume API exposes REST endpoints that allow external services and AI systems to interact with the resume generation service.

## Base URL

```
http://localhost:3000/api/resume
```

## Endpoints

### 1. GET /api/resume
Get API information and available endpoints.

**Response:**
```json
{
  "message": "Resume API",
  "endpoints": {
    "POST /api/resume": "Validate a resume",
    "POST /api/resume/pdf": "Generate a PDF from a resume",
    "POST /api/resume/preview": "Generate HTML preview from a resume",
    "GET /api/resume/languages": "Get supported languages"
  }
}
```

---

### 2. POST /api/resume
Validate a resume JSON structure.

**Request Body:**
```json
{
  "language": "pt_BR",
  "resume": {
    "basics": {
      "name": "John Doe",
      "label": "Full Stack Developer",
      "email": "john@example.com",
      "phone": "+55 (11) 99999-9999",
      "url": "https://johndoe.com",
      "summary": "Experienced developer..."
    },
    "work": [
      {
        "name": "Company Name",
        "position": "Developer",
        "startDate": "2020-01-01",
        "endDate": "2023-12-31"
      }
    ]
  }
}
```

**Parameters:**
- `language` (required): `pt_BR` or `en_US`
- `resume` (required): Full resume object following the JSON Resume schema

**Response (Success):**
```json
{
  "success": true,
  "message": "Resume is valid",
  "resume": { ... },
  "language": "pt_BR",
  "validationState": { ... }
}
```

**Response (Validation Error):**
```json
{
  "error": "Resume validation failed",
  "details": {
    "issues": [ ... ],
    "byPath": { ... }
  }
}
```

---

### 3. POST /api/resume/pdf
Generate a PDF file from a resume.

**Request Body:**
Same as `/api/resume` endpoint.

**Response:**
- `Content-Type`: `application/pdf`
- Binary PDF data with attachment header

**Example with cURL:**
```bash
curl -X POST http://localhost:3000/api/resume/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "language": "pt_BR",
    "resume": { ... }
  }' \
  --output curriculo.pdf
```

---

### 4. POST /api/resume/preview
Generate HTML preview of a resume.

**Request Body:**
Same as `/api/resume` endpoint.

**Response:**
```json
{
  "success": true,
  "html": "<html>...</html>",
  "language": "pt_BR"
}
```

---

### 5. GET /api/resume/languages
Get list of supported languages.

**Response:**
```json
{
  "languages": [
    {
      "code": "pt_BR",
      "name": "Português (Brasil)",
      "display": "português"
    },
    {
      "code": "en_US",
      "name": "English (United States)",
      "display": "english"
    }
  ]
}
```

---

### 6. GET /api/resume/schema
Get the resume schema documentation with examples.

**Response:**
```json
{
  "description": "Resume Schema - JSON Resume format",
  "example": { ... },
  "fields": {
    "basics": { ... },
    "work": { ... },
    "education": { ... },
    ...
  }
}
```

---

## Rate Limiting

The PDF generation endpoint (`/api/resume/pdf`) is rate-limited to **4 requests per 60 seconds** per client IP.

**Rate Limit Error Response:**
```json
{
  "error": "Too many requests. Please try again in a few moments."
}
```
HTTP Status: `429 Too Many Requests`

---

## Resume Schema

The resume follows the **JSON Resume** specification. Below are the main sections:

### Required Fields

- **basics** (object)
  - `name` (string): Full name
  - `label` (string): Professional title
  - `email` (string): Valid email address
  - `phone` (string): Phone number

### Optional Sections

- **work** (array): Work experience
- **education** (array): Education history
- **skills** (array): Skills and proficiencies
- **projects** (array): Notable projects
- **languages** (array): Language proficiencies
- **certificates** (array): Certifications
- **awards** (array): Awards and recognition
- **publications** (array): Published works
- **volunteer** (array): Volunteer experience
- **interests** (array): Personal interests
- **references** (array): Professional references
- **meta** (object): Metadata (canonical URL, version, lastModified)

For complete field documentation, see `/api/resume/schema`.

---

## Integration Examples

### JavaScript/TypeScript

```typescript
async function generateResumePdf(resumeData) {
  const response = await fetch('http://localhost:3000/api/resume/pdf', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      language: 'pt_BR',
      resume: resumeData,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'curriculo.pdf';
  a.click();
}
```

### Python

```python
import requests
import json

def generate_resume_pdf(resume_data, language='pt_BR'):
    url = 'http://localhost:3000/api/resume/pdf'
    
    payload = {
        'language': language,
        'resume': resume_data
    }
    
    headers = {
        'Content-Type': 'application/json'
    }
    
    response = requests.post(url, json=payload, headers=headers)
    
    if response.status_code == 200:
        return response.content  # PDF bytes
    else:
        error = response.json()
        raise Exception(f"Error: {error['error']}")
```

### cURL

```bash
# Validate resume
curl -X POST http://localhost:3000/api/resume \
  -H "Content-Type: application/json" \
  -d @resume.json

# Generate PDF
curl -X POST http://localhost:3000/api/resume/pdf \
  -H "Content-Type: application/json" \
  -d @resume.json \
  --output curriculo.pdf

# Get preview HTML
curl -X POST http://localhost:3000/api/resume/preview \
  -H "Content-Type: application/json" \
  -d @resume.json > preview.html
```

---

## Error Handling

All endpoints return JSON error responses with appropriate HTTP status codes:

- `400 Bad Request`: Invalid input or validation errors
- `405 Method Not Allowed`: Wrong HTTP method
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server-side error

Error Response Format:
```json
{
  "error": "Error message",
  "details": { ... }  // Only in development mode
}
```

---

## Features

✅ **Resume Validation**: Validate resume structure before generating PDF
✅ **PDF Generation**: Generate ATS-friendly PDFs in Portuguese and English
✅ **HTML Preview**: Get rendered HTML for web display
✅ **Multi-Language**: Support for Portuguese (pt_BR) and English (en_US)
✅ **Rate Limiting**: Built-in rate limiting for PDF generation
✅ **JSON Resume Compatible**: Follows JSON Resume specification
✅ **Accessible**: Generates accessible PDFs with pdf/ua-1 support

---

## Support

For issues or questions, refer to the main repository documentation or create an issue on GitHub.
