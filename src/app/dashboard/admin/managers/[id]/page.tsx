import { ManagerDetail } from "@/components/admin/ManagerDetail";

export const metadata = { title: "Caterer Details" };

export default async function AdminManagerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ManagerDetail id={id} />;
}