import { UserAvatar } from "@/components/layout/UserAvatar";

export function UserCell({
  title,
  sub,
  image,
}: {
  title: string;
  sub?: string;
  image?: string | null;
}) {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={title} image={image} className="size-10 shrink-0" />
      <div className="min-w-0">
        <p className="truncate font-medium">{title}</p>
        {sub && <p className="text-muted-foreground truncate text-xs">{sub}</p>}
      </div>
    </div>
  );
}