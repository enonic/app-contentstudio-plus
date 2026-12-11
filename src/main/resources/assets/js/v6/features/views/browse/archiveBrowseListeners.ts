import {subscribeToArchiveEvents} from '../../../../shared/events';
import {$activeProject} from '../../../../shared/project';
import {
    $isArchiveVisible,
    $isContextLayoutMeasured,
    $isFilterOpen,
    setContextOpen,
    setFilterOpen,
    shouldCollapseContextInitially,
} from '../../store/archive-layout';
import {removeArchiveItems} from '../../store/archive-list';
import {showPreview} from '../../store/archive-preview';
import {refreshArchiveSearchFacets, resetArchiveSearch} from '../../store/archive-search';
import {$currentIds, clearSelection, getCurrentItems} from '../../store/archive-selection';

const SELECTION_DEBOUNCE_MS = 50;
const SELECTION_SETTLE_MS = 250;

type Unsubscribe = () => void;

// Rapid selection changes settle before the preview follows them.
function followSelection(): Unsubscribe {
    let debounceTimer = 0;
    let settleTimer = 0;
    let recentlySelected = false;

    const updatePreview = (): void => {
        showPreview(getCurrentItems().at(-1) ?? null);
    };

    const unsubscribe = $currentIds.listen(() => {
        window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(() => {
            const isDelayed = recentlySelected;
            if (!isDelayed) {
                updatePreview();
            }
            recentlySelected = true;

            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(() => {
                recentlySelected = false;
                if (isDelayed) {
                    updatePreview();
                }
            }, SELECTION_SETTLE_MS);
        }, SELECTION_DEBOUNCE_MS);
    });

    return () => {
        unsubscribe();
        window.clearTimeout(debounceTimer);
        window.clearTimeout(settleTimer);
    };
}

function openContextAfterFirstMeasure(): Unsubscribe {
    let isDone = false;

    return $isContextLayoutMeasured.subscribe((measured) => {
        if (!measured || isDone) {
            return;
        }

        isDone = true;

        if (!shouldCollapseContextInitially()) {
            setContextOpen(true);
        }
    });
}

// A hidden archive is refreshed when the host shows it again.
function followArchiveChanges(): Unsubscribe {
    let isRefreshPending = false;

    const refresh = (): void => {
        isRefreshPending = false;
        clearSelection();
        setFilterOpen(false);
        void resetArchiveSearch();
    };

    const refreshWhenVisible = (): void => {
        if ($isArchiveVisible.get()) {
            refresh();
        } else {
            isRefreshPending = true;
        }
    };

    const unsubscribers = [
        subscribeToArchiveEvents({
            onArchived: refreshWhenVisible,
            onRemoved: (ids) => {
                removeArchiveItems(ids);
                if ($isFilterOpen.get()) {
                    void refreshArchiveSearchFacets();
                }
            },
        }),
        $activeProject.listen(refreshWhenVisible),
        $isArchiveVisible.listen((visible) => {
            if (visible && isRefreshPending) {
                refresh();
            }
        }),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

export function startArchiveBrowseListeners(): Unsubscribe {
    const unsubscribers = [followSelection(), openContextAfterFirstMeasure(), followArchiveChanges()];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}
