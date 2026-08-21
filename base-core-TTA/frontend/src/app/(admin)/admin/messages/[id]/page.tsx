import { AdminSupportRequestDetail } from "@/components/features/admin-support-request-detail";

export default async function AdminMessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminSupportRequestDetail id={id} backHref="/admin/messages" backLabel="Về danh sách tin nhắn" />;
}
