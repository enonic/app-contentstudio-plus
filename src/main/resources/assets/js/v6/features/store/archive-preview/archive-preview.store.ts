import {atom, computed} from 'nanostores';
import {$config} from '../../../../shared/config';
import {getActiveProjectName} from '../../../../shared/project';
import {withParams} from '../../api/cms';
import {fetchPreviewExtensions, getExtensionApiUrl, type PreviewExtensionJson} from '../../api/preview';
import type {ArchivedContent} from '../../shared/content/archivedContent';
import {resolvePreview} from './archive-preview.resolve';
import type {PreviewMode, PreviewView} from './archive-preview.types';

const REPOSITORY_PREFIX = 'com.enonic.cms.';
const AUTO_MODE_NAME = 'preview-automatic';
// The site engine does not render archived content.
const SITE_ENGINE_MODE_NAME = 'preview-site-engine';
const EMPTY_VIEW: PreviewView = {kind: 'empty'};

export const $previewModes = atom<PreviewMode[]>([]);
export const $activePreviewModeKey = atom<string | undefined>(undefined);
export const $previewContent = atom<ArchivedContent | null>(null);
export const $previewView = atom<PreviewView>(EMPTY_VIEW);
export const $isPreviewLoading = atom<boolean>(false);

export const $activePreviewMode = computed([$previewModes, $activePreviewModeKey], (modes, key) =>
    modes.find((mode) => mode.key === key),
);

export const $isPreviewFrameReady = computed(
    [$previewView, $isPreviewLoading],
    (view, isLoading) => view.kind === 'frame' && !isLoading,
);

let controller: AbortController | undefined;
let isModesRequested = false;
let isResolving = false;
let lastRequestId = 0;

const toOrder = (json: PreviewExtensionJson): number => {
    const order = parseInt(json.config?.order ?? '', 10);
    return Number.isNaN(order) ? Number.MAX_SAFE_INTEGER : order;
};

const toPreviewMode = (json: PreviewExtensionJson): PreviewMode => ({
    key: json.key,
    name: json.key.split(':')[1] ?? '',
    title: json.title,
    description: json.description,
    iconUrl: `${getExtensionApiUrl()}${json.iconUrl}`,
    url: `${getExtensionApiUrl()}/${json.url}`,
    auto: json.config?.auto === 'true',
});

function toPreviewUrl(mode: PreviewMode, content: ArchivedContent, auto: boolean): string {
    return withParams(mode.url, {
        contentPath: content.path,
        contentId: content.id,
        type: content.type,
        repo: `${REPOSITORY_PREFIX}${getActiveProjectName()}`,
        branch: $config.get().branch,
        mode: 'inline',
        cb: Date.now(),
        archive: 'true',
        auto: String(auto),
    });
}

export function refreshPreview(): void {
    controller?.abort();
    controller = undefined;

    const content = $previewContent.get();
    const mode = $activePreviewMode.get();

    if (!content || !mode) {
        isResolving = false;
        $isPreviewLoading.set(false);
        $previewView.set(EMPTY_VIEW);
        return;
    }

    const auto = mode.name === AUTO_MODE_NAME;
    const modes = auto ? $previewModes.get().filter((candidate) => candidate.auto) : [mode];
    const current = new AbortController();
    const requestId = ++lastRequestId;
    controller = current;

    isResolving = true;
    $isPreviewLoading.set(true);

    const urls = modes.map((candidate) => toPreviewUrl(candidate, content, auto));
    void resolvePreview(urls, auto, requestId, current.signal).then((view) => {
        if (!view || current.signal.aborted) {
            return;
        }

        isResolving = false;
        $previewView.set(view);
        // The frame reports the end of loading itself.
        if (view.kind !== 'frame') {
            $isPreviewLoading.set(false);
        }
    });
}

export function showPreview(content: ArchivedContent | null): void {
    const current = $previewContent.get();
    if (content?.id === current?.id && content?.path === current?.path) {
        return;
    }

    $previewContent.set(content);
    refreshPreview();
}

export function setPreviewMode(key: string): void {
    if (key === $activePreviewModeKey.get() || !$previewModes.get().some((mode) => mode.key === key)) {
        return;
    }

    $activePreviewModeKey.set(key);
    refreshPreview();
}

// A late load of the previous page must not end the loading of a newer request.
export function markPreviewLoaded(): void {
    if (!isResolving) {
        $isPreviewLoading.set(false);
    }
}

export async function loadPreviewModes(): Promise<void> {
    if (isModesRequested) {
        return;
    }
    isModesRequested = true;

    try {
        const extensions = await fetchPreviewExtensions();
        const modes = extensions
            .sort((a, b) => toOrder(a) - toOrder(b))
            .map(toPreviewMode)
            .filter((mode) => mode.name !== SITE_ENGINE_MODE_NAME);

        $previewModes.set(modes);
        $activePreviewModeKey.set(modes[0]?.key);
        refreshPreview();
    } catch (error) {
        isModesRequested = false;
        console.error(error);
    }
}
