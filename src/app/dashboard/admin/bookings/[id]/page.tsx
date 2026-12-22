import { AdminBookingDetails } from "@/components/admin/AdminBookingDetails";

export const metadata = { title: "Booking Details" };

export default async function AdminBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminBookingDetails id={id} />;
}