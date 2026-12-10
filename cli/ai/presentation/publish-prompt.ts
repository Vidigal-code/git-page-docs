import { askConfirm, askText, note } from '../../presentation/ui/clack';
import { askSitePath, pagesSiteUrl } from '../../presentation/ui/publish-prompts';
import type { PublishTarget } from '../core/models/ai-cli-config';

const OWNER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/;
const REPO_PATTERN = /^[\w.-]{1,100}$/;
const RELATIVE_DIRECTORY_NAMES = new Set(['.', '..']);

function validateOwner(value: string): string | undefined {
    return OWNER_PATTERN.test(value.trim()) ? undefined : 'Provide a valid GitHub user or organization name.';
}

function validateRepo(value: string): string | undefined {
    const name = value.trim();
    const valid = REPO_PATTERN.test(name) && !RELATIVE_DIRECTORY_NAMES.has(name);
    return valid ? undefined : 'Provide a valid GitHub repository name.';
}

/**
 * Asks whether the generated documentation is published and to which GitHub
 * repository and path of its site. The repository already known, from the
 * answers given before or from the git remote, is the suggestion. Undefined
 * means the user keeps the files local.
 */
export async function askPublishTarget(detected: PublishTarget | null): Promise<PublishTarget | undefined> {
    const publish = await askConfirm(
        'Publish the documentation to GitHub Pages when generation finishes? (commits and pushes gitpagedocs/ and the Pages workflow)',
        detected !== null,
    );
    if (!publish) return undefined;

    const owner = await askText({
        message: 'GitHub owner (user or organization):',
        defaultValue: detected?.owner ?? '',
        validate: validateOwner,
    });
    const repo = await askText({
        message: 'GitHub repository name:',
        defaultValue: detected?.repo ?? '',
        validate: validateRepo,
    });
    const target = { owner: owner.trim(), repo: repo.trim() };
    const path = await askSitePath(target.owner, target.repo);
    note(pagesSiteUrl(target.owner, target.repo, path), 'Site address');
    return path ? { ...target, path } : target;
}
