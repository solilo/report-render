import { ReportViewer } from '@/components/ReportViewer'

export default function ReportPage({ params }: { params: { slug: string } }) {
  return <ReportViewer slug={params.slug} />
}
