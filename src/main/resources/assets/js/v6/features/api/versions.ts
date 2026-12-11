import {requestJson} from '@enonic/ui-utils/request';
import type {ContentVersionHistoryJson} from '../../../resource/json/ContentVersionJson';
import {getActiveProjectName} from '../../../shared/project';
import {type ContentVersion, toHistoryVersion} from '../shared/content/contentVersion';
import {getArchiveUrl} from './archive';
import {withParams} from './cms';

export type VersionHistoryPage = {
    versions: ContentVersion[];
    /** Where the next page starts; absent on the last page. */
    cursor?: string;
    /** The version that is live in `master`; sent with the first page only. */
    onlineVersionId?: string;
};

const rethrow = (error: Error): never => {
    throw error;
};

/** A page of the version history of an archived item, newest first. */
export function fetchVersionHistory(contentId: string, cursor?: string): Promise<VersionHistoryPage> {
    const url = withParams(getArchiveUrl(), {
        project: getActiveProjectName(),
        versionHistory: contentId,
        archived: 'true',
        ...(cursor != null && {cursor}),
    });

    return requestJson<ContentVersionHistoryJson>(url).match(
        (json) => ({
            versions: json.contentVersions.map(toHistoryVersion),
            cursor: json.cursor ?? undefined,
            onlineVersionId: json.onlineVersionId ?? undefined,
        }),
        rethrow,
    );
}
