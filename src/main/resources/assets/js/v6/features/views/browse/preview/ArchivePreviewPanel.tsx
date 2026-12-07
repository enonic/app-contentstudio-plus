import {$contextPanelMode} from '@enonic/lib-contentstudio/v6/shared/app-state/browsePanels.store';
import {cn} from '@enonic/ui';
import {readResolvedTheme, subscribeResolvedTheme} from '@enonic/ui-utils';
import {useStore} from '@nanostores/preact';
import {LoaderCircle} from 'lucide-react';
import {type ReactElement, useCallback, useEffect, useRef} from 'react';
import {useI18n} from '../../../../../shared/i18n';
import {$isPreviewLoading, $previewContent, $previewView, loadPreviewModes, markPreviewLoaded} from '../../../store/archive-preview';
import {ArchivePreviewMessage} from './ArchivePreviewMessage';
import {ArchivePreviewToolbar} from './ArchivePreviewToolbar';

const ARCHIVE_PREVIEW_PANEL_NAME = 'ArchivePreviewPanel';
const IMAGE_MEDIA_TYPE = 'image';

// The media extension answers with the bare image, so the frame document has no styles of its own.
function applyImageStyles(frame: HTMLIFrameElement): void {
    const frameDocument = frame.contentDocument;
    const body = frameDocument?.body;
    if (!frameDocument || !body) {
        return;
    }

    body.style.display = 'flex';
    body.style.justifyContent = 'center';
    body.style.alignItems = 'center';
    body.style.backgroundColor = readResolvedTheme() === 'dark' ? '#242829' : '#ffffff';

    const svg = frameDocument.querySelector('svg');
    if (svg) {
        svg.style.margin = '0 auto';
        svg.style.height = '100%';
    }

    const image = svg ?? frameDocument.querySelector<HTMLImageElement>('body > img');
    if (image) {
        image.style.maxWidth = '100%';
        image.style.maxHeight = '100%';
    }
}

export const ArchivePreviewPanel = (): ReactElement => {
    const view = useStore($previewView);
    const isLoading = useStore($isPreviewLoading);
    const hasContent = useStore($previewContent) != null;
    const isMobile = useStore($contextPanelMode) === 'mobile';
    const noSelectionText = useI18n('panel.noselection');
    const frameTitle = useI18n('wcag.preview.frame.label');
    const frameRef = useRef<HTMLIFrameElement>(null);

    const isFrame = view.kind === 'frame';
    const isImage = isFrame && view.mediaType === IMAGE_MEDIA_TYPE;

    useEffect(() => {
        void loadPreviewModes();
    }, []);

    useEffect(() => {
        if (!isImage) {
            return undefined;
        }

        return subscribeResolvedTheme(() => {
            if (frameRef.current) {
                applyImageStyles(frameRef.current);
            }
        });
    }, [isImage]);

    const handleLoad = useCallback(() => {
        if (isImage && frameRef.current) {
            applyImageStyles(frameRef.current);
        }
        markPreviewLoaded();
    }, [isImage]);

    return (
        <div data-component={ARCHIVE_PREVIEW_PANEL_NAME} className="flex flex-col size-full bg-surface-neutral">
            {hasContent && !isMobile && <ArchivePreviewToolbar />}
            <div className="relative grow min-h-0">
                <div className={cn('size-full transition-opacity duration-300', isLoading && 'invisible opacity-0')}>
                    {isFrame && (
                        <iframe
                            ref={frameRef}
                            key={view.requestId}
                            src={view.url}
                            title={frameTitle}
                            data-media-type={view.mediaType}
                            className="block size-full border-0 bg-surface-neutral"
                            onLoad={handleLoad}
                        />
                    )}
                    {view.kind === 'message' && <ArchivePreviewMessage messages={view.messages} showIcon />}
                    {view.kind === 'empty' && <ArchivePreviewMessage messages={[noSelectionText]} />}
                </div>
                {isLoading && (
                    <div role="status" className="absolute inset-0 flex items-center justify-center">
                        <LoaderCircle className="size-7 animate-spin text-subtle" />
                    </div>
                )}
            </div>
        </div>
    );
};

ArchivePreviewPanel.displayName = ARCHIVE_PREVIEW_PANEL_NAME;
