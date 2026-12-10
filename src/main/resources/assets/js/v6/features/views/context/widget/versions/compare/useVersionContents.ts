import {useEffect, useState} from 'react';
import {fetchVersionContent, type VersionContent} from '../../../../../api/publish-report';

type VersionContents = {
    older: VersionContent | null;
    newer: VersionContent | null;
    isLoading: boolean;
    error: unknown;
};

const EMPTY: VersionContents = {older: null, newer: null, isLoading: false, error: null};

/** The content of two versions of one item; nothing is loaded while an id is missing. */
export const useVersionContents = (
    contentId: string | undefined,
    olderVersionId: string | undefined,
    newerVersionId: string | undefined,
): VersionContents => {
    const [state, setState] = useState<VersionContents>(EMPTY);

    useEffect(() => {
        if (!contentId || !olderVersionId || !newerVersionId) {
            setState(EMPTY);
            return;
        }

        let cancelled = false;
        setState({...EMPTY, isLoading: true});

        Promise.all([fetchVersionContent(contentId, olderVersionId), fetchVersionContent(contentId, newerVersionId)])
            .then(([older, newer]) => {
                if (!cancelled) setState({...EMPTY, older, newer});
            })
            .catch((error: unknown) => {
                if (!cancelled) setState({...EMPTY, error});
            });

        return () => {
            cancelled = true;
        };
    }, [contentId, olderVersionId, newerVersionId]);

    return state;
};
