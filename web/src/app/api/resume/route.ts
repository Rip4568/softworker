import { type NextRequest } from 'next/server'
import { pdfRequestSchema } from '@/schemas/pdf.schema'
import { validateResume } from '@/schemas/resume.schema'
import { createJsonResponse, createErrorResponse, validateJsonRequest, handleZodError } from '@/app/api/utils'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const { body, error } = await validateJsonRequest(request)

  if (error) {
    return error
  }

  try {
    const parsed = pdfRequestSchema.parse(body)

    const validationState = validateResume(parsed.resume, parsed.language)

    if (validationState.issues.length > 0) {
      return createErrorResponse('Resume validation failed', 400, {
        issues: validationState.issues,
        byPath: validationState.byPath,
      })
    }

    return createJsonResponse({
      success: true,
      message: 'Resume is valid',
      resume: parsed.resume,
      language: parsed.language,
      validationState,
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Zod')) {
      return handleZodError(error as unknown as import('zod').ZodError<unknown>)
    }

    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to validate resume',
      400,
    )
  }
}

export async function GET() {
  return createJsonResponse({
    message: 'Resume API',
    endpoints: {
      'POST /api/resume': 'Validate a resume',
      'POST /api/resume/pdf': 'Generate a PDF from a resume',
      'POST /api/resume/preview': 'Generate HTML preview from a resume',
      'GET /api/resume/languages': 'Get supported languages',
    },
  })
}
