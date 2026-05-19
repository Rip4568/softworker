import { createJsonResponse } from '@/app/api/utils'

export const runtime = 'nodejs'

export async function GET() {
  return createJsonResponse({
    languages: [
      {
        code: 'pt_BR',
        name: 'Português (Brasil)',
        display: 'português',
      },
      {
        code: 'en_US',
        name: 'English (United States)',
        display: 'english',
      },
    ],
  })
}

export async function POST() {
  return GET()
}
