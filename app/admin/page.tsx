import { AdminReportList } from '@/components/AdminReportList'

export default function AdminPage() {
  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold mb-6">管理后台</h1>
      <AdminReportList />
    </div>
  )
}
