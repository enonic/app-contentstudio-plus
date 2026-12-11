import type {
    ContentVersionActionJson,
    ContentVersionJson,
    ContentVersionPublishInfoJson,
} from '../../../../resource/json/ContentVersionJson';

export const PUBLISH_OPERATION = 'content.publish';

export const UNPUBLISH_OPERATION = 'content.unpublish';

export type VersionAction = {
    operation: string;
    opTime: Date;
    /** Names of the content fields the operation changed. */
    fields: string[];
    /** Branch the operation was performed in. */
    origin?: string;
    /** Id of the editorial version a publish originates from. */
    editorial?: string;
    userDisplayName?: string;
};

export type VersionPublishInfo = {
    first?: Date;
    from?: Date;
    to?: Date;
    time?: Date;
};

export type ContentVersion = {
    id: string;
    timestamp: Date;
    comment?: string;
    publishInfo?: VersionPublishInfo;
    actions: VersionAction[];
};

// The version timestamp and `publishInfo.from` come from different clocks on the server.
const SAME_INSTANT_DELTA_MS = 500;

const toDate = (value: string | null | undefined): Date | undefined => (value ? new Date(value) : undefined);

const toPublishInfo = (json: ContentVersionPublishInfoJson, timestamp: Date, isAligned: boolean): VersionPublishInfo => {
    const from = toDate(json.from);
    const isSameInstant = isAligned && from && Math.abs(from.getTime() - timestamp.getTime()) < SAME_INSTANT_DELTA_MS;

    return {
        first: toDate(json.first),
        from: isSameInstant ? timestamp : from,
        to: toDate(json.to),
        time: toDate(json.time),
    };
};

const toAction = (json: ContentVersionActionJson): VersionAction => ({
    operation: json.operation,
    opTime: new Date(json.opTime),
    fields: json.fields ?? [],
    origin: json.origin ?? undefined,
    editorial: json.editorial ?? undefined,
    userDisplayName: json.userDisplayName ?? undefined,
});

const toVersion = (json: ContentVersionJson, isPublishStartAligned: boolean): ContentVersion => {
    const timestamp = new Date(json.timestamp);

    return {
        id: json.id,
        timestamp,
        comment: json.comment ?? undefined,
        publishInfo: json.publishInfo ? toPublishInfo(json.publishInfo, timestamp, isPublishStartAligned) : undefined,
        actions: (json.actions ?? []).map(toAction),
    };
};

/** A version for the publish report: a publish start within half a second of the version is set to the version time. */
export const toContentVersion = (json: ContentVersionJson): ContentVersion => toVersion(json, true);

/** A version for the version history, with the dates as the server sent them. */
export const toHistoryVersion = (json: ContentVersionJson): ContentVersion => toVersion(json, false);

export const isPublished = (version: ContentVersion): boolean => !!version.publishInfo?.from;

export const isUnpublished = (version: ContentVersion): boolean => !!version.publishInfo && !version.publishInfo.from;

export const isScheduled = (version: ContentVersion): boolean => {
    const from = version.publishInfo?.from;
    return !!from && from > version.timestamp && from > new Date();
};

export const findAction = (version: ContentVersion, operation: string): VersionAction | undefined =>
    version.actions.find(action => action.operation === operation);
