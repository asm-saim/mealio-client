import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ErrorScreen } from "@/components/shared/ErrorScreen";
import { getDashboardPath } from "@/constants/routes";
import { getServerSession } from "@/lib/session";

export const metadata = { title: "Access denied" };

export default async function UnauthorizedPage() {
  const session = await getServerSession();
  const role = (session?.user as { role?: string } | undefined)?.role;

  return (
    <ErrorScreen
      code="403"
      title="You can't access this page"
      description={
        session
          ? "Your account doesn't have permission to view this page."
          : "Please sign in with an account that has access to this page."
      }
    >
      <Button nativeButton={false} render={<Link href="/" />}>
        Back to homepage
      </Button>
      {session ? (
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href={getDashboardPath(role)} />}
        >
          Go to my dashboard
        </Button>
      ) : (
        <Button nativeButton={false} variant="outline" render={<Link href="/login" />}>
          Sign in
        </Button>
      )}
    </ErrorScreen>
  );
}