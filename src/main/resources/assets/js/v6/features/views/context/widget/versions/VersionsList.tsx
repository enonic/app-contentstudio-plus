import {useI18n} from '../../../../../../shared/i18n';
import {errorMessage} from '../../../../../../shared/notifications';
import {Button, Listbox} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {type ReactElement, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {ArchivedContent} from '../../../../shared/content/archivedContent';
import {$selectedVersions, $versions, $versionsByDate, setSelectedVersions} from '../../../../store/versions';
import {useInfiniteScroll} from './hooks/useInfiniteScroll';
import {useVersionsData} from './hooks/useVersionsData';
import {useVersionsKeyboard} from './hooks/useVersionsKeyboard';
import {VersionSelectionToolbar} from './VersionSelectionToolbar';
import {VersionsListContent} from './VersionsListContent';
import {VersionsShowAllActivitiesSection} from './VersionsShowAllActivitiesSection';

const LOAD_MORE_ROOT_MARGIN = '200px';

const COMPONENT_NAME = 'VersionsList';

type VersionsListProps = {
    content: ArchivedContent;
};

/** The versions of a content grouped by date, with infinite scroll and keyboard navigation. */
export const VersionsList = ({content}: VersionsListProps): ReactElement => {
    const versions = useStore($versions);
    const versionsByDate = useStore($versionsByDate);
    const selection = useStore($selectedVersions);
    const selectionArray = useMemo(() => Array.from(selection), [selection]);
    const selectedVersions = useMemo(() => versions.filter((v) => selection.has(v.id)), [versions, selection]);

    const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
    const [expandedVersionId, setExpandedVersionId] = useState<string | null>(null);
    const [isFocused, setIsFocused] = useState(false);

    const listRef = useRef<HTMLDivElement | null>(null);

    const noVersionsLabel = useI18n('widget.versions.noVersions');
    const loadingLabel = useI18n('widget.versions.loading');
    const retryLabel = useI18n('action.retry');

    const {hasMore, isLoading, error, loadMore, retry} = useVersionsData(content);

    const expandVersion = useCallback((versionId: string) => setExpandedVersionId(versionId), []);

    const collapseExpanded = useCallback(() => setExpandedVersionId(null), []);

    const toggleExpanded = useCallback((versionId: string) => {
        setExpandedVersionId((current) => (current === versionId ? null : versionId));
    }, []);

    const {handleKeyDown} = useVersionsKeyboard({
        activeListItemId: activeVersionId,
        expandedVersionId,
        onExpand: expandVersion,
        onCollapse: collapseExpanded,
    });

    const loadMoreRef = useInfiniteScroll<HTMLDivElement>({
        hasMore,
        isLoading,
        onLoadMore: loadMore,
        rootMargin: LOAD_MORE_ROOT_MARGIN,
        threshold: 0,
    });

    useEffect(() => {
        setActiveVersionId(null);
        setExpandedVersionId(null);
    }, [content.id]);

    useEffect(() => {
        if (expandedVersionId && expandedVersionId !== activeVersionId) {
            setExpandedVersionId(null);
        }
    }, [activeVersionId, expandedVersionId]);

    useEffect(() => {
        if (!isFocused) {
            setExpandedVersionId(null);
        }
    }, [isFocused]);

    const errorSection = error != null && (
        <div className="flex flex-col items-center gap-2.5">
            <div className="text-center text-red-600">{errorMessage(error)}</div>
            <Button label={retryLabel} size="sm" variant="outline" onClick={retry} />
        </div>
    );

    if (versions.length === 0 && error != null) {
        return errorSection || null;
    }

    if (versions.length === 0 && !isLoading) {
        return <div className="text-center text-subtle">{noVersionsLabel}</div>;
    }

    return (
        <div data-component={COMPONENT_NAME} className="flex flex-col gap-5">
            {selection.size === 0 && <VersionsShowAllActivitiesSection />}

            {selection.size > 0 && (
                <VersionSelectionToolbar
                    contentId={content.id}
                    selectedVersions={selectedVersions}
                    onCancel={() => listRef.current?.focus()}
                />
            )}

            <div onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}>
                <Listbox
                    selectionMode="multiple"
                    selection={selectionArray}
                    focusMode="activedescendant"
                    active={activeVersionId}
                    setActive={setActiveVersionId}
                    onSelectionChange={setSelectedVersions}
                >
                    <VersionsListContent
                        versionsByDate={versionsByDate}
                        activeVersionId={activeVersionId}
                        expandedVersionId={expandedVersionId}
                        isFocused={isFocused}
                        onKeyDown={handleKeyDown}
                        onToggleExpanded={toggleExpanded}
                        listRef={listRef}
                    />
                </Listbox>

                {isLoading && (
                    <div className="flex items-center justify-center text-sm text-grey-600">{loadingLabel}</div>
                )}

                {errorSection}

                {hasMore && !isLoading && error == null && <div ref={loadMoreRef} className="h-10 w-full opacity-0" />}
            </div>
        </div>
    );
};

VersionsList.displayName = COMPONENT_NAME;
