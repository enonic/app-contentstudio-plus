export interface ContentVersionPublishInfoJson {
    first?: string | null;
    from?: string | null;
    to?: string | null;
    time?: string | null;
}

export interface ContentVersionActionJson {
    operation: string;
    opTime: string;
    fields?: string[] | null;
    origin?: string | null;
    editorial?: string | null;
    userDisplayName?: string | null;
}

export interface ContentVersionJson {
    id: string;
    timestamp: string;
    comment?: string | null;
    publishInfo?: ContentVersionPublishInfoJson | null;
    actions?: ContentVersionActionJson[] | null;
}

export interface ContentVersionsJson {
    contentVersions: ContentVersionJson[];
}

export interface ContentVersionHistoryJson extends ContentVersionsJson {
    cursor?: string | null;
    onlineVersionId?: string | null;
}
