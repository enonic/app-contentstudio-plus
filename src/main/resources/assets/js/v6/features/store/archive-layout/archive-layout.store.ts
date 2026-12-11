import {atom, computed, map} from 'nanostores';

export type ContextPanelMode = 'docked' | 'floating' | 'mobile';

type ContextLayoutMetrics = {
    // Width available to the browse layout, excluding the application sidebar.
    totalWidth: number;
    // Stable docked-panel minimum; live drag width must not change the mode.
    contextWidth: number;
    // Full viewport width used by the initial-collapse policy.
    windowWidth: number;
};

// The same thresholds as the browse layout of Content Studio.
export const CONTEXT_MIN_WIDTH = 360;
const FLOATING_THRESHOLD = 1200;
const MOBILE_THRESHOLD = 720;
const INITIAL_COLLAPSE_THRESHOLD = 1920;

const $contextLayoutMetrics = map<ContextLayoutMetrics>({totalWidth: 0, contextWidth: 0, windowWidth: 0});

// The host hides an inactive archive from outside.
export const $isArchiveVisible = atom<boolean>(false);
export const $isContextOpen = atom<boolean>(false);
export const $isFilterOpen = atom<boolean>(false);
// Session-only; 0 means "not resized yet".
export const $floatingContextWidth = atom<number>(0);

let lastOpenedPanel: 'context' | 'filter' = 'context';

export const $contextPanelMode = computed($contextLayoutMetrics, ({totalWidth, contextWidth}): ContextPanelMode => {
    if (totalWidth <= 0) {
        return 'docked';
    }
    if (totalWidth <= MOBILE_THRESHOLD) {
        return 'mobile';
    }

    return totalWidth - contextWidth <= FLOATING_THRESHOLD ? 'floating' : 'docked';
});

export const $isContextLayoutMeasured = computed($contextLayoutMetrics, ({totalWidth}) => totalWidth > 0);

const isMobileMode = (): boolean => $contextPanelMode.get() === 'mobile';

function reconcileMobilePanels(): void {
    if (!isMobileMode() || !$isContextOpen.get() || !$isFilterOpen.get()) {
        return;
    }

    if (lastOpenedPanel === 'filter') {
        $isContextOpen.set(false);
    } else {
        $isFilterOpen.set(false);
    }
}

export function setContextLayoutMetrics(metrics: ContextLayoutMetrics): void {
    $contextLayoutMetrics.set(metrics);
    reconcileMobilePanels();
}

export function setArchiveVisible(visible: boolean): void {
    $isArchiveVisible.set(visible);
}

export function setContextOpen(open: boolean): void {
    if (open) {
        lastOpenedPanel = 'context';

        if (isMobileMode()) {
            $isFilterOpen.set(false);
        }
    }
    $isContextOpen.set(open);
}

export function setFilterOpen(open: boolean): void {
    if (open) {
        lastOpenedPanel = 'filter';

        if (isMobileMode()) {
            $isContextOpen.set(false);
        }
    }

    $isFilterOpen.set(open);
}

export function shouldCollapseContextInitially(): boolean {
    const {windowWidth} = $contextLayoutMetrics.get();

    return windowWidth <= INITIAL_COLLAPSE_THRESHOLD || $contextPanelMode.get() !== 'docked';
}

export function setFloatingContextWidth(width: number): void {
    $floatingContextWidth.set(width);
}
