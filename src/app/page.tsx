import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-semibold">Mealio</h1>
      <p className="text-muted-foreground">Catering made simple. Setup complete.</p>
      <div className="flex gap-3">
        <Button>Explore Catering Services</Button>
        <Button variant="outline">Become a Catering Partner</Button>
      </div>
      <div className="flex gap-2">
        <span className="bg-forest size-8 rounded-full" />
        <span className="bg-saffron size-8 rounded-full" />
        <span className="bg-terracotta size-8 rounded-full" />
      </div>
    </main>
  );
}