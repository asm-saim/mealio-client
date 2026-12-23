import { publicApi } from "@/lib/api";
import type { ChatSuggestion } from "@/types";

export const aiApi = {
  chat: async (messages: { role: "user" | "assistant"; content: string }[]) =>
    (
      await publicApi.post<{ data: { reply: string; suggestions: ChatSuggestion[] } }>(
        "/api/ai/chat",
        { messages },
        { timeout: 40_000 }
      )
    ).data.data,
};
