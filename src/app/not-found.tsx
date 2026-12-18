import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ErrorScreen } from "@/components/shared/ErrorScreen";

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      title="This page went off the menu"
      description="The page you are looking for doesn't exist or may have been moved."
    >
      <Button nativeButton={false} render={<Link href="/" />}>
        Back to homepage
      </Button>
      <Button nativeButton={false} render={<Link href="/packages" />} variant="outline">
        Browse catering
      </Button>
    </ErrorScreen>
  );
}