import { useCallback, useEffect, useState } from 'react';
import type { AiChatServer, ReadyAiChatServer } from '@/entities/docs';
import { readServerSession } from '../../../features/ask-ai/api/server-session';
import type { ResolvedChatCredentials } from '../../../features/ask-ai/model/use-ai-chat';
import type { ServerAccess } from './server-gate';

async function findAccess(server: ReadyAiChatServer): Promise<ServerAccess> {
    try {
        return (await readServerSession(server)) ? 'signedIn' : 'signedOut';
    } catch {
        return 'unreachable';
    }
}

/** Access of the reader to the server of the site, checked again each time the chat opens. */
export function useServerAccess(server: AiChatServer | undefined, isOpen: boolean) {
    const [access, setAccess] = useState<ServerAccess>('checking');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!isOpen || server?.kind !== 'ready') return undefined;
        let ignore = false;
        void findAccess(server).then((found) => {
            if (!ignore) setAccess(found);
        });
        return () => {
            ignore = true;
        };
    }, [isOpen, server, attempt]);

    const resolveServerCredentials = useCallback(async (): Promise<ResolvedChatCredentials | null> => {
        if (server?.kind !== 'ready') return null;
        const session = await readServerSession(server);
        return session && { providerAndModel: '', server: { url: server.url, model: server.model, session } };
    }, [server]);

    const checkAgain = useCallback(() => {
        setAccess('checking');
        setAttempt((count) => count + 1);
    }, []);
    const expireAccess = useCallback(() => setAccess('expired'), []);

    return { access, checkAgain, expireAccess, resolveServerCredentials };
}
