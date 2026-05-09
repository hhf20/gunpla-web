import { NextRequest } from 'next/server'

import { POST as createModelSubmission } from '@/app/api/model-submissions/route'

export async function POST(request: NextRequest) {
  return createModelSubmission(request)
}
