import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateSlug, ensureUniqueSlug } from '@/lib/slug'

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

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { title, content, contentType, description, projectName, tags } = body

  // 生成唯一 slug
  const baseSlug = generateSlug(title)
  const slug = await ensureUniqueSlug(baseSlug)

  // 处理项目
  let project = null
  if (projectName) {
    project = await prisma.project.upsert({
      where: { name: projectName },
      update: {},
      create: { name: projectName },
    })
  }

  // 创建报告
  const report = await prisma.report.create({
    data: {
      slug,
      title,
      description,
      projectId: project?.id,
      versions: {
        create: {
          content,
          contentType,
          version: 1,
        },
      },
      tagsToReports: tags ? {
        create: await Promise.all(
          tags.map(async (tagName: string) => {
            const tag = await prisma.tag.upsert({
              where: { name: tagName },
              update: {},
              create: { name: tagName },
            })
            return { tagId: tag.id }
          })
        ),
      } : undefined,
    },
    include: {
      project: true,
      tagsToReports: {
        include: {
          tag: true,
        },
      },
      versions: true,
    },
  })

  // Transform to match expected format
  const transformedReport = {
    ...report,
    tags: report.tagsToReports.map(tr => ({ tag: tr.tag })),
  }

  return NextResponse.json({ report: transformedReport }, { status: 201 })
}
