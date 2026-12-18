/**
 * @file ai-chat-info-copy.ts
 * @description English copy of the AI chat "How it works" tab: the fallback when a
 * langmenu key is missing, with the same text as the `en` bundle.
 */
export const AI_CHAT_INFO_FALLBACK = {
    aiChatInfoTitle: 'How the AI Assistant works',
    aiChatInfoIntro: 'The assistant answers questions about this documentation using an AI provider you choose (OpenAI, Anthropic Claude, Google Gemini or a local Ollama). This site has no server of its own: your browser talks directly to the provider with your own API key. Read the risks before using it.',
    aiChatInfoWorksTitle: 'How it works',
    aiChatInfoWorksItems: [
        'Local password: the first time, you create a password. It never leaves this browser and is never stored; it only derives the encryption key (PBKDF2-SHA-256, 210,000 iterations).',
        'Encrypted session vault: your API keys are kept encrypted with AES-256-GCM in this tab only and erased when the tab or the browser closes; nothing stays saved on the computer. Without the password the data is unreadable.',
        'Unlocking: while the chat is unlocked, the password is kept only in this page\'s memory. The API key itself is not kept decrypted.',
        'Each question: the key is decrypted at the moment you send, used for that single request and released when the answer ends.',
        'Request: the question, the recent conversation and the text of the page you are reading are sent over HTTPS directly to the chosen provider, which streams the answer back.',
    ].join('\n'),
    aiChatInfoEraseItems: [
        'Erase everything: after {seconds}s without use, the page erases every conversation, the attachments, the key, the password and the chosen provider. The time does not count while the AI answers.',
        'Padlock: locks without erasing. The keys and the conversations stay encrypted in the memory of this page, with no time limit, until you type the password.',
        'Nothing on disk: the key and the history stay only in the memory of this page, so reloading or closing the page erases them too. You enter the key again in every session.',
    ].join('\n'),
    aiChatInfoLockItems: [
        'Padlock: removes the password from the page and brings back the password screen. The keys and the conversations of the session stay encrypted, and the password brings them back.',
        'Inactivity: after {seconds}s without use, the chat locks in the same way.',
    ].join('\n'),
    aiChatInfoHowTitle: 'How to use',
    aiChatInfoHowItems: [
        'Create a local password (at least 4 characters; a long, unique password is safer). Write it down: it cannot be recovered.',
        'Pick the provider and model, then paste your API key. For Ollama, enter the address of your local server (for example http://localhost:11434).',
        'Ask about the page you are reading; the answer appears in real time. You can attach images to providers that support them.',
        'Open as many conversations as you want with the + button; each one can use a different AI, chosen with the gear.',
        'When you step away, press the padlock: the chat is locked and your password brings everything back.',
        'Header buttons: speech bubble goes back to the chat; clock opens the history; exclamation mark opens this guide; bubble with an X clears the conversation; database erases everything; gear changes the AI or the key; padlock locks.',
    ].join('\n'),
    aiChatInfoFlowTitle: 'What can happen',
    aiChatInfoFlowItems: [
        'Wrong password: the vault does not open and nothing is erased. You can try again as many times as you want.',
        'Forgot the password: "Reset password" erases every saved key, the conversations and the password; then you create a new password and paste the keys again.',
        'Inactivity: a countdown appears before {seconds}s without using the chat are over. One button keeps the session; otherwise it ends.',
        'Temporary provider error (rate limit, busy or unavailable server): the request is retried automatically up to 3 times. If it keeps failing, a message ending in "Try again!" appears.',
        'Invalid, expired or unfunded key: the provider refuses the request and an authentication error appears. Update the key with the gear button.',
        'Model retired by the provider: the chat switches automatically to that provider\'s default model.',
        'Ollama: it must be running on your computer and allow requests from this site (CORS). Otherwise a connection error appears.',
        'No internet or a blocking network: the request fails with a connection error; nothing is lost.',
        'Closing the tab or the browser, or opening another tab: the session vault is erased, so you create a password and paste the key again.',
    ].join('\n'),
    aiChatInfoRisksTitle: 'Risks you take',
    aiChatInfoRisksItems: [
        'The key travels in every request. Anyone using this computer with the developer tools open (Network tab) can see it while you chat. It always goes in a request header, never in the URL.',
        'No site can erase the Network tab, the browser history or what the provider already received. To clear the Network tab, close the developer tools.',
        'A weak password can be guessed by someone who copies this tab\'s storage while it is open. Use a long password you do not use anywhere else.',
        'Locking removes the password from the page, but the browser frees that memory only later. Do not use the assistant on shared or public computers.',
        'Browser extensions with access to this site can read what the page sees, including the key while it is decrypted. Use a browser profile without unknown extensions.',
        'Your questions, the conversation and the text of the current page are sent to the chosen provider and fall under its privacy policy. Do not send passwords, personal data or confidential information.',
        'Usage is billed to your provider account. Set spending limits in the provider\'s dashboard and revoke the key right away if you suspect a leak.',
        'AI answers can be wrong or invented. Check important information in the documentation itself.',
    ].join('\n'),
    aiChatInfoServerIntro: 'The assistant answers questions about this documentation through the server of this site. You do not need an API key: the key of the AI provider stays on the server and never reaches your browser. Read the risks before using it.',
    aiChatInfoServerWorksItems: [
        'Identification: the chat uses the access token (JWT) that the login of this site gave you.',
        'Each question: the question, the recent conversation and the text of the page you are reading are sent over HTTPS to the server of this site, with the token in a cookie or in a header.',
        'Server: it checks the token, asks the AI provider with its own key and returns the answer.',
    ].join('\n'),
    aiChatInfoServerEraseItems: [
        'Erasing the conversation: after {seconds}s without use, the page erases every conversation and the attachments. The time does not count while the AI answers. Your login on the site does not change.',
    ].join('\n'),
    aiChatInfoServerHowItems: [
        'Sign in to this site.',
        'Open the chat and ask about the page you are reading; the answer appears in real time.',
        'Open as many conversations as you want with the + button.',
        'Header buttons: speech bubble goes back to the chat; clock opens the history; exclamation mark opens this guide; bubble with an X clears the conversation.',
    ].join('\n'),
    aiChatInfoServerFlowItems: [
        'Signed out: the chat asks you to sign in to the site before asking.',
        'Expired session: the server refuses the token and the chat asks you to sign in again.',
        'Too many questions or a busy server: the request is retried automatically up to 3 times; after that, a message ending in "Try again!" appears.',
        'Server down: a connection error appears and nothing is lost.',
    ].join('\n'),
    aiChatInfoServerRisksItems: [
        'The token (JWT) travels in every request. Anyone using this computer with the developer tools open (Network tab) can see it and use it until it expires. The key of the provider does not appear there.',
        'No site can erase the Network tab, the browser history or what the server already received. To clear the Network tab, close the developer tools.',
        'Browser extensions with access to this site can read the conversation and the token. Use a browser profile without unknown extensions.',
        'Your questions, the conversation and the text of the current page go through the server of this site, which may record them, and through the AI provider it uses. Do not send passwords, personal data or confidential information.',
        'Sign out when you finish on shared or public computers: the chat erases the conversation, but does not end your login.',
        'AI answers can be wrong or invented. Check important information in the documentation itself.',
    ].join('\n'),
    aiChatInfoKeylessTitle: 'Without a key in the browser: the server of the site',
    aiChatInfoKeylessItems: [
        'For who publishes this site: the chat can also answer through a server of yours, which keeps the key of the AI provider. No key reaches the browser of the reader, and nobody types one.',
        'How to turn it on: in the configuration of the site, set site.aiChatServer with the url of the server. The chat sends each question to <url>/chat/completions, in the chat-completions format.',
        'Who asks: the server recognizes the reader by the session cookie of the site (the recommended way, HttpOnly) or by a token (JWT) found through tokenEndpoint or tokenStorageKey. loginUrl is the page where the reader signs in.',
        'On the server: check the cookie or the token, call the provider with your key (for example in the x-api-key or Authorization header) and stream the answer back. Allow requests (CORS) only from the address of this site.',
        'With the server on, the chat asks for no local password and no API key, and this guide describes that mode instead. Only the configuration of the published site counts; the one of a visited repository is ignored.',
    ].join('\n'),
    aiChatInfoBackBtn: 'Back to chat',
};

export type AiChatInfoLabels = Partial<typeof AI_CHAT_INFO_FALLBACK>;
