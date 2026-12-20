import { CustomerBookings } from "@/components/booking/CustomerBookings";

export const metadata = { title: "My Bookings" };

export default function CustomerBookingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">My Bookings</h1>
        <p className="text-muted-foreground mt-1">
          Track your catering requests from submission to completion.
        </p>
      </div>
      <CustomerBookings />
    </div>
  );
}