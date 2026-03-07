import { ReportViewer } from '@/components/ReportViewer'

export default function ReportPage({ params }: { params: { slug: string[] } }) {
  // Join the slug array with slashes to form the full slug path
  const fullSlug = params.slug.join('/')
  return <ReportViewer slug={fullSlug} />
}
