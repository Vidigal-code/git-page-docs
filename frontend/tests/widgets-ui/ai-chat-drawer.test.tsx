// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AiChatSettings, ReadyAiChatServer } from "@/entities/docs";
import { AiChatDrawer } from "@/widgets/ai-chat-drawer/ui/ai-chat-drawer";

const ICONS = {};
const LABELS = { aiChatPlaceholder: "Ask", aiChatSendBtn: "Send", aiChatConfigTitle: "Settings", aiChatLockBtn: "Lock" };
const ERASE: AiChatSettings = { eraseOnLock: true, autoLockSeconds: 10 };
const SERVER: ReadyAiChatServer = { kind: "ready", url: "https://ai.example.com/v1", model: "docs", tokenStorageKey: "my-jwt" };

const COOKIE_SERVER: ReadyAiChatServer = { kind: "ready", url: "https://ai.example.com/v1", model: "docs" };

const request = vi.fn<typeof fetch>();

function answer(content: string): Response {
  return new Response(`data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\ndata: [DONE]\n\n`);
}

function openDrawer(settings: AiChatSettings) {
  const drawer = (isOpen: boolean) => (
    <AiChatDrawer isOpen={isOpen} onClose={() => {}} icons={ICONS} labels={LABELS} settings={settings} />
  );
  const view = render(drawer(true));
  return { close: () => view.rerender(drawer(false)), reopen: () => view.rerender(drawer(true)) };
}

/** The password goes through 210,000 iterations, which takes seconds on a busy machine. */
const KEY_DERIVATION = { timeout: 8_000 };

async function configureKey() {
  fireEvent.change(await screen.findByTestId("drawer-password-input"), { target: { value: "pw-long" } });
  fireEvent.click(screen.getByTestId("drawer-unlock-button"));
  fireEvent.change(await screen.findByTestId("drawer-apikey-input", {}, KEY_DERIVATION), { target: { value: "sk-secret" } });
  fireEvent.click(screen.getByTestId("drawer-save-key"));
  await screen.findByPlaceholderText("Ask", {}, KEY_DERIVATION);
}

async function askQuestion(question: string) {
  fireEvent.change(screen.getByPlaceholderText("Ask"), { target: { value: question } });
  fireEvent.click(screen.getByTitle("Send"));
  await screen.findByText(question);
}

/** Lets the page stay idle; the lock measures time with the clock, not with its ticks. */
async function stayIdle(seconds: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

beforeEach(() => {
  // The clock moves only in `stayIdle`, so a slow machine does not erase the chat halfway through a test.
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  request.mockReset();
  request.mockImplementation(async () => answer("The answer"));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe("chat that erases everything", () => {
  it("never writes the key to the browser storage", async () => {
    openDrawer(ERASE);
    await configureKey();
    expect(window.sessionStorage).toHaveLength(0);
    expect(JSON.stringify(window.localStorage)).not.toContain("sk-secret");
  });

  it("erases the conversation, the key, the password and the provider after the idle time", async () => {
    openDrawer(ERASE);
    await configureKey();
    await askQuestion("What is this?");
    await screen.findByText("The answer");

    await stayIdle(6);
    expect(screen.getByTestId("ai-lock-dialog")).toBeTruthy();
    await stayIdle(5);

    expect(screen.queryByText("The answer")).toBeNull();
    expect(screen.getByTestId("ai-chat-erased")).toBeTruthy();
    expect(window.localStorage).toHaveLength(0);
    await configureKey();
    expect(screen.queryByText("What is this?")).toBeNull();
  });

  it("erases with the drawer closed too", async () => {
    const drawer = openDrawer(ERASE);
    await configureKey();
    drawer.close();
    await stayIdle(11);
    drawer.reopen();
    expect(await screen.findByText(/Create a local password/)).toBeTruthy();
  });

  it("gives time to find the key before there is anything to erase", async () => {
    openDrawer(ERASE);
    fireEvent.change(await screen.findByTestId("drawer-password-input"), { target: { value: "pw-long" } });
    fireEvent.click(screen.getByTestId("drawer-unlock-button"));
    await screen.findByTestId("drawer-apikey-input", {}, KEY_DERIVATION);
    await stayIdle(30);
    expect(screen.getByTestId("drawer-apikey-input")).toBeTruthy();
  });

  it("erases a key that was typed but never saved", async () => {
    openDrawer(ERASE);
    fireEvent.change(await screen.findByTestId("drawer-password-input"), { target: { value: "pw-long" } });
    fireEvent.click(screen.getByTestId("drawer-unlock-button"));
    fireEvent.change(await screen.findByTestId("drawer-apikey-input", {}, KEY_DERIVATION), { target: { value: "sk-secret" } });
    await stayIdle(11);
    expect(await screen.findByText(/Create a local password/)).toBeTruthy();
    expect(screen.queryByTestId("drawer-apikey-input")).toBeNull();
  });

  it("erases a question that was typed but never sent", async () => {
    openDrawer({ ...ERASE, server: COOKIE_SERVER });
    fireEvent.change(await screen.findByPlaceholderText("Ask"), { target: { value: "half a question" } });
    await stayIdle(11);
    expect(screen.getByPlaceholderText<HTMLTextAreaElement>("Ask").value).toBe("");
  });

  it("erases at once with the lock button", async () => {
    openDrawer(ERASE);
    await configureKey();
    fireEvent.click(screen.getByLabelText("Lock"));
    expect(await screen.findByText(/Create a local password/)).toBeTruthy();
  });
});

describe("chat that only locks", () => {
  it("keeps the key encrypted and asks for the password", async () => {
    openDrawer({ eraseOnLock: false, autoLockSeconds: 10 });
    await configureKey();
    await stayIdle(11);
    expect(await screen.findByText(/Enter your local password/)).toBeTruthy();
    expect(window.sessionStorage).toHaveLength(1);
    expect(JSON.stringify(window.sessionStorage)).not.toContain("sk-secret");
  });
});

describe("chat with the server of the site", () => {
  it("asks the server with the JWT and never asks for a key", async () => {
    window.localStorage.setItem("my-jwt", "jwt-of-ana");
    openDrawer({ ...ERASE, server: SERVER });
    await screen.findByPlaceholderText("Ask");
    expect(screen.queryByLabelText("Settings")).toBeNull();
    await askQuestion("Hello?");
    await screen.findByText("The answer");

    const [address, init] = request.mock.calls[0];
    expect(address).toBe("https://ai.example.com/v1/chat/completions");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer jwt-of-ana");
    expect(JSON.parse(String(init?.body))).toMatchObject({ model: "docs", stream: true });
  });

  it("erases the conversation after the idle time and keeps the login of the site", async () => {
    window.localStorage.setItem("my-jwt", "jwt-of-ana");
    openDrawer({ ...ERASE, server: SERVER });
    await screen.findByPlaceholderText("Ask");
    await askQuestion("Hello?");
    await screen.findByText("The answer");
    await stayIdle(11);
    expect(screen.queryByText("The answer")).toBeNull();
    expect(screen.getByPlaceholderText("Ask")).toBeTruthy();
    expect(window.localStorage.getItem("my-jwt")).toBe("jwt-of-ana");
  });

  it("sends a signed out reader to the login and goes on after it", async () => {
    openDrawer({ ...ERASE, server: { ...SERVER, loginUrl: "https://login.example.com" } });
    expect((await screen.findByTestId("ai-chat-sign-in")).getAttribute("href")).toBe("https://login.example.com");
    window.localStorage.setItem("my-jwt", "jwt-of-ana");
    fireEvent.click(screen.getByTestId("ai-chat-server-retry"));
    expect(await screen.findByPlaceholderText("Ask")).toBeTruthy();
  });

  it("tells that the configuration is wrong instead of asking for a key", async () => {
    openDrawer({ ...ERASE, server: { kind: "invalid", field: "url" } });
    expect((await screen.findByRole("alert")).textContent).toContain("aiChatServer.url");
    expect(screen.queryByTestId("drawer-password-input")).toBeNull();
  });

  it("asks to sign in again when the server refuses the session, and brings the conversation back", async () => {
    request.mockImplementation(async () => new Response("{}", { status: 401 }));
    openDrawer({ ...ERASE, server: { ...COOKIE_SERVER, loginUrl: "/login" } });
    fireEvent.change(await screen.findByPlaceholderText("Ask"), { target: { value: "Hello?" } });
    fireEvent.click(screen.getByTitle("Send"));
    expect((await screen.findByRole("status")).textContent).toMatch(/session has expired/i);
    expect(screen.getByTestId("ai-chat-sign-in").getAttribute("href")).toBe("/login");
    fireEvent.click(screen.getByTestId("ai-chat-server-retry"));
    expect(await screen.findByText("Hello?")).toBeTruthy();
  });
});

it("shows an answer without running what it carries", async () => {
  request.mockImplementation(async () => answer("**ok** <img src=x onerror=alert(1)>"));
  window.localStorage.setItem("my-jwt", "jwt");
  openDrawer({ ...ERASE, server: SERVER });
  await screen.findByPlaceholderText("Ask");
  await askQuestion("Hello?");
  expect((await screen.findByText("ok")).tagName).toBe("STRONG");
  expect(document.querySelector("img")).toBeNull();
});
