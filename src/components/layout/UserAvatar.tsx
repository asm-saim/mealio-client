import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, getInitials } from "@/lib/utils";

export function UserAvatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("size-10", className)}>
      {/* no-referrer stops Google from blocking avatar images */}
      <AvatarImage src={image ?? undefined} alt={name} referrerPolicy="no-referrer" />
      <AvatarFallback className="bg-forest text-primary-foreground text-sm font-semibold">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}