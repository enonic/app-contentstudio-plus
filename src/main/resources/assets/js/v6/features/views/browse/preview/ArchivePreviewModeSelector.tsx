import {Button, Menu, Toolbar} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {ChevronDown, ChevronUp} from 'lucide-react';
import {type ReactElement, useState} from 'react';
import {useI18n} from '../../../../../shared/i18n';
import {$activePreviewMode, $previewModes, setPreviewMode} from '../../../store/archive-preview';

const ARCHIVE_PREVIEW_MODE_SELECTOR_NAME = 'ArchivePreviewModeSelector';

export const ArchivePreviewModeSelector = (): ReactElement | null => {
    const activeMode = useStore($activePreviewMode);
    const modes = useStore($previewModes);
    const [isOpen, setIsOpen] = useState(false);
    const selectorLabel = useI18n('wcag.preview.toolbar.widgetSelector.label');

    if (!activeMode) {
        return null;
    }

    return (
        <Menu data-component={ARCHIVE_PREVIEW_MODE_SELECTOR_NAME} open={isOpen} onOpenChange={setIsOpen}>
            <Toolbar.Item asChild>
                <Menu.Trigger asChild>
                    <Button
                        className="group"
                        endIcon={isOpen ? ChevronUp : ChevronDown}
                        size="sm"
                        aria-label={`${activeMode.title}, ${selectorLabel}`}
                    >
                        <img
                            className="size-3.5 group-data-[active=true]:invert-100 dark:invert-100 @sm:hidden"
                            src={activeMode.iconUrl}
                            alt={activeMode.title}
                        />
                        <span className="hidden @sm:inline">{activeMode.title}</span>
                    </Button>
                </Menu.Trigger>
            </Toolbar.Item>
            <Menu.Portal>
                <Menu.Content>
                    <Menu.RadioGroup value={activeMode.key} onValueChange={setPreviewMode}>
                        {modes.map((mode) => (
                            <Menu.RadioItem key={mode.key} value={mode.key}>
                                <Menu.ItemIndicator>
                                    <img
                                        className="size-6.5 dark:invert-100 group-data-[state=checked]:invert-100"
                                        src={mode.iconUrl}
                                        alt={mode.title}
                                    />
                                </Menu.ItemIndicator>
                                <p className="ml-2">
                                    <span className="font-semibold block">{mode.title}</span>
                                    <span className="text-xs text-subtle group-data-[state=checked]:text-alt">
                                        {mode.description}
                                    </span>
                                </p>
                            </Menu.RadioItem>
                        ))}
                    </Menu.RadioGroup>
                </Menu.Content>
            </Menu.Portal>
        </Menu>
    );
};

ArchivePreviewModeSelector.displayName = ARCHIVE_PREVIEW_MODE_SELECTOR_NAME;
