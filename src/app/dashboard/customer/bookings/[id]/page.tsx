import { CustomerBookingDetails } from "@/components/booking/CustomerBookingDetails";

export const metadata = { title: "Booking Details" };

export default async function CustomerBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerBookingDetails id={id} />;
}