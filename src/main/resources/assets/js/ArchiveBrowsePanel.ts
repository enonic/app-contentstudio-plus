import {Body} from '@enonic/lib-admin-ui/dom/Body';
import {Panel} from '@enonic/lib-admin-ui/ui/panel/Panel';
import {$isContentFilterOpen, setContentFilterOpen} from '@enonic/lib-contentstudio/v6/features/search/model/contentFilter.store';
import {BrowseLayoutElement} from '@enonic/lib-contentstudio/v6/pages/browse/ui/layout/BrowseLayout';
import {
    $contextPanelMode,
    $isContextLayoutMeasured,
    setContextOpen,
    setMobilePreviewOpen,
    shouldCollapseContextInitially,
} from '@enonic/lib-contentstudio/v6/shared/app-state/browsePanels.store';
import {$activeWidgetId} from '@enonic/lib-contentstudio/v6/widgets/context-panel/model/contextWidgets.store';
import {ArchiveBrowseItemPanel} from './ArchiveBrowseItemPanel';
import {ArchiveBrowseToolbarElement} from './ArchiveBrowseToolbar';
import {toLegacyViewItem} from './ArchiveLegacyContent';
import {subscribeToArchiveEvents} from './shared/events';
import {$activeProject} from './shared/project';
import {loadArchiveItems, removeArchiveItems} from './v6/features/store/archive-list';
import {refreshArchiveSearchFacets, resetArchiveSearch} from './v6/features/store/archive-search';
import {$currentIds, clearSelection, getCurrentItems} from './v6/features/store/archive-selection';
import {ArchiveTreeListElement} from './v6/features/views/browse/archive/ArchiveTreeListElement';
import {ArchiveTreeListToolbarElement} from './v6/features/views/browse/archive/ArchiveTreeListToolbar';
import {ArchiveFilterPanelElement} from './v6/features/views/browse/filter/ArchiveFilterPanel';
import {ARCHIVE_CONTEXT_PANEL, registerArchiveContextWidgets} from './v6/features/views/context/archiveContextWidgets';

const MOBILE_MODE_CLASS = 'mobile-mode';
const SELECTION_DEBOUNCE_MS = 50;
const SELECTION_SETTLE_MS = 250;

export class ArchiveBrowsePanel
    extends Panel {

    private readonly listPanel: Panel;

    private readonly archiveTreeList: ArchiveTreeListElement;

    private readonly previewPanel: ArchiveBrowseItemPanel;

    constructor() {
        super('responsive-browse-panel archive-browse-panel');

        registerArchiveContextWidgets();

        this.archiveTreeList = new ArchiveTreeListElement();
        this.listPanel = new Panel('selectable-list-box-panel flex flex-col');
        this.listPanel.appendChild(new ArchiveTreeListToolbarElement());
        this.listPanel.appendChild(this.archiveTreeList);

        this.previewPanel = new ArchiveBrowseItemPanel();

        this.appendChild(new ArchiveBrowseToolbarElement());
        this.appendChild(new BrowseLayoutElement({
            gridPanel: this.listPanel,
            previewPanel: this.previewPanel,
            filterPanel: new ArchiveFilterPanelElement(),
            storageId: 'archive-layout',
            contextPanel: ARCHIVE_CONTEXT_PANEL,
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
            const last = getCurrentItems().at(-1);
            this.previewPanel.togglePreviewForItem(last ? toLegacyViewItem(last) : undefined);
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

            if (!shouldCollapseContextInitially() && $activeWidgetId.get() != null) {
                setContextOpen(true);
            }
        });
    }

    private initArchiveListeners(): void {
        let isRefreshTriggered = false;

        const refreshHandler = (): void => {
            isRefreshTriggered = false;
            clearSelection();
            setContentFilterOpen(false);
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
                if ($isContentFilterOpen.get()) {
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
