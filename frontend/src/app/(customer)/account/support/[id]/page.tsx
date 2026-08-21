import { SupportRequestDetail } from "@/components/features/support-request-detail";

export default async function SupportRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupportRequestDetail id={id} />;
}
