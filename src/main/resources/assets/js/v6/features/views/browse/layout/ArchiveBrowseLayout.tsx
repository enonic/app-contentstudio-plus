import {type Element} from '@enonic/lib-admin-ui/dom/Element';
import {ResponsiveManager} from '@enonic/lib-admin-ui/ui/responsive/ResponsiveManager';
import {cn} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {useCallback, useEffect, useRef, type ReactElement} from 'react';
import type {Layout} from 'react-resizable-panels';
import {LegacyElement} from '../../../../../shared/LegacyElement';
import {LegacyElementHost} from '../../../shared/ui/LegacyElementHost';
import {SplitView} from '../../../shared/ui/split-view';
import {
    $contextPanelMode,
    $isContextOpen,
    $isFilterOpen,
    $isMobilePreviewOpen,
    CONTEXT_MIN_WIDTH,
    setContextLayoutMetrics,
} from '../../../store/archive-layout';
import {ArchiveContextPanel} from '../../context/ArchiveContextPanel';
import {FloatingContextPanel} from './FloatingContextPanel';
import {GRID_PANEL_ID, resolveArchivePanelLayout} from './resolveArchivePanelLayout';

const RESIZE_NOTIFY_DELAY_MS = 200;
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

export type ArchiveBrowseLayoutProps = {
    // Owned by ArchiveBrowsePanel; the layout only places them.
    gridPanel: Element;
    previewPanel: Element;
    filterPanel: Element;
};

const STORAGE_ID = 'archive-layout';
const ARCHIVE_BROWSE_LAYOUT_NAME = 'ArchiveBrowseLayout';

// Legacy panels must fill their hosts; `!` beats the unlayered legacy CSS.
const LEGACY_PANEL_OVERRIDES = '[&_.filter-panel]:!inset-0 [&_.filter-panel]:!w-auto';

export const ArchiveBrowseLayout = ({gridPanel, previewPanel, filterPanel}: ArchiveBrowseLayoutProps): ReactElement => {
    const isContextOpen = useStore($isContextOpen);
    const mode = useStore($contextPanelMode);
    const isMobilePreviewOpen = useStore($isMobilePreviewOpen);
    const isFilterOpen = useStore($isFilterOpen);

    const rootRef = useRef<HTMLDivElement>(null);
    const totalWidthRef = useRef(0);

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

    // Hosted legacy content re-measures only on ResponsiveManager events.
    // ? The timer is owned here instead of AppHelper.debounce, which returns
    // no handle to cancel a pending fire before unmount.
    const resizeTimerRef = useRef<number>(undefined);

    useEffect(() => () => window.clearTimeout(resizeTimerRef.current), []);

    const handlePanelResize = useCallback(() => {
        window.clearTimeout(resizeTimerRef.current);
        resizeTimerRef.current = window.setTimeout(() => ResponsiveManager.fireResizeEvent(), RESIZE_NOTIFY_DELAY_MS);
    }, []);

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

    // ! Grid and preview stay mounted through mode changes: re-parenting would
    // reload the preview iframe. Mobile visibility is collapse, not unmount.
    const gridCollapsed = isMobile && isMobilePreviewOpen;
    const previewCollapsed = isMobile && !isMobilePreviewOpen;

    const showFilterSplitPanel = isFilterOpen && !isMobile;
    const showMobileFilter = isFilterOpen && isMobile;
    const showDockedContext = isContextOpen && mode === 'docked';
    const showFloatingContext = isContextOpen && mode === 'floating';
    const showMobileContext = isContextOpen && isMobile;

    const panelIds = getPanelIds(showFilterSplitPanel, showDockedContext);

    // top-15 clears the 60px legacy toolbar.
    return (
        <div
            ref={rootRef}
            data-component={ARCHIVE_BROWSE_LAYOUT_NAME}
            className={cn('absolute inset-x-0 bottom-0 top-15', isMobile && 'overflow-hidden', LEGACY_PANEL_OVERRIDES)}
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
                            onResize={handlePanelResize}
                        >
                            <LegacyElementHost element={filterPanel} className="size-full bg-surface-neutral" />
                        </SplitView.Panel>
                        <SplitView.Handle id="filter-handle" variant="thin" />
                    </>
                )}
                <SplitView.Panel
                    id={GRID_PANEL_ID}
                    defaultSize={GRID_DEFAULT_SIZE}
                    minSize={isMobile ? undefined : PANEL_MIN_WIDTH}
                    collapsible={isMobile}
                    collapsed={gridCollapsed}
                    onResize={handlePanelResize}
                >
                    <LegacyElementHost element={gridPanel} className="size-full" />
                </SplitView.Panel>
                {!isMobile && <SplitView.Handle id="grid-preview-handle" variant="thin" />}
                <SplitView.Panel
                    id="preview"
                    minSize={isMobile ? undefined : PANEL_MIN_WIDTH}
                    collapsible={isMobile}
                    collapsed={previewCollapsed}
                    onResize={handlePanelResize}
                >
                    <LegacyElementHost element={previewPanel} className="size-full" />
                </SplitView.Panel>
                {showDockedContext && (
                    <>
                        <SplitView.Handle id="context-handle" variant="thin" />
                        <SplitView.Panel
                            id="context"
                            defaultSize={`${CONTEXT_MIN_WIDTH}px`}
                            minSize={`${CONTEXT_MIN_WIDTH}px`}
                            groupResizeBehavior="preserve-pixel-size"
                            onResize={handlePanelResize}
                        >
                            <ArchiveContextPanel />
                        </SplitView.Panel>
                    </>
                )}
            </SplitView>
            {showFloatingContext && (
                <FloatingContextPanel boundsSelector={`[data-component="${ARCHIVE_BROWSE_LAYOUT_NAME}"]`} onResized={handlePanelResize}>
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
                    <LegacyElementHost element={filterPanel} className="size-full" />
                </div>
            )}
        </div>
    );
};

ArchiveBrowseLayout.displayName = ARCHIVE_BROWSE_LAYOUT_NAME;

export class ArchiveBrowseLayoutElement extends LegacyElement<typeof ArchiveBrowseLayout, ArchiveBrowseLayoutProps> {
    constructor(props: ArchiveBrowseLayoutProps) {
        super(props, ArchiveBrowseLayout);
    }
}
