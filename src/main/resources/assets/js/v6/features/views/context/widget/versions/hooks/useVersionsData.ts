import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {fetchVersionHistory, type VersionHistoryPage} from '../../../../../api/versions';
import type {ArchivedContent} from '../../../../../shared/content/archivedContent';
import {
    appendVersions,
    resetVersionsSelection,
    setAllVersionsLoaded,
    setContentCreatedTime,
    setOnlineVersionId,
    setVersions,
} from '../../../../../store/versions';

type UseVersionsDataResult = {
    hasMore: boolean;
    isLoading: boolean;
    error: unknown;
    loadMore: () => void;
    /** Repeats the request that failed. */
    retry: () => void;
};

const clearVersions = (): void => {
    setVersions([]);
    setOnlineVersionId(undefined);
    setContentCreatedTime(undefined);
    resetVersionsSelection();
    setAllVersionsLoaded(false);
};

/** Loads the versions of the content into the versions store: the first page for a new content, then page by page. */
export const useVersionsData = (content: ArchivedContent): UseVersionsDataResult => {
    const [hasMore, setHasMore] = useState(false);
    const [cursor, setCursor] = useState<string | undefined>();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<unknown>(null);
    const [attempt, setAttempt] = useState(0);
    const [isFirstPageLoaded, setIsFirstPageLoaded] = useState(false);
    const loadIdRef = useRef(0);

    const contentId = content.id;
    const createdTime = content.createdTime?.getTime();
    // An item that was restored and archived again keeps its id and gets new versions.
    const archivedTime = content.archivedTime?.getTime();

    const load = useCallback((request: Promise<VersionHistoryPage>, onLoaded: (page: VersionHistoryPage) => void) => {
        const id = ++loadIdRef.current;
        const isCurrent = (): boolean => loadIdRef.current === id;

        setIsLoading(true);
        setError(null);

        request
            .then((page) => {
                if (!isCurrent()) return;
                onLoaded(page);
                setHasMore(page.cursor != null);
                setAllVersionsLoaded(page.cursor == null);
                setCursor(page.cursor);
            })
            .catch((reason: unknown) => {
                if (isCurrent()) setError(reason);
            })
            .finally(() => {
                if (isCurrent()) setIsLoading(false);
            });
    }, []);

    // The versions and the selection of the previous content must not be usable while the new ones load.
    useLayoutEffect(() => {
        loadIdRef.current++;
        clearVersions();
        setHasMore(false);
        setCursor(undefined);
        setIsFirstPageLoaded(false);
        setIsLoading(true);
        setError(null);

        return clearVersions;
    }, [contentId, createdTime, archivedTime]);

    useEffect(() => {
        setContentCreatedTime(createdTime == null ? undefined : new Date(createdTime));

        load(fetchVersionHistory(contentId), (page) => {
            setVersions(page.versions);
            setOnlineVersionId(page.onlineVersionId);
            setIsFirstPageLoaded(true);
        });

        return () => {
            loadIdRef.current++;
        };
    }, [contentId, createdTime, archivedTime, attempt, load]);

    const loadMore = useCallback(() => {
        if (!hasMore || isLoading) return;

        load(fetchVersionHistory(contentId, cursor), (page) => appendVersions(page.versions));
    }, [contentId, cursor, hasMore, isLoading, load]);

    const retry = useCallback(() => {
        if (isFirstPageLoaded) {
            loadMore();
        } else {
            setAttempt((current) => current + 1);
        }
    }, [isFirstPageLoaded, loadMore]);

    return {hasMore, isLoading, error, loadMore, retry};
};
