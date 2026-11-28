// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { MermaidConfig } from 'mermaid';
import { HighlightedMarkdown } from '@/features/source-code-highlight';
import { markdownToHtml } from '@/entities/docs/api/utils/markdown';

const { renderDiagram, initialize } = vi.hoisted(() => ({
  renderDiagram: vi.fn<(id: string, source: string) => Promise<{ svg: string }>>(),
  initialize: vi.fn<(config: MermaidConfig) => void>(),
}));
vi.mock('mermaid', () => ({ default: { render: renderDiagram, initialize } }));
vi.mock('shiki', () => ({ bundledLanguages: {}, bundledLanguagesAlias: {} }));
const SOURCE = 'flowchart LR\n  A[Start] --> B[Finish]\n';
const SVG = '<svg role="img" aria-label="Flowchart"><text>Start</text><text>Finish</text></svg>';
beforeEach(() => {
  renderDiagram.mockReset();
  initialize.mockReset();
  renderDiagram.mockResolvedValue({ svg: SVG });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('renders a Mermaid diagram while retaining its original source and surrounding Markdown', async () => {
  const html = markdownToHtml('# Guide\n\n```mermaid\n' + SOURCE + '```\n\nAfter diagram.');
  const { container } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Flowchart' })).toBeTruthy());
  expect(container.querySelector('code.language-mermaid')?.textContent).toBe(SOURCE);
  expect(screen.getByRole('heading', { name: 'Guide' })).toBeTruthy();
  expect(screen.getByText('After diagram.')).toBeTruthy();
  expect(initialize).toHaveBeenCalledWith(expect.objectContaining({
    securityLevel: 'strict', startOnLoad: false, htmlLabels: false, suppressErrorRendering: true,
    maxTextSize: 50_000, maxEdges: 500,
    secure: expect.arrayContaining([
      'secure', 'securityLevel', 'startOnLoad', 'maxTextSize', 'maxEdges', 'suppressErrorRendering',
      'htmlLabels', 'themeCSS', 'dompurifyConfig', 'theme', 'themeVariables', 'fontFamily', 'altFontFamily',
    ]),
  }));
});
it('keeps guide targets inside diagram source visible after rendering', async () => {
  const html = '<pre id="diagram-source"><code class="language-mermaid">flowchart LR\n  <mark id="start-node" data-markdown-marker="start">A[Start]</mark> --&gt; B[Finish]\n</code></pre>';
  const { container } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Flowchart' })).toBeTruthy());
  const disclosure = container.querySelector('details');
  expect(disclosure?.open).toBe(true);
  expect(container.querySelector('#start-node')?.textContent).toBe('A[Start]');
  expect(container.querySelector('#diagram-source')?.tagName).toBe('PRE');
});
it('restores readable source when a later theme render fails', async () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const html = markdownToHtml('```mermaid\n' + SOURCE + '```');
  const { container, rerender } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Flowchart' })).toBeTruthy());
  renderDiagram.mockRejectedValueOnce(new Error('Diagram rendering failed'));
  rerender(<HighlightedMarkdown html={html} theme={{ mode: 'dark' }} />);
  await waitFor(() => expect(warning).toHaveBeenCalled());
  expect(screen.queryByRole('img', { name: 'Flowchart' })).toBeNull();
  expect(container.querySelector('details')?.open).toBe(true);
  expect(container.querySelector('code.language-mermaid')?.textContent).toBe(SOURCE);
});

it('keeps source readable when a malformed diagram fails without affecting ordinary code', async () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  renderDiagram.mockRejectedValueOnce(new Error('Parse error'));
  const html = markdownToHtml('```mermaid\nmalformed diagram\n```\n\n```json\n{"ok":true}\n```');
  const { container } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(warning).toHaveBeenCalled());
  expect(container.querySelector('code.language-mermaid')?.textContent).toBe('malformed diagram\n');
  expect(container.querySelector('code.language-json')?.textContent).toBe('{"ok":true}\n');
  expect(container.querySelector('details, svg')).toBeNull();
});

it('ignores a previous document that finishes rendering after navigation', async () => {
  let finishFirst: (result: { svg: string }) => void = () => {};
  renderDiagram.mockImplementationOnce(() => new Promise<{ svg: string }>(resolve => { finishFirst = resolve; }));
  renderDiagram.mockResolvedValueOnce({ svg: '<svg role="img" aria-label="Second diagram"><text>Second</text></svg>' });
  const { container, rerender } = render(<HighlightedMarkdown html={markdownToHtml('```mermaid\n' + SOURCE + '```')} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(renderDiagram).toHaveBeenCalledTimes(1));
  rerender(<HighlightedMarkdown html={markdownToHtml('```mermaid\nflowchart LR\n  C[Second]\n```')} theme={{ mode: 'dark' }} />);
  expect(container.textContent).toContain('C[Second]');
  expect(container.textContent).not.toContain('A[Start]');
  await act(async () => { finishFirst({ svg: SVG }); });
  await waitFor(() => expect(screen.getByRole('img', { name: 'Second diagram' })).toBeTruthy());
  expect(screen.queryByRole('img', { name: 'Flowchart' })).toBeNull();
  expect(initialize.mock.calls.map(([config]) => config.theme)).toEqual(['default', 'dark']);
});

it('preserves disclosure state, focused controls and source scrolling while the theme changes', async () => {
  const html = '<details id="authored"><summary>Read more</summary>Author content</details>' + markdownToHtml('```mermaid\n' + SOURCE + '```');
  const { container, rerender } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Flowchart' })).toBeTruthy());
  const authored = container.querySelector<HTMLDetailsElement>('#authored')!;
  const pre = container.querySelector('pre')!;
  const sourceDisclosure = pre.parentElement as HTMLDetailsElement;
  const summary = sourceDisclosure.querySelector('summary')!;
  authored.open = true;
  sourceDisclosure.open = true;
  pre.scrollLeft = 120;
  summary.focus();
  renderDiagram.mockResolvedValueOnce({ svg: '<svg role="img" aria-label="Dark flowchart"><text>Start</text></svg>' });
  rerender(<HighlightedMarkdown html={html} theme={{ mode: 'dark' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Dark flowchart' })).toBeTruthy());
  expect(container.querySelector('#authored')).toBe(authored);
  expect(authored.open).toBe(true);
  expect(sourceDisclosure.open).toBe(true);
  expect(document.activeElement).toBe(summary);
  expect(container.querySelector('pre')).toBe(pre);
  expect(pre.scrollLeft).toBe(120);
});

it('leaves empty and oversized diagram sources readable while rendering a valid neighboring diagram', async () => {
  const oversized = 'x'.repeat(50_001);
  const html = markdownToHtml('```mermaid\n```\n\n```mermaid\n' + oversized + '\n```\n\n```mermaid\n' + SOURCE + '```');
  const { container } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Flowchart' })).toBeTruthy());
  const sources = container.querySelectorAll('code.language-mermaid');
  expect(sources).toHaveLength(3);
  expect(sources[0].textContent).toBe('\n');
  expect(sources[1].textContent).toBe(oversized + '\n');
  expect(sources[1].closest('details')).toBeNull();
  expect(renderDiagram).toHaveBeenCalledTimes(1);
});

it('does not initialize diagrams for ordinary Markdown or unlabelled code', async () => {
  const { container } = render(<HighlightedMarkdown html={markdownToHtml('Readable text.\n\n```\nflowchart LR\n A --> B\n```')} theme={{ mode: 'light' }} />);
  await vi.dynamicImportSettled();
  expect(container.textContent).toContain('Readable text.');
  expect(container.querySelector('pre code')?.textContent).toBe('flowchart LR\n A --> B\n');
  expect(initialize).not.toHaveBeenCalled();
  expect(renderDiagram).not.toHaveBeenCalled();
});

it('gives diagrams in separate Markdown instances distinct rendering identities', async () => {
  const html = markdownToHtml('```mermaid\n' + SOURCE + '```');
  render(<><HighlightedMarkdown html={html} theme={{ mode: 'light' }} /><HighlightedMarkdown html={html} theme={{ mode: 'dark' }} /></>);
  await waitFor(() => expect(screen.getAllByRole('img', { name: 'Flowchart' })).toHaveLength(2));
  const diagramIds = renderDiagram.mock.calls.map(([id]) => id);
  expect(new Set(diagramIds).size).toBe(2);
  expect(initialize.mock.calls.map(([config]) => config.theme)).toEqual(['default', 'dark']);
});

it('keeps an authored disclosure closed when its diagram cannot render', async () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  renderDiagram.mockRejectedValueOnce(new Error('Parse error'));
  const html = '<details><summary>Optional example</summary><pre><code class="language-mermaid">invalid diagram</code></pre></details>';
  const { container } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(warning).toHaveBeenCalled());
  expect(container.querySelector('details')?.open).toBe(false);
  expect(container.querySelector('code')?.textContent).toBe('invalid diagram');
});

it('renders the current document without waiting for obsolete diagrams still in the queue', async () => {
  let finishFirst: (result: { svg: string }) => void = () => {};
  const firstRender = new Promise<{ svg: string }>(resolve => { finishFirst = resolve; });
  renderDiagram.mockImplementation((_id, source) => {
    if (source.includes('A1')) return firstRender;
    if (source.includes('A2')) return new Promise<{ svg: string }>(() => undefined);
    return Promise.resolve({ svg: '<svg role="img" aria-label="Current diagram"><text>Current</text></svg>' });
  });
  const previous = markdownToHtml('```mermaid\nflowchart LR\n A1[First]\n```\n\n```mermaid\nflowchart LR\n A2[Obsolete]\n```');
  const current = markdownToHtml('```mermaid\nflowchart LR\n B[Current]\n```');
  const { rerender } = render(<HighlightedMarkdown html={previous} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(renderDiagram).toHaveBeenCalledTimes(1));
  rerender(<HighlightedMarkdown html={current} theme={{ mode: 'dark' }} />);
  await act(async () => { finishFirst({ svg: SVG }); });
  await waitFor(() => expect(screen.getByRole('img', { name: 'Current diagram' })).toBeTruthy());
  expect(renderDiagram.mock.calls.map(([, source]) => source)).toEqual([
    'flowchart LR\n A1[First]\n', 'flowchart LR\n B[Current]\n',
  ]);
});

it('removes navigation anchors from Mermaid output while preserving their labels and SVG resources', async () => {
  renderDiagram.mockResolvedValueOnce({
    svg: '<svg role="img" aria-label="Diagram without navigation" xmlns:xlink="http://www.w3.org/1999/xlink"><a href="https://example.com/"><text>Readable href label</text></a><a xlink:href="https://example.com/other"><g><text>Readable xlink label</text></g></a><defs><marker id="diagram-arrow"><path d="M0,0 L5,5" /></marker></defs><path marker-end="url(#diagram-arrow)" /><image href="https://example.com/image.png" /></svg>',
  });
  const html = markdownToHtml('```mermaid\nflowchart LR\n A[Readable]\n click A href "https://example.com/" "Open"\n```');
  const { container } = render(<HighlightedMarkdown html={html} theme={{ mode: 'light' }} />);
  await waitFor(() => expect(screen.getByRole('img', { name: 'Diagram without navigation' })).toBeTruthy());
  expect(container.querySelector('svg a')).toBeNull();
  expect(screen.getByText('Readable href label')).toBeTruthy();
  expect(screen.getByText('Readable xlink label')).toBeTruthy();
  expect(container.querySelector('svg path[marker-end]')?.getAttribute('marker-end')).toBe('url(#diagram-arrow)');
  expect(container.querySelector('svg image')?.getAttribute('href')).toBe('https://example.com/image.png');
});
