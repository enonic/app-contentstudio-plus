import type {LucideIcon} from '@enonic/ui';
import {atom, computed} from 'nanostores';
import type {ComponentType} from 'react';

export type ArchiveContextWidget = {
    key: string;
    name: string;
    title: string;
    description: string;
    icon: LucideIcon;
    component: ComponentType;
};

export const $contextWidgets = atom<readonly ArchiveContextWidget[]>([]);
export const $activeWidgetKey = atom<string | undefined>(undefined);

export const $activeWidget = computed([$contextWidgets, $activeWidgetKey], (widgets, key) =>
    widgets.find((widget) => widget.key === key),
);

/** Replaces the widgets of the panel; the first one becomes active. */
export function setContextWidgets(widgets: readonly ArchiveContextWidget[]): void {
    $contextWidgets.set(widgets);
    $activeWidgetKey.set(widgets[0]?.key);
}

export function setActiveWidget(key: string): void {
    if ($contextWidgets.get().some((widget) => widget.key === key)) {
        $activeWidgetKey.set(key);
    }
}

export function setActiveWidgetByName(name: string): boolean {
    const widget = $contextWidgets.get().find((candidate) => candidate.name === name);
    if (!widget) {
        return false;
    }

    $activeWidgetKey.set(widget.key);
    return true;
}
