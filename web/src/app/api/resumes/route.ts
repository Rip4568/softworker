import { type NextRequest } from 'next/server'
import { pdfRequestSchema } from '@/schemas/pdf.schema'
import { validateResume } from '@/schemas/resume.schema'
import { createJsonResponse, createErrorResponse, validateJsonRequest, handleZodError } from '@/app/api/utils'
import { listResumes, createResume } from '@/lib/resume.repository'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const resumes = listResumes()

    return createJsonResponse({
      success: true,
      data: resumes.map(({ id, name, language, created_at, updated_at, resume }) => ({
        id,
        name,
        language,
        created_at,
        updated_at,
        resume,
      })),
      total: resumes.length,
    })
  } catch (error) {
    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to list resumes',
      500,
    )
  }
}

export async function POST(request: NextRequest) {
  const { body, error } = await validateJsonRequest(request)

  if (error) return error

  try {
    const parsed = pdfRequestSchema.parse(body)

    const validationState = validateResume(parsed.resume, parsed.language)

    if (validationState.issues.length > 0) {
      return createErrorResponse('Resume validation failed', 400, {
        issues: validationState.issues,
        byPath: validationState.byPath,
      })
    }

    const name = (parsed.resume.basics as { name?: string })?.name ?? 'Unnamed'
    const id = crypto.randomUUID()

    const saved = createResume(id, name, parsed.language, parsed.resume)

    return createJsonResponse(
      {
        success: true,
        data: { ...saved, resume_json: undefined },
      },
      201,
    )
  } catch (error) {
    if (error instanceof Error && error.message.includes('Zod')) {
      return handleZodError(error as unknown as import('zod').ZodError<unknown>)
    }

    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to save resume',
      400,
    )
  }
}
