import { createJsonResponse } from '@/app/api/utils'
import { DEFAULT_RESUME } from '@/constants/workspace'

export const runtime = 'nodejs'

export async function GET() {
  return createJsonResponse({
    description: 'Resume Schema - JSON Resume format',
    example: DEFAULT_RESUME,
    fields: {
      basics: {
        type: 'object',
        required: true,
        fields: {
          name: 'string (required)',
          label: 'string (required)',
          email: 'string (required, valid email)',
          phone: 'string (required)',
          url: 'string (optional, valid URL)',
          image: 'string (optional, valid URL)',
          summary: 'string (optional)',
          location: 'object (optional)',
          profiles: 'array of profiles (optional)',
        },
      },
      work: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          position: 'string',
          startDate: 'string (ISO date)',
          endDate: 'string (ISO date, optional)',
          description: 'string (optional)',
          url: 'string (optional)',
          location: 'string (optional)',
          summary: 'string (optional)',
          highlights: 'array of strings (optional)',
        },
      },
      education: {
        type: 'array of objects (optional)',
        fields: {
          institution: 'string',
          area: 'string',
          studyType: 'string',
          startDate: 'string (ISO date)',
          endDate: 'string (ISO date, optional)',
          score: 'string (optional)',
          url: 'string (optional)',
          courses: 'array of strings (optional)',
        },
      },
      skills: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          level: 'string (optional)',
          keywords: 'array of strings (optional)',
        },
      },
      languages: {
        type: 'array of objects (optional)',
        fields: {
          language: 'string',
          fluency: 'string (optional)',
        },
      },
      projects: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          description: 'string',
          startDate: 'string (ISO date, optional)',
          endDate: 'string (ISO date, optional)',
          highlights: 'array of strings (optional)',
          keywords: 'array of strings (optional)',
          url: 'string (optional)',
          roles: 'array of strings (optional)',
          entity: 'string (optional)',
          type: 'string (optional)',
        },
      },
      certificates: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          date: 'string (ISO date, optional)',
          url: 'string (optional)',
          issuer: 'string (optional)',
        },
      },
      awards: {
        type: 'array of objects (optional)',
        fields: {
          title: 'string',
          date: 'string (ISO date, optional)',
          awarder: 'string (optional)',
          summary: 'string (optional)',
        },
      },
      publications: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          publisher: 'string',
          releaseDate: 'string (ISO date, optional)',
          url: 'string (optional)',
          summary: 'string (optional)',
        },
      },
      volunteer: {
        type: 'array of objects (optional)',
        fields: {
          organization: 'string',
          position: 'string',
          startDate: 'string (ISO date)',
          endDate: 'string (ISO date, optional)',
          url: 'string (optional)',
          summary: 'string (optional)',
          highlights: 'array of strings (optional)',
        },
      },
      interests: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          keywords: 'array of strings (optional)',
        },
      },
      references: {
        type: 'array of objects (optional)',
        fields: {
          name: 'string',
          reference: 'string',
        },
      },
      meta: {
        type: 'object (optional)',
        fields: {
          canonical: 'string (optional, valid URL)',
          version: 'string (optional)',
          lastModified: 'string (optional, ISO date)',
        },
      },
    },
  })
}

export async function POST() {
  return GET()
}
