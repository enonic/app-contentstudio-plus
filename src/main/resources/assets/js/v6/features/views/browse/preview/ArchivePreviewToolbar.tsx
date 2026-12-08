import {Button, IconButton, Toolbar, Tooltip} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {History, RefreshCw} from 'lucide-react';
import type {ReactElement} from 'react';
import {useI18n} from '../../../../../shared/i18n';
import {setContextOpen} from '../../../store/archive-layout';
import {$isPreviewFrameReady, refreshPreview} from '../../../store/archive-preview';
import {setActiveWidgetByName} from '../../../store/archive-context';
import {VERSIONS_WIDGET_NAME} from '../../context/archiveContextWidgets';
import {ArchivePreviewModeSelector} from './ArchivePreviewModeSelector';

const ARCHIVE_PREVIEW_TOOLBAR_NAME = 'ArchivePreviewToolbar';

const showVersionHistory = (): void => {
    if (setActiveWidgetByName(VERSIONS_WIDGET_NAME)) {
        setContextOpen(true);
    }
};

export const ArchivePreviewToolbar = (): ReactElement => {
    const statusLabel = useI18n('status.archived');
    const versionHistoryLabel = useI18n('wcag.preview.toolbar.versionHistory.label');
    const refreshLabel = useI18n('action.refresh');
    const toolbarLabel = useI18n('wcag.preview.toolbar.label');
    const isFrameReady = useStore($isPreviewFrameReady);

    return (
        <Toolbar>
            <Toolbar.Container
                data-component={ARCHIVE_PREVIEW_TOOLBAR_NAME}
                aria-label={toolbarLabel}
                className="@container bg-surface-neutral h-15 py-3.75 px-5 flex items-center justify-between border-b border-bdr-soft"
            >
                <Toolbar.Item asChild>
                    <Button
                        size="sm"
                        className="min-w-9 shrink-0 @max-sm:p-0"
                        aria-label={`${statusLabel}, ${versionHistoryLabel}`}
                        startIcon={History}
                        startIconClassName="shrink-0"
                        onClick={showVersionHistory}
                    >
                        <span className="hidden @sm:inline">{statusLabel}</span>
                    </Button>
                </Toolbar.Item>
                <ArchivePreviewModeSelector />
                <Tooltip value={refreshLabel}>
                    <Toolbar.Item asChild disabled={!isFrameReady}>
                        <IconButton
                            size="sm"
                            className="shrink-0"
                            icon={RefreshCw}
                            onClick={refreshPreview}
                            aria-label={refreshLabel}
                        />
                    </Toolbar.Item>
                </Tooltip>
            </Toolbar.Container>
        </Toolbar>
    );
};

ArchivePreviewToolbar.displayName = ARCHIVE_PREVIEW_TOOLBAR_NAME;
