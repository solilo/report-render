import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  // Join the slug array to form the full slug path
  const slug = params.slug.join('/')

  const report = await prisma.report.findUnique({
    where: { slug },
    include: {
      project: true,
      tagsToReports: {
        include: {
          tag: true,
        },
      },
      versions: {
        orderBy: { version: 'desc' },
      },
    },
  })

  if (!report) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Transform to match expected format
  const transformedReport = {
    ...report,
    tags: report.tagsToReports.map(tr => ({ tag: tr.tag })),
  }

  return NextResponse.json({ report: transformedReport })
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  // Join the slug array to form the full slug path
  const slug = params.slug.join('/')

  const body = await request.json()
  const { content, contentType, commitMsg } = body

  const report = await prisma.report.findUnique({
    where: { slug },
    include: { versions: { orderBy: { version: 'desc' } } },
  })

  if (!report) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const nextVersion = (report.versions[0]?.version || 0) + 1

  await prisma.version.create({
    data: {
      reportId: report.id,
      version: nextVersion,
      content,
      contentType,
      commitMsg,
    },
  })

  await prisma.report.update({
    where: { id: report.id },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ success: true })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  // Join the slug array to form the full slug path
  const slug = params.slug.join('/')

  const { adminPassword } = await request.json()

  // 验证管理员密码
  if (adminPassword !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.report.delete({ where: { slug } })

  return NextResponse.json({ success: true })
}
