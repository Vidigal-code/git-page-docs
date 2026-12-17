import { loadAiChatSettings } from '@/processes/ai-chat-settings';
import { AiConsoleView } from './ai-console-view';

export default async function AiConsolePage() {
  return <AiConsoleView settings={await loadAiChatSettings()} />;
}
