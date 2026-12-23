import Image from "next/image";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { getServerSession } from "@/lib/session";

const POINTS = [
  "Compare verified catering packages in one place",
  "Fixed per-person pricing, no negotiation",
  "Pay only after your event is delivered",
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  // Already signed in? Skip the login and register pages.
  const session = await getServerSession();
  if (session) redirect("/dashboard");

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden lg:block">
        <Image
          src="/hero/wedding.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="bg-forest-dark/75 absolute inset-0" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <Logo tone="light" />
          <div className="max-w-md">
            <h2 className="text-4xl leading-tight font-semibold">
              Catering for every celebration, booked without the back-and-forth.
            </h2>
            <ul className="mt-8 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-white/90">
                  <CheckCircle2 className="text-saffron mt-0.5 size-5 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-white/60">© {await getCurrentYear()} Mealio</p>
        </div>
      </aside>

      <main className="bg-background flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}