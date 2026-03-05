import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')
  const tag = searchParams.get('tag')
  const project = searchParams.get('project')

  const where: any = { isPublished: true }

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ]
  }

  if (tag) {
    where.tagsToReports = {
      some: {
        tag: { name: tag }
      }
    }
  }

  if (project) {
    where.project = { name: project }
  }

  const reports = await prisma.report.findMany({
    where,
    include: {
      project: true,
      tagsToReports: {
        include: {
          tag: true,
        },
      },
      versions: {
        orderBy: { version: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Transform the data to match expected format
  const transformedReports = reports.map(report => ({
    ...report,
    tags: report.tagsToReports.map(tr => ({ tag: tr.tag })),
  }))

  return NextResponse.json({ reports: transformedReports })
}
