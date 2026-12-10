import {useStore} from '@nanostores/preact';
import type {ReactElement} from 'react';
import {$archiveContextContent} from '../../../../store/archive-selection';
import {VersionsList} from './VersionsList';

const ARCHIVE_VERSIONS_WIDGET_NAME = 'ArchiveVersionsWidget';

export const ArchiveVersionsWidget = (): ReactElement | null => {
    const content = useStore($archiveContextContent);

    if (!content) return null;

    return (
        <div data-component={ARCHIVE_VERSIONS_WIDGET_NAME}>
            <VersionsList content={content} />
        </div>
    );
};

ArchiveVersionsWidget.displayName = ARCHIVE_VERSIONS_WIDGET_NAME;
