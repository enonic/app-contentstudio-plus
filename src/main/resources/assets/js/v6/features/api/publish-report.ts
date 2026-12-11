import {requestJson} from '@enonic/ui-utils/request';
import {getActiveProjectName} from '../../../shared/project';
import type {ContentVersionsJson} from '../../../resource/json/ContentVersionJson';
import {$config} from '../../../shared/config';
import {type ContentVersion, toContentVersion} from '../shared/content/contentVersion';
import {withParams} from './cms';

export type PublishReportData = {
    path: string;
    versions: ContentVersion[];
};

export type VersionContent = Record<string, unknown>;

type PublishReportJson = ContentVersionsJson & {path: string};

const VERSION_METADATA_KEYS = [
    '_id',
    'creator',
    'createdTime',
    'hasChildren',
    'modifiedTime',
    'validationErrors',
    'publish',
    'workflow',
    'valid',
    'originProject',
    'type',
    'owner',
    'modifier',
];

const versionContentCache = new Map<string, Promise<VersionContent>>();

const rethrow = (error: Error): never => {
    throw error;
};

export function fetchPublishReportData(contentId: string, isArchived: boolean): Promise<PublishReportData> {
    const url = withParams($config.get().services.archiveUrl, {
        project: getActiveProjectName(),
        versions: contentId,
        archived: String(isArchived),
    });

    return requestJson<PublishReportJson>(url).match(
        (json) => ({path: json.path, versions: json.contentVersions.map(toContentVersion)}),
        rethrow,
    );
}

const stripMetadata = (content: VersionContent): VersionContent => {
    const cleaned = {...content};
    VERSION_METADATA_KEYS.forEach((key) => {
        delete cleaned[key];
    });
    return cleaned;
};

export function fetchVersionContent(contentId: string, versionId: string): Promise<VersionContent> {
    const cached = versionContentCache.get(versionId);
    if (cached !== undefined) {
        return cached;
    }

    const url = withParams($config.get().services.archiveUrl, {
        project: getActiveProjectName(),
        contentId,
        version: versionId,
    });
    const promise = requestJson<VersionContent>(url).match(stripMetadata, rethrow);
    versionContentCache.set(versionId, promise);
    promise.catch(() => versionContentCache.delete(versionId));
    return promise;
}
