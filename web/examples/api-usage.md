# Resume API Usage Examples

This document provides practical examples of how to use the SoftWorker Resume API.

## Quick Start

### Generate a PDF Resume

```bash
curl -X POST http://localhost:3000/api/resume/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "language": "pt_BR",
    "resume": {
      "basics": {
        "name": "João Silva",
        "label": "Desenvolvedor Full Stack",
        "email": "joao@example.com",
        "phone": "+55 (11) 98888-8888"
      },
      "work": [
        {
          "name": "Empresa XYZ",
          "position": "Desenvolvedor",
          "startDate": "2022-01-01",
          "endDate": "2024-01-01"
        }
      ]
    }
  }' \
  --output curriculo.pdf
```

---

## JavaScript Examples

### Using Fetch API

```typescript
async function generateResumePdf(resumeData) {
  const response = await fetch('/api/resume/pdf', {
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
  const link = document.createElement('a');
  link.href = url;
  link.download = 'curriculo.pdf';
  link.click();
  URL.revokeObjectURL(url);
}

// Usage
generateResumePdf(myResumeData).catch(console.error);
```

### Validate Resume

```typescript
async function validateResume(resumeData) {
  const response = await fetch('/api/resume', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      language: 'pt_BR',
      resume: resumeData,
    }),
  });

  const result = await response.json();

  if (response.ok) {
    console.log('Resume is valid!', result);
    return result;
  } else {
    console.error('Validation errors:', result.details.issues);
    throw new Error(result.error);
  }
}
```

### Get Preview HTML

```typescript
async function getPreviewHtml(resumeData) {
  const response = await fetch('/api/resume/preview', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      language: 'en_US',
      resume: resumeData,
    }),
  });

  const data = await response.json();
  
  if (response.ok) {
    return data.html;
  } else {
    throw new Error(data.error);
  }
}

// Display in iframe
async function displayPreview(resumeData) {
  const html = await getPreviewHtml(resumeData);
  
  const iframe = document.getElementById('preview');
  iframe.srcdoc = html;
}
```

### Get Supported Languages

```typescript
async function getSupportedLanguages() {
  const response = await fetch('/api/resume/languages');
  const data = await response.json();
  
  console.log('Supported languages:', data.languages);
  return data.languages;
}
```

---

## Python Examples

### Generate PDF

```python
import requests
import json

def generate_resume_pdf(resume_data, language='pt_BR'):
    """Generate a PDF from resume data."""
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
        with open('curriculo.pdf', 'wb') as f:
            f.write(response.content)
        print("PDF generated successfully!")
        return response.content
    else:
        error = response.json()
        raise Exception(f"Error: {error['error']}")

# Usage
with open('resume.json', 'r') as f:
    resume = json.load(f)
    
generate_resume_pdf(resume, 'pt_BR')
```

### Validate Resume

```python
def validate_resume(resume_data, language='pt_BR'):
    """Validate resume structure."""
    url = 'http://localhost:3000/api/resume'
    
    payload = {
        'language': language,
        'resume': resume_data
    }
    
    response = requests.post(url, json=payload)
    
    if response.status_code == 200:
        print("Resume is valid!")
        return response.json()
    else:
        result = response.json()
        print("Validation failed:")
        for issue in result['details']['issues']:
            print(f"  - {issue}")
        raise Exception(result['error'])
```

### Get Preview HTML

```python
def get_preview_html(resume_data, language='pt_BR'):
    """Get HTML preview of resume."""
    url = 'http://localhost:3000/api/resume/preview'
    
    payload = {
        'language': language,
        'resume': resume_data
    }
    
    response = requests.post(url, json=payload)
    
    if response.status_code == 200:
        data = response.json()
        return data['html']
    else:
        error = response.json()
        raise Exception(f"Error: {error['error']}")

# Save HTML to file
with open('preview.html', 'w') as f:
    f.write(get_preview_html(resume))
```

---

## Node.js Examples

### Using Axios

```typescript
import axios from 'axios';
import fs from 'fs';

async function generateResumePdf(resumeData, language = 'pt_BR') {
  try {
    const response = await axios.post(
      'http://localhost:3000/api/resume/pdf',
      {
        language,
        resume: resumeData,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer',
      }
    );

    fs.writeFileSync('curriculo.pdf', response.data);
    console.log('PDF generated successfully!');
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('API Error:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
    throw error;
  }
}

// Usage
const resume = JSON.parse(fs.readFileSync('resume.json', 'utf8'));
generateResumePdf(resume);
```

---

## AI/LLM Integration Examples

### OpenAI Integration

```typescript
import OpenAI from 'openai';

const client = new OpenAI();

async function generateResumeWithAI(jobDescription) {
  // Use AI to generate resume content
  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `Based on this job description, create a resume in JSON format that matches the JSON Resume schema. Only return valid JSON.
        
Job Description:
${jobDescription}`,
      },
    ],
  });

  const responseText =
    message.content[0].type === 'text' ? message.content[0].text : '';

  // Parse the JSON response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not extract JSON from AI response');
  }

  const resumeData = JSON.parse(jsonMatch[0]);

  // Generate PDF using the API
  const response = await fetch('http://localhost:3000/api/resume/pdf', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      language: 'en_US',
      resume: resumeData,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate PDF');
  }

  return await response.blob();
}

// Usage
const jobDesc = `We're looking for a Full Stack Developer...`;
const pdfBlob = await generateResumeWithAI(jobDesc);
```

---

## Error Handling Examples

### Complete Error Handler

```typescript
async function apiCall(endpoint, method, data = null) {
  try {
    const response = await fetch(`/api/resume${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    // Handle different status codes
    switch (response.status) {
      case 200:
      case 201:
        return await response.json();

      case 400:
        const badRequest = await response.json();
        throw new Error(`Validation Error: ${badRequest.error}`);

      case 405:
        throw new Error('Method Not Allowed');

      case 429:
        throw new Error('Too many requests. Please try again later.');

      case 500:
        throw new Error('Server error. Please try again later.');

      default:
        throw new Error(`Unexpected status: ${response.status}`);
    }
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Usage
try {
  const result = await apiCall('/pdf', 'POST', {
    language: 'pt_BR',
    resume: myResumeData,
  });
  console.log('Success:', result);
} catch (error) {
  console.error('Failed:', error.message);
}
```

---

## Complete Resume Example

```json
{
  "language": "pt_BR",
  "resume": {
    "basics": {
      "name": "João Silva",
      "label": "Desenvolvedor Full Stack",
      "email": "joao.silva@example.com",
      "phone": "+55 (11) 98765-4321",
      "url": "https://joaosilva.dev",
      "summary": "Desenvolvedor apaixonado por criar soluções escaláveis e de alta qualidade.",
      "location": {
        "city": "São Paulo",
        "region": "SP",
        "countryCode": "BR"
      }
    },
    "work": [
      {
        "name": "Tech Company",
        "position": "Senior Developer",
        "startDate": "2021-06-01",
        "url": "https://techcompany.com",
        "summary": "Liderança técnica e desenvolvimento de features",
        "highlights": [
          "Implementei arquitetura de microsserviços",
          "Reduzi latência em 40%",
          "Mentoreei 5 desenvolvedores juniores"
        ]
      }
    ],
    "education": [
      {
        "institution": "Universidade de São Paulo",
        "area": "Ciência da Computação",
        "studyType": "Bacharelado",
        "startDate": "2016-01-01",
        "endDate": "2020-12-31",
        "score": "8.5/10"
      }
    ],
    "skills": [
      {
        "name": "Backend",
        "keywords": ["Node.js", "Python", "PostgreSQL"]
      },
      {
        "name": "Frontend",
        "keywords": ["React", "TypeScript", "Next.js"]
      }
    ],
    "languages": [
      {
        "language": "Português",
        "fluency": "Nativo"
      },
      {
        "language": "Inglês",
        "fluency": "Fluente"
      }
    ]
  }
}
```

---

## Tips and Best Practices

1. **Always validate before generating PDF** - Use the `/api/resume` endpoint to validate data first
2. **Use the correct language code** - Either `pt_BR` or `en_US`
3. **Handle rate limiting** - Implement exponential backoff when hitting 429 errors
4. **Cache results** - Store generated PDFs temporarily to avoid redundant API calls
5. **Use streaming for large files** - For large PDF downloads, consider streaming responses
6. **Keep dates in ISO format** - Use `YYYY-MM-DD` format for all date fields
7. **Test with schema endpoint** - Use `/api/resume/schema` to understand required and optional fields

---

## Troubleshooting

### PDF Generation Times Out
- The PDF generation has a 30-second timeout
- Ensure your resume data is valid and not too large
- Check server resources

### Rate Limit Exceeded
- Wait at least 60 seconds before making another request
- Implement exponential backoff in your application

### Validation Errors
- Check the error response's `details` field for specific field errors
- Refer to the `/api/resume/schema` endpoint for field requirements
- Ensure dates are in ISO format: `YYYY-MM-DD`

---

For more information, see the main [API.md](../API.md) documentation.
