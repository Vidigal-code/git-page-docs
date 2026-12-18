// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AiChatInfoPanel } from "@/widgets/ai-chat-drawer/ui/ai-chat-info-panel";

const ERASE = { eraseOnLock: true, autoLockSeconds: 10 } as const;
const SERVER = { kind: "ready", url: "https://ai.example.com/v1", model: "docs", tokenStorageKey: "jwt" } as const;

afterEach(cleanup);

const labels = {
  aiChatInfoTitle: "Como funciona",
  aiChatInfoIntro: "Intro",
  aiChatInfoHowTitle: "Como usar",
  aiChatInfoHowItems: "Passo um\nPasso dois\n",
  aiChatInfoFlowTitle: "O que pode acontecer",
  aiChatInfoFlowItems: "Bloqueia após {seconds}s",
  aiChatInfoRisksTitle: "Riscos",
  aiChatInfoRisksItems: "Risco A\nRisco B\nRisco C",
  aiChatInfoBackBtn: "Voltar",
};

describe("AiChatInfoPanel", () => {
  it("renders the sections, one list item per line, with the lock time filled in", () => {
    render(<AiChatInfoPanel labels={labels} settings={{ ...ERASE, autoLockSeconds: 45 }} onClose={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Como funciona" })).toBeTruthy();
    expect(screen.getByTestId("ai-chat-info-how").querySelectorAll("ol li")).toHaveLength(2);
    expect(screen.getByText("Bloqueia após 45s")).toBeTruthy();
    expect(screen.getByTestId("ai-chat-info-risks").querySelectorAll("li")).toHaveLength(3);
  });

  it("falls back to English copy and the default lock time", () => {
    render(<AiChatInfoPanel labels={{}} settings={ERASE} onClose={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "How the AI Assistant works" })).toBeTruthy();
    expect(screen.getByTestId("ai-chat-info-panel").textContent).toContain("after 10s");
    expect(screen.getByTestId("ai-chat-info-risks").querySelectorAll("li").length).toBeGreaterThan(3);
  });

  it("tells what the chat of this site does when it locks", () => {
    const worksOf = (eraseOnLock: boolean, autoLockSeconds = 10) => {
      cleanup();
      render(<AiChatInfoPanel labels={{}} settings={{ eraseOnLock, autoLockSeconds }} onClose={vi.fn()} />);
      return screen.getByTestId("ai-chat-info-works").textContent;
    };
    expect(worksOf(true)).toContain("Erase everything");
    expect(worksOf(true)).toContain("locks without erasing");
    expect(worksOf(false)).toContain("stay encrypted");
    expect(worksOf(false, 0)).toContain("stay encrypted");
    expect(worksOf(false)).not.toContain("Erase everything");
    expect(worksOf(false, 0)).not.toContain("0s");
  });

  it("explains the risks of the token when the site has its own server", () => {
    render(<AiChatInfoPanel labels={{}} settings={{ ...ERASE, server: SERVER }} onClose={vi.fn()} />);
    expect(screen.getByText(/never reaches your browser/)).toBeTruthy();
    expect(screen.getByTestId("ai-chat-info-risks").textContent).toContain("JWT");
    expect(screen.getByTestId("ai-chat-info-panel").textContent).not.toContain("paste your API key");
  });

  it("tells who publishes the site how to answer without a key in the browser", () => {
    render(<AiChatInfoPanel labels={{}} settings={ERASE} onClose={vi.fn()} />);
    const section = screen.getByTestId("ai-chat-info-keyless");
    expect(section.querySelector("h4")?.textContent).toBe("Without a key in the browser: the server of the site");
    expect(section.textContent).toContain("aiChatServer");
    expect(section.textContent).toContain("/chat/completions");
    expect(section.querySelectorAll("li")).toHaveLength(5);
    // It closes the guide, after the risks it answers.
    expect(screen.getByTestId("ai-chat-info-risks").compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("takes the text of that section from the language of the reader", () => {
    render(<AiChatInfoPanel labels={{ aiChatInfoKeylessTitle: "Sem chave", aiChatInfoKeylessItems: "Um\nDois" }} settings={ERASE} onClose={vi.fn()} />);
    const section = screen.getByTestId("ai-chat-info-keyless");
    expect(section.querySelector("h4")?.textContent).toBe("Sem chave");
    expect(section.querySelectorAll("li")).toHaveLength(2);
  });

  it("leaves that section out when the server of the site already answers", () => {
    render(<AiChatInfoPanel labels={{}} settings={{ ...ERASE, server: SERVER }} onClose={vi.fn()} />);
    expect(screen.queryByTestId("ai-chat-info-keyless")).toBeNull();
  });

  it("returns to the chat from the back button", () => {
    const onClose = vi.fn();
    render(<AiChatInfoPanel labels={labels} settings={ERASE} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
