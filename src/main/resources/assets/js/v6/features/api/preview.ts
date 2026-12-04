import {requestJson} from '@enonic/ui-utils/request';
import {$config} from '../../../shared/config';

const LIVE_VIEW_INTERFACE = 'contentstudio.liveview';

export type PreviewExtensionJson = {
    key: string;
    title: string;
    description: string;
    iconUrl: string;
    url: string;
    config?: Record<string, string>;
};

export const getExtensionApiUrl = (): string => $config.get().extensionApiUrl.replace(/\/+$/, '');

/** The preview extensions that Content Studio and other applications register. */
export function fetchPreviewExtensions(): Promise<PreviewExtensionJson[]> {
    const url = `${getExtensionApiUrl()}?interface=${encodeURIComponent(LIVE_VIEW_INTERFACE)}`;

    return requestJson<PreviewExtensionJson[]>(url).match(
        (json) => json,
        (error) => {
            throw error;
        },
    );
}

/** Any HTTP status is an answer: the status and the response headers tell whether the extension can render the content. */
export function probePreview(url: string, signal: AbortSignal): Promise<Response> {
    return fetch(url, {method: 'HEAD', credentials: 'include', signal});
}
