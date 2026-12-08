import {IdProvider} from '@enonic/ui';
import {type ReactElement, useEffect} from 'react';
import {ArchiveBrowseToolbar} from '../../../../ArchiveBrowseToolbar';
import {loadArchiveItems} from '../../store/archive-list';
import {startArchiveBrowseListeners} from './archiveBrowseListeners';
import {ArchiveBrowseLayout} from './layout/ArchiveBrowseLayout';

const ARCHIVE_BROWSE_NAME = 'ArchiveBrowse';

// The UI tests find some elements by the prefix of the generated ids, so every part keeps its own prefix.
export const ArchiveBrowse = (): ReactElement => {
    useEffect(() => {
        const stopListeners = startArchiveBrowseListeners();
        void loadArchiveItems();

        return stopListeners;
    }, []);

    return (
        <div data-component={ARCHIVE_BROWSE_NAME} className="absolute inset-0 overflow-hidden">
            <IdProvider prefix="ArchiveBrowseToolbar">
                <ArchiveBrowseToolbar />
            </IdProvider>
            <IdProvider prefix="ArchiveBrowseLayout">
                <ArchiveBrowseLayout />
            </IdProvider>
        </div>
    );
};

ArchiveBrowse.displayName = ARCHIVE_BROWSE_NAME;
