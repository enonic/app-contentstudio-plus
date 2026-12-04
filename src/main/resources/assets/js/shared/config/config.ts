import type {Phrases} from '@enonic/ui-utils';

export interface PlusConfig {
    appId: string;
    adminUrl: string;
    toolUri: string;
    branch: string;
    extensionApiUrl: string;
    services: {
        contentUrl: string;
        licenseUrl: string;
        layersUrl: string;
        archiveUrl: string;
    };
    user: {
        key: string;
    };
    phrases: Phrases;
}

export interface RawConfig {
    [key: string]: unknown;
    appId?: unknown;
    adminUrl?: unknown;
    toolUri?: unknown;
    branch?: unknown;
    extensionApiUrl?: unknown;
    services?: Record<string, unknown>;
    user?: {key?: unknown};
    phrasesAsJson?: unknown;
}

const toString = (value: unknown): string => (typeof value === 'string' ? value : '');

export function readConfigScript(scriptId: string): RawConfig {
    const scriptEl = document.getElementById(scriptId);
    if (!scriptEl) {
        throw Error(`Missing config script #${scriptId}`);
    }
    return JSON.parse(scriptEl.textContent ?? '') as RawConfig;
}

export function parseConfig(raw: RawConfig): PlusConfig {
    const phrasesAsJson = toString(raw.phrasesAsJson);

    return {
        appId: toString(raw.appId),
        adminUrl: toString(raw.adminUrl),
        toolUri: toString(raw.toolUri),
        branch: toString(raw.branch),
        extensionApiUrl: toString(raw.extensionApiUrl),
        services: {
            contentUrl: toString(raw.services?.contentUrl),
            licenseUrl: toString(raw.services?.licenseUrl),
            layersUrl: toString(raw.services?.layersUrl),
            archiveUrl: toString(raw.services?.archiveUrl),
        },
        user: {
            key: toString(raw.user?.key),
        },
        phrases: phrasesAsJson ? JSON.parse(phrasesAsJson) as Phrases : {},
    };
}
