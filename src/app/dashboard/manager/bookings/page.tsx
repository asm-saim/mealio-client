import { ManagerRequests } from "@/components/booking/ManagerRequests";

export const metadata = { title: "Booking Requests" };

export default function ManagerBookingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Booking Requests</h1>
        <p className="text-muted-foreground mt-1">
          Review requests from customers and accept or reject them based on your availability.
        </p>
      </div>
      <ManagerRequests />
    </div>
  );
}