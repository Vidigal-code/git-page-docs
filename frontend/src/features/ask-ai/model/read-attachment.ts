import type { MultimodalAttachment } from '../api/llm-factory';

function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error ?? new Error('Failed to read the attached file'));
        reader.readAsDataURL(file);
    });
}

/** The chosen file as the providers receive it: its type and its content in base64. */
export async function readAttachment(file: File): Promise<MultimodalAttachment> {
    const dataUrl = await readAsDataUrl(file);
    return {
        type: file.type.startsWith('audio/') ? 'audio' : 'image',
        mimeType: file.type,
        base64: dataUrl.slice(dataUrl.indexOf(',') + 1),
    };
}
