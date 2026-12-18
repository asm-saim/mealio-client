import { Logo } from "./Logo";

export function ErrorScreen({
  code,
  title,
  description,
  children,
}: {
  code: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="bg-cream relative grid min-h-svh place-items-center overflow-hidden px-6 py-16">
      <div className="bg-saffron/20 absolute -top-24 -right-24 size-80 rounded-full blur-3xl" aria-hidden />
      <div className="bg-forest/10 absolute -bottom-24 -left-24 size-80 rounded-full blur-3xl" aria-hidden />

      <div className="relative z-10 max-w-lg text-center">
        <Logo className="mx-auto mb-10 w-fit" />
        <p className="font-heading text-forest text-8xl font-semibold sm:text-9xl">{code}</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="text-muted-foreground mt-3">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </main>
  );
}