import Image from "next/image";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import type { ChatSuggestion } from "@/types";
import { ChatMarkdown } from "./ChatMarkdown";

export interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: ChatSuggestion[];
  error?: boolean;
  /** Messages created on the page (like the greeting) are never sent to the server */
  local?: boolean;
}

function SuggestionCard({ pkg }: { pkg: ChatSuggestion }) {
  return (
    <Link
      href={`/packages/${pkg.id}`}
      className="bg-card hover:border-navy flex items-center gap-3 rounded-xl border p-2 transition-colors"
    >
      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
        <Image src={pkg.image} alt="" fill sizes="56px" className="object-cover" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{pkg.name}</p>
        <p className="text-muted-foreground text-xs">
          {pkg.category} · min {pkg.minGuests} guests
        </p>
        <p className="text-navy text-sm font-bold">
          {formatPrice(pkg.pricePerPerson)}{" "}
          <span className="text-muted-foreground text-xs font-normal">per person</span>
        </p>
      </div>
    </Link>
  );
}

export function ChatBubble({ item, onRetry }: { item: ChatItem; onRetry?: () => void }) {
  const mine = item.role === "user";

  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[88%] space-y-2", mine && "items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
            mine && "bg-navy rounded-br-sm text-white",
            !mine && !item.error && "bg-muted rounded-bl-sm",
            item.error && "bg-destructive/10 text-destructive rounded-bl-sm"
          )}
        >
          {mine ? <p className="break-words whitespace-pre-wrap">{item.content}</p> : <ChatMarkdown text={item.content} />}
        </div>

        {item.suggestions?.map((pkg) => <SuggestionCard key={pkg.id} pkg={pkg} />)}

        {item.error && onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCcw className="size-3.5" /> Try again
          </Button>
        )}
      </div>
    </div>
  );
}
