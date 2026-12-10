import {useCallback, useEffect, useRef, useState} from 'react';
import {fetchVersionHistory} from '../../../../../api/versions';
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
};

/** Loads the versions of the content into the versions store: the first page for a new content, then page by page. */
export const useVersionsData = (content: ArchivedContent): UseVersionsDataResult => {
    const [hasMore, setHasMore] = useState(true);
    const [cursor, setCursor] = useState<string | undefined>();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const loadIdRef = useRef(0);

    const contentId = content.id;
    const createdTime = content.createdTime?.getTime();
    // An item that was restored and archived again keeps its id and gets new versions.
    const archivedTime = content.archivedTime?.getTime();

    useEffect(() => {
        const id = ++loadIdRef.current;
        const isCurrent = (): boolean => loadIdRef.current === id;

        setIsLoading(true);
        setError(null);
        setContentCreatedTime(createdTime == null ? undefined : new Date(createdTime));

        fetchVersionHistory(contentId)
            .then((page) => {
                if (!isCurrent()) return;
                setVersions(page.versions);
                setOnlineVersionId(page.onlineVersionId);
                resetVersionsSelection();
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

        return () => {
            loadIdRef.current++;
        };
    }, [contentId, createdTime, archivedTime]);

    useEffect(
        () => () => {
            setVersions([]);
            setOnlineVersionId(undefined);
            setContentCreatedTime(undefined);
            resetVersionsSelection();
            setAllVersionsLoaded(false);
        },
        [],
    );

    const loadMore = useCallback(() => {
        if (!hasMore || isLoading) return;

        const id = loadIdRef.current;
        const isCurrent = (): boolean => loadIdRef.current === id;

        setIsLoading(true);
        setError(null);

        fetchVersionHistory(contentId, cursor)
            .then((page) => {
                if (!isCurrent()) return;
                appendVersions(page.versions);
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
    }, [contentId, cursor, hasMore, isLoading]);

    return {hasMore, isLoading, error, loadMore};
};
