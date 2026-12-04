import {cn} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import type {ReactElement} from 'react';
import {useI18n} from '../../../../shared/i18n';
import {$archiveContextContent} from '../../store/archive-selection';
import {$activeWidget} from '../../store/context/archive-context-widgets.store';
import {ArchiveContextWidgetSelector} from './ArchiveContextWidgetSelector';

const ARCHIVE_CONTEXT_PANEL_NAME = 'ArchiveContextPanel';

export type ArchiveContextPanelProps = {
    selector?: boolean;
    className?: string;
};

export const ArchiveContextPanel = ({selector = true, className}: ArchiveContextPanelProps): ReactElement => {
    const activeWidget = useStore($activeWidget);
    const hasContent = useStore($archiveContextContent) != null;
    const emptyMessage = useI18n('field.contextPanel.empty');
    const Widget = activeWidget?.component;

    return (
        <div
            data-component={ARCHIVE_CONTEXT_PANEL_NAME}
            className={cn('flex h-full min-h-0 flex-col bg-surface-neutral', className)}
        >
            {selector && <ArchiveContextWidgetSelector />}
            {hasContent ? (
                <div className="relative min-h-0 grow overflow-y-auto p-5 pb-7.5">{Widget && <Widget />}</div>
            ) : (
                <div
                    data-component={`${ARCHIVE_CONTEXT_PANEL_NAME}.Empty`}
                    className="flex h-full min-h-0 items-center justify-center bg-surface-primary px-5 text-center"
                >
                    <span className="block text-base text-subtle font-normal leading-normal">{emptyMessage}</span>
                </div>
            )}
        </div>
    );
};

ArchiveContextPanel.displayName = ARCHIVE_CONTEXT_PANEL_NAME;
