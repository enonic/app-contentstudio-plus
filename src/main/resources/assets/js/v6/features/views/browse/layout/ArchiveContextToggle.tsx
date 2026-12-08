import {cn, Toggle, Toolbar, Tooltip} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {PanelRightClose, PanelRightOpen} from 'lucide-react';
import type {KeyboardEvent, ReactElement} from 'react';
import {useI18n} from '../../../../../shared/i18n';
import {$isContextOpen, setContextOpen} from '../../../store/archive-layout';
import {focusContextPanelTarget} from '../../context/contextPanelFocus';

const ARCHIVE_CONTEXT_TOGGLE_NAME = 'ArchiveContextToggle';

export type ArchiveContextToggleProps = {
    className?: string;
};

export const ArchiveContextToggle = ({className}: ArchiveContextToggleProps): ReactElement => {
    const isContextOpen = useStore($isContextOpen);
    const showLabel = useI18n('tooltip.contextPanel.show');
    const hideLabel = useI18n('tooltip.contextPanel.hide');
    const label = isContextOpen ? hideLabel : showLabel;

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
        if (!isContextOpen || event.key !== 'ArrowDown' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }

        if (focusContextPanelTarget('selector')) {
            event.preventDefault();
            event.stopPropagation();
        }
    };

    return (
        <Tooltip delay={300} side="left" value={label} asChild>
            <Toolbar.Item asChild>
                <Toggle
                    data-archive-context-toggle
                    className={cn('size-9 p-0', className)}
                    size="sm"
                    aria-label={label}
                    startIcon={isContextOpen ? PanelRightClose : PanelRightOpen}
                    pressed={isContextOpen}
                    onPressedChange={setContextOpen}
                    onKeyDown={handleKeyDown}
                />
            </Toolbar.Item>
        </Tooltip>
    );
};

ArchiveContextToggle.displayName = ARCHIVE_CONTEXT_TOGGLE_NAME;
