import { NextResponse, type NextRequest } from 'next/server'
import { type ZodError } from 'zod'

export function createJsonResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status })
}

export function createErrorResponse(message: string, status = 400, details?: unknown) {
  const response: Record<string, unknown> = {
    error: message,
  }

  if (process.env.NODE_ENV === 'development' && details) {
    response.details = details
  }

  return NextResponse.json(response, { status })
}

export function createPdfResponse(pdfBuffer: Buffer, filename: string) {
  return new NextResponse(Buffer.from(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length.toString(),
    },
  })
}

export function handleZodError(error: ZodError<unknown>) {
  const fieldErrors = error.flatten().fieldErrors

  return createErrorResponse('Validation failed', 400, {
    fields: fieldErrors,
  })
}

export async function validateJsonRequest(request: NextRequest) {
  try {
    const body = await request.json()
    return { body, error: null }
  } catch {
    return {
      body: null,
      error: createErrorResponse('Invalid JSON in request body', 400),
    }
  }
}

