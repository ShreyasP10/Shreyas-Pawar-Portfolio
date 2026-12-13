import { NextResponse } from 'next/server'
import { loadProjects } from '@/lib/site/github'

export async function GET() {
  const result = await loadProjects()
  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
