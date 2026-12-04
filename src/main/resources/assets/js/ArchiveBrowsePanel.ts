import {Body} from '@enonic/lib-admin-ui/dom/Body';
import {Panel} from '@enonic/lib-admin-ui/ui/panel/Panel';
import {ArchiveBrowseToolbarElement} from './ArchiveBrowseToolbar';
import {subscribeToArchiveEvents} from './shared/events';
import {$activeProject} from './shared/project';
import {
    $contextPanelMode,
    $isContextLayoutMeasured,
    $isFilterOpen,
    setContextOpen,
    setFilterOpen,
    setMobilePreviewOpen,
    shouldCollapseContextInitially,
} from './v6/features/store/archive-layout';
import {loadArchiveItems, removeArchiveItems} from './v6/features/store/archive-list';
import {showPreview} from './v6/features/store/archive-preview';
import {refreshArchiveSearchFacets, resetArchiveSearch} from './v6/features/store/archive-search';
import {$currentIds, clearSelection, getCurrentItems} from './v6/features/store/archive-selection';
import {$activeWidgetKey} from './v6/features/store/context/archive-context-widgets.store';
import {ArchiveTreeListElement} from './v6/features/views/browse/archive/ArchiveTreeListElement';
import {ArchiveTreeListToolbarElement} from './v6/features/views/browse/archive/ArchiveTreeListToolbar';
import {ArchiveFilterPanelElement} from './v6/features/views/browse/filter/ArchiveFilterPanel';
import {ArchiveBrowseLayoutElement} from './v6/features/views/browse/layout/ArchiveBrowseLayout';
import {ArchivePreviewElement} from './v6/features/views/browse/preview/ArchivePreviewElement';
import {registerArchiveContextWidgets} from './v6/features/views/context/archiveContextWidgets';

const MOBILE_MODE_CLASS = 'mobile-mode';
const SELECTION_DEBOUNCE_MS = 50;
const SELECTION_SETTLE_MS = 250;

export class ArchiveBrowsePanel
    extends Panel {

    private readonly listPanel: Panel;

    private readonly archiveTreeList: ArchiveTreeListElement;

    constructor() {
        super('responsive-browse-panel archive-browse-panel');

        registerArchiveContextWidgets();

        this.archiveTreeList = new ArchiveTreeListElement();
        this.listPanel = new Panel('selectable-list-box-panel flex flex-col');
        this.listPanel.appendChild(new ArchiveTreeListToolbarElement());
        this.listPanel.appendChild(this.archiveTreeList);

        this.appendChild(new ArchiveBrowseToolbarElement());
        this.appendChild(new ArchiveBrowseLayoutElement({
            gridPanel: this.listPanel,
            previewPanel: new ArchivePreviewElement(),
            filterPanel: new ArchiveFilterPanelElement(),
        }));

        this.initSelectionListener();
        this.initLayoutListeners();
        this.initArchiveListeners();
    }

    // Rapid selection changes settle before the preview follows them.
    private initSelectionListener(): void {
        let debounceTimer = 0;
        let settleTimer = 0;
        let recentlySelected = false;

        const updatePreview = (): void => {
            showPreview(getCurrentItems().at(-1) ?? null);
        };

        $currentIds.listen(() => {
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
    }

    private initLayoutListeners(): void {
        $contextPanelMode.subscribe((mode, prevMode) => {
            const isMobile = mode === 'mobile';
            if (prevMode !== undefined && isMobile === (prevMode === 'mobile')) {
                return;
            }

            if (!isMobile) {
                setMobilePreviewOpen(false);
            }

            Body.get().toggleClass(MOBILE_MODE_CLASS, isMobile);
            this.toggleClass(MOBILE_MODE_CLASS, isMobile);
            this.listPanel.toggleClass(MOBILE_MODE_CLASS, isMobile);
        });

        let unsubscribeInitialOpen: (() => void) | undefined;
        unsubscribeInitialOpen = $isContextLayoutMeasured.subscribe((measured) => {
            if (!measured) {
                return;
            }

            unsubscribeInitialOpen?.();
            unsubscribeInitialOpen = undefined;

            if (!shouldCollapseContextInitially() && $activeWidgetKey.get() != null) {
                setContextOpen(true);
            }
        });
    }

    private initArchiveListeners(): void {
        let isRefreshTriggered = false;

        const refreshHandler = (): void => {
            isRefreshTriggered = false;
            clearSelection();
            setFilterOpen(false);
            void resetArchiveSearch();
        };

        const refreshWhenShown = (): void => {
            if (!isRefreshTriggered) {
                isRefreshTriggered = true;
                this.whenShown(refreshHandler);
            }
        };

        subscribeToArchiveEvents({
            onArchived: refreshWhenShown,
            onRemoved: (ids) => {
                removeArchiveItems(ids);
                if ($isFilterOpen.get()) {
                    void refreshArchiveSearchFacets();
                }
            },
        });

        $activeProject.listen(refreshWhenShown);

        this.archiveTreeList.whenRendered(() => {
            void loadArchiveItems();
        });
    }
}
