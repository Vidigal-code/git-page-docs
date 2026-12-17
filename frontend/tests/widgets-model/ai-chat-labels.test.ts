// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SITE_CONFIG_DEFAULTS, type LoadedDocsData } from "@/entities/docs";
import { AI_CHAT_CONVERSATION_FALLBACK } from "@/widgets/ai-chat-drawer/ui/ai-chat-conversation-copy";
import { AI_CHAT_INFO_FALLBACK } from "@/widgets/ai-chat-drawer/ui/ai-chat-info-copy";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";

const DATA = { config: { site: SITE_CONFIG_DEFAULTS } } as unknown as LoadedDocsData;

function labelsIn(language: string): Record<string, unknown> {
  return renderHook(() => useDocsShellLabels(DATA, language as never)).result.current as unknown as Record<string, unknown>;
}

const FALLBACK = { ...AI_CHAT_INFO_FALLBACK, ...AI_CHAT_CONVERSATION_FALLBACK };

describe("texts of the chat", () => {
  const keys = Object.keys(FALLBACK) as (keyof typeof FALLBACK)[];

  it("are in English the ones the component falls back to", () => {
    const labels = labelsIn("en");
    for (const key of keys) expect(labels[key], key).toBe(FALLBACK[key]);
  });

  it.each(["pt", "es"])("reach the chat translated to %s", (language) => {
    const labels = labelsIn(language);
    for (const key of keys) {
      expect(labels[key], key).toBeTruthy();
      expect(labels[key], key).not.toBe(FALLBACK[key]);
    }
    expect(labels.aiChatAutoEraseDesc).toContain("{seconds}");
    expect(labels.aiChatServerInvalid).toContain("{field}");
  });
});
