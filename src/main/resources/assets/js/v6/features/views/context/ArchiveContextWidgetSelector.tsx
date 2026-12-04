import {cn, Combobox, Listbox} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {type FocusEvent, type KeyboardEvent, type ReactElement, useCallback, useEffect, useMemo, useState} from 'react';
import {useI18n} from '../../../../shared/i18n';
import {focusContextPanelTarget} from './contextPanelFocus';
import {
    $activeWidget,
    $contextWidgets,
    type ArchiveContextWidget,
    setActiveWidget,
} from '../../store/context/archive-context-widgets.store';

const ARCHIVE_CONTEXT_WIDGET_SELECTOR_NAME = 'ArchiveContextWidgetSelector';
const WidgetOption = ({widget}: {widget: ArchiveContextWidget}): ReactElement => {
    const Icon = widget.icon;

    return (
        <>
            <Icon size={6} className="size-6 shrink-0" />
            <div className="flex flex-col overflow-hidden">
                <span className="leading-5.5 font-semibold truncate group-data-[tone=inverse]:text-alt">{widget.title}</span>
                <small className="leading-4.5 text-sm text-subtle truncate group-data-[state=checked]:text-alt group-data-[tone=inverse]:text-alt">
                    {widget.description}
                </small>
            </div>
        </>
    );
};

export type ArchiveContextWidgetSelectorProps = {
    className?: string;
};

export const ArchiveContextWidgetSelector = ({className}: ArchiveContextWidgetSelectorProps): ReactElement => {
    const widgets = useStore($contextWidgets);
    const activeWidget = useStore($activeWidget);
    const placeholder = useI18n('field.option.placeholder');
    const notFoundLabel = useI18n('field.contextPanel.selector.notfound');

    const [isOpen, setIsOpen] = useState(false);
    const [searchValue, setSearchValue] = useState<string | undefined>();

    const selection = useMemo(() => (activeWidget ? [activeWidget.key] : []), [activeWidget]);

    const filteredWidgets = useMemo(() => {
        if (!isOpen || !searchValue) {
            return widgets;
        }

        const needle = searchValue.toLowerCase();
        return widgets.filter((widget) => widget.title.toLowerCase().includes(needle));
    }, [isOpen, searchValue, widgets]);

    const handleSelectionChange = useCallback((next: readonly string[]) => {
        if (next.length > 0) {
            setActiveWidget(next[0]);
        }
    }, []);

    const handleOpenChange = useCallback((open: boolean) => {
        setIsOpen(open);
        if (!open) {
            setSearchValue(undefined);
        }
    }, []);

    const handleInputFocus = useCallback(
        (event: FocusEvent<HTMLInputElement>): void => {
            if (!isOpen && event.currentTarget.value) {
                event.currentTarget.select();
            }
        },
        [isOpen],
    );

    const handleInputKeyDownCapture = (event: KeyboardEvent<HTMLInputElement>): void => {
        if (isOpen || event.key !== 'ArrowUp' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }

        if (focusContextPanelTarget('toggle')) {
            event.preventDefault();
            event.stopPropagation();
        }
    };

    useEffect(() => setSearchValue(undefined), [selection]);

    const ActiveIcon = activeWidget?.icon;

    return (
        <div data-component={ARCHIVE_CONTEXT_WIDGET_SELECTOR_NAME} className={cn('h-15 border-b border-bdr-soft p-1.5', className)}>
            <Combobox.Root
                value={isOpen ? searchValue : activeWidget?.title}
                onChange={setSearchValue}
                onOpenChange={handleOpenChange}
                selection={selection}
                onSelectionChange={handleSelectionChange}
                closeOnBlur={true}
            >
                <Combobox.Content className="w-full h-12">
                    <Combobox.Control className="border-none">
                        <Combobox.Search className="relative">
                            {ActiveIcon && !isOpen && (
                                <div className="pointer-events-none flex items-center absolute inset-y-0 left-4.5">
                                    <ActiveIcon size={6} className="shrink-0 size-4" />
                                </div>
                            )}
                            <Combobox.Input
                                data-context-panel-selector
                                placeholder={placeholder}
                                onFocus={handleInputFocus}
                                onKeyDownCapture={handleInputKeyDownCapture}
                                className={cn(activeWidget && !isOpen && 'font-semibold pl-10')}
                            />
                            <Combobox.Toggle />
                        </Combobox.Search>
                    </Combobox.Control>
                    <Combobox.Popup>
                        <Listbox.Content className="max-h-60 rounded-sm">
                            {filteredWidgets.length > 0 ? (
                                filteredWidgets.map((widget) => (
                                    <Listbox.Item key={widget.key} value={widget.key}>
                                        <WidgetOption widget={widget} />
                                    </Listbox.Item>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-sm text-subtle">{notFoundLabel}</div>
                            )}
                        </Listbox.Content>
                    </Combobox.Popup>
                </Combobox.Content>
            </Combobox.Root>
        </div>
    );
};

ArchiveContextWidgetSelector.displayName = ARCHIVE_CONTEXT_WIDGET_SELECTOR_NAME;
