import {i18n} from '../../../../shared/i18n';
import {probePreview} from '../../api/preview';
import type {PreviewData, PreviewView} from './archive-preview.types';

const PREVIEW_DATA_HEADER = 'enonic-widget-data';
const STATUS_NOT_FOUND = 404;
const STATUS_CANNOT_RENDER = 418;

const failedView = (messages?: string[]): PreviewView => ({
    kind: 'message',
    messages: messages ?? [i18n('field.preview.failed'), i18n('field.preview.failed.description')],
});

function readPreviewData(response: Response): PreviewData {
    try {
        const header = response.headers.get(PREVIEW_DATA_HEADER);
        const data: unknown = header ? JSON.parse(header) : undefined;
        return data != null && typeof data === 'object' ? data : {};
    } catch {
        return {};
    }
}

const readMediaType = (response: Response): string => response.headers.get('content-type')?.split('/')[0] || 'other';

/**
 * Probes the urls in order and answers with the first one that can render the content.
 * Answers `undefined` when the signal is aborted.
 */
export async function resolvePreview(
    urls: string[],
    auto: boolean,
    requestId: number,
    signal: AbortSignal,
): Promise<PreviewView | undefined> {
    let data: PreviewData = {};
    let status = 0;

    try {
        for (const url of urls) {
            const response = await probePreview(url, signal);

            data = readPreviewData(response);
            status = response.status;

            let ok = response.ok;
            let frameUrl = response.url || url;
            let mediaType = readMediaType(response);

            // An extension answers with a redirect target in the data, so its headers stay readable.
            if (data.redirect) {
                const target = await probePreview(data.redirect, signal).catch(() => undefined);
                if (signal.aborted) {
                    return undefined;
                }

                ok = target?.ok ?? false;
                frameUrl = target?.url || data.redirect;
                mediaType = target ? readMediaType(target) : 'other';
                status = target?.status ?? STATUS_NOT_FOUND;
            }

            if (ok || (!auto && status !== STATUS_CANNOT_RENDER)) {
                return {kind: 'frame', url: frameUrl, mediaType, requestId};
            }
        }
    } catch {
        return signal.aborted ? undefined : failedView();
    }

    if (status === 0) {
        return {kind: 'empty'};
    }

    const messages = data.messages?.length ? data.messages : undefined;

    if (status === STATUS_NOT_FOUND || status === STATUS_CANNOT_RENDER) {
        return {kind: 'message', messages: messages ?? [i18n('field.preview.notAvailable')]};
    }

    return failedView(messages);
}
