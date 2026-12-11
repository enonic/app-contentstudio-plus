import {cn, IdProvider} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, type ReactElement} from 'react';
import {createPortal} from 'react-dom';
import type {Layout} from 'react-resizable-panels';
import {SplitView} from '../../../shared/ui/split-view';
import {
    $contextPanelMode,
    $isContextOpen,
    $isFilterOpen,
    CONTEXT_MIN_WIDTH,
    setContextLayoutMetrics,
} from '../../../store/archive-layout';
import {ArchiveContextPanel} from '../../context/ArchiveContextPanel';
import {ArchiveTreeList} from '../archive/ArchiveTreeList';
import {ArchiveTreeListToolbar} from '../archive/ArchiveTreeListToolbar';
import {ArchiveFilterPanel} from '../filter/ArchiveFilterPanel';
import {ArchivePreviewPanel} from '../preview/ArchivePreviewPanel';
import {FloatingContextPanel} from './FloatingContextPanel';
import {GRID_PANEL_ID, resolveArchivePanelLayout} from './resolveArchivePanelLayout';

// An opening filter comes out of the preview, a docking context out of the
// grid, so the panel in between keeps its width. Every hosted panel keeps a
// usable minimum.
const GRID_DEFAULT_SIZE = '38%';
const PANEL_MIN_WIDTH_PX = 300;
const PANEL_MIN_WIDTH = `${PANEL_MIN_WIDTH_PX}px`;
const FILTER_DEFAULT_WIDTH_PX = 300;
const FILTER_DEFAULT_WIDTH = `${FILTER_DEFAULT_WIDTH_PX}px`;

const PANEL_IDS = [GRID_PANEL_ID, 'preview'];
const PANEL_IDS_WITH_FILTER = ['filter', ...PANEL_IDS];
const PANEL_IDS_WITH_CONTEXT = [...PANEL_IDS, 'context'];
const PANEL_IDS_WITH_FILTER_AND_CONTEXT = ['filter', ...PANEL_IDS, 'context'];

const getPanelIds = (withFilter: boolean, withContext: boolean): string[] => {
    if (withFilter) return withContext ? PANEL_IDS_WITH_FILTER_AND_CONTEXT : PANEL_IDS_WITH_FILTER;
    return withContext ? PANEL_IDS_WITH_CONTEXT : PANEL_IDS;
};

const STORAGE_ID = 'archive-layout';

type FilterSlotProps = {
    node: HTMLElement;
    onPlaced: () => void;
};

// The filter is rendered once into its own node, and the slot only places that node,
// so the filter keeps its state while the panel is closed or changes its place.
const FilterSlot = ({node, onPlaced}: FilterSlotProps): ReactElement => {
    const slotRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const slot = slotRef.current;
        if (slot == null) return undefined;

        slot.appendChild(node);
        onPlaced();

        return () => {
            if (node.parentNode === slot) {
                node.remove();
            }
        };
    }, [node, onPlaced]);

    return <div ref={slotRef} className="size-full" />;
};

FilterSlot.displayName = 'ArchiveBrowseLayout.FilterSlot';
const ARCHIVE_BROWSE_LAYOUT_NAME = 'ArchiveBrowseLayout';

export const ArchiveBrowseLayout = (): ReactElement => {
    const isContextOpen = useStore($isContextOpen);
    const mode = useStore($contextPanelMode);
    const isFilterOpen = useStore($isFilterOpen);

    const rootRef = useRef<HTMLDivElement>(null);
    const filterNode = useMemo(() => {
        const node = document.createElement('div');
        node.className = 'contents';
        return node;
    }, []);
    const filterInputRef = useRef<HTMLInputElement>(null);
    const totalWidthRef = useRef(0);

    // ! The search input takes focus only after its node is in the document; a detached input ignores focus().
    const handleFilterPlaced = useCallback(() => filterInputRef.current?.focus(), []);

    const publishMetrics = useCallback(() => {
        const totalWidth = totalWidthRef.current;
        // ! Mode uses the docked panel's min width, never the live-dragged width:
        // dragging the panel wider must not flip it to floating mid-drag.
        setContextLayoutMetrics({totalWidth, contextWidth: CONTEXT_MIN_WIDTH, windowWidth: window.innerWidth});
    }, []);

    useEffect(() => {
        const root = rootRef.current;
        if (root == null) return;

        const observer = new ResizeObserver(() => {
            const width = root.getBoundingClientRect().width;
            // The hidden archive reports 0 and must not overwrite the metrics.
            if (width <= 0) return;

            totalWidthRef.current = width;
            publishMetrics();
        });
        observer.observe(root);

        return () => observer.disconnect();
    }, [publishMetrics]);

    const handleResolveLayout = useCallback(
        (previous: Layout, next: Layout): Layout | undefined =>
            resolveArchivePanelLayout(previous, next, {
                totalWidth: totalWidthRef.current,
                panelMinWidth: PANEL_MIN_WIDTH_PX,
                filterDefaultWidth: FILTER_DEFAULT_WIDTH_PX,
                contextDefaultWidth: CONTEXT_MIN_WIDTH,
            }),
        [],
    );

    const isMobile = mode === 'mobile';

    const showFilterSplitPanel = isFilterOpen && !isMobile;
    const showMobileFilter = isFilterOpen && isMobile;
    const showDockedContext = isContextOpen && mode === 'docked';
    const showFloatingContext = isContextOpen && mode === 'floating';
    const showMobileContext = isContextOpen && isMobile;

    const panelIds = getPanelIds(showFilterSplitPanel, showDockedContext);

    // top-15 clears the 60px toolbar.
    return (
        <div
            ref={rootRef}
            data-component={ARCHIVE_BROWSE_LAYOUT_NAME}
            className={cn('absolute inset-x-0 bottom-0 top-15', isMobile && 'overflow-hidden')}
        >
            <SplitView
                orientation="horizontal"
                storageId={STORAGE_ID}
                panelIds={panelIds}
                resolveLayoutOnPanelsChange={handleResolveLayout}
                className="size-full"
            >
                {showFilterSplitPanel && (
                    <>
                        <SplitView.Panel
                            id="filter"
                            defaultSize={FILTER_DEFAULT_WIDTH}
                            minSize={FILTER_DEFAULT_WIDTH}
                            groupResizeBehavior="preserve-pixel-size"
                        >
                            <FilterSlot node={filterNode} onPlaced={handleFilterPlaced} />
                        </SplitView.Panel>
                        <SplitView.Handle id="filter-handle" variant="thin" />
                    </>
                )}
                <SplitView.Panel
                    id={GRID_PANEL_ID}
                    data-primary-content-hidden={showMobileContext || showMobileFilter || undefined}
                    defaultSize={GRID_DEFAULT_SIZE}
                    minSize={isMobile ? undefined : PANEL_MIN_WIDTH}
                >
                    <div className="flex size-full flex-col overflow-hidden">
                        <IdProvider prefix="ArchiveTreeListToolbar">
                            <ArchiveTreeListToolbar />
                        </IdProvider>
                        <IdProvider prefix="ArchiveTreeList">
                            <ArchiveTreeList />
                        </IdProvider>
                    </div>
                </SplitView.Panel>
                {!isMobile && <SplitView.Handle id="grid-preview-handle" variant="thin" />}
                {/* ! The preview stays mounted through mode changes: a remount would
                    reload its iframe. On mobile it is collapsed, not unmounted. */}
                <SplitView.Panel
                    id="preview"
                    minSize={isMobile ? undefined : PANEL_MIN_WIDTH}
                    collapsible={isMobile}
                    collapsed={isMobile}
                >
                    <IdProvider prefix="ArchivePreviewPanel">
                        <ArchivePreviewPanel />
                    </IdProvider>
                </SplitView.Panel>
                {showDockedContext && (
                    <>
                        <SplitView.Handle id="context-handle" variant="thin" />
                        <SplitView.Panel
                            id="context"
                            defaultSize={`${CONTEXT_MIN_WIDTH}px`}
                            minSize={`${CONTEXT_MIN_WIDTH}px`}
                            groupResizeBehavior="preserve-pixel-size"
                        >
                            <ArchiveContextPanel />
                        </SplitView.Panel>
                    </>
                )}
            </SplitView>
            {showFloatingContext && (
                <FloatingContextPanel boundsSelector={`[data-component="${ARCHIVE_BROWSE_LAYOUT_NAME}"]`}>
                    <ArchiveContextPanel className="min-w-0 grow" />
                </FloatingContextPanel>
            )}
            {showMobileContext && (
                <div data-component="ArchiveBrowseLayout.MobileContext" className="absolute inset-0 bg-surface-neutral">
                    <ArchiveContextPanel selector={false} />
                </div>
            )}
            {showMobileFilter && (
                <div data-component="ArchiveBrowseLayout.MobileFilter" className="absolute inset-0 bg-surface-neutral">
                    <FilterSlot node={filterNode} onPlaced={handleFilterPlaced} />
                </div>
            )}
            {createPortal(
                <IdProvider prefix="ArchiveFilterPanel">
                    <ArchiveFilterPanel inputRef={filterInputRef} />
                </IdProvider>,
                filterNode,
            )}
        </div>
    );
};

ArchiveBrowseLayout.displayName = ARCHIVE_BROWSE_LAYOUT_NAME;
