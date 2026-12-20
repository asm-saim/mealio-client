import { ManagerBookingDetails } from "@/components/booking/ManagerBookingDetails";

export const metadata = { title: "Booking Details" };

export default async function ManagerBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ManagerBookingDetails id={id} />;
}