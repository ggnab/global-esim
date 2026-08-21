import { AdminSupportRequestDetail } from "@/components/features/admin-support-request-detail";

export default async function AdminSupportRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminSupportRequestDetail id={id} />;
}
