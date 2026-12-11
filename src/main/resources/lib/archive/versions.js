const contentLib = require('/lib/xp/content');
const common = require('/lib/archive/common');
const principalsLib = require('/lib/archive/principals');

const PUBLISH_OPERATION = 'content.publish';
const MASTER = 'master';
const ALL = -1;
const HISTORY_PAGE_SIZE = 10;
const CURSOR = /^[\w+/=-]{1,1024}$/;

const findAllVersions = (contentId) => (contentLib.getVersions({key: contentId, count: ALL}) || {}).hits || [];

const toActions = (version) => (version.actions || []).map((action) => ({operation: action.operation, opTime: action.opTime}));

const findPublishInfo = (contentId, version) => {
    const isPublish = (version.actions || []).some((action) => action.operation === PUBLISH_OPERATION);

    if (!isPublish) {
        return null;
    }

    try {
        const content = contentLib.get({key: contentId, versionId: version.versionId});

        return content ? content.publish || {} : null;
    } catch (e) {
        return null;
    }
};

const toVersion = (contentId, version) => ({
    id: version.versionId,
    timestamp: version.timestamp,
    publishInfo: findPublishInfo(contentId, version),
    actions: toActions(version),
});

const serveVersions = (project, contentId, isArchived) => {
    const run = isArchived ? common.runInArchive : common.runInProject;
    const content = run(project, () => contentLib.get({key: contentId}));

    if (!content) {
        return common.notFound();
    }

    const contentVersions = common.runInProject(project, () =>
        findAllVersions(contentId).map((version) => toVersion(contentId, version))
    );

    return common.ok({path: content._path, contentVersions});
};

const versionExists = (contentId, versionId) => {
    try {
        return !!contentLib.get({key: contentId, versionId});
    } catch (e) {
        return false;
    }
};

// A publish can name an editorial version that was removed later.
const findEditorial = (contentId, action, pageVersionIds) => {
    const editorial = action.editorial;
    const isKnown = !!editorial && (pageVersionIds.indexOf(editorial) >= 0 || versionExists(contentId, editorial));

    return isKnown ? editorial : null;
};

const toHistoryVersion = (contentId, version, pageVersionIds) => ({
    id: version.versionId,
    timestamp: version.timestamp,
    comment: version.comment,
    publishInfo: findPublishInfo(contentId, version),
    actions: (version.actions || []).map((action) => ({
        operation: action.operation,
        fields: action.fields || [],
        origin: action.origin,
        editorial: findEditorial(contentId, action, pageVersionIds),
        userDisplayName: principalsLib.getPrincipalName(action.user) || '',
        opTime: action.opTime,
    })),
});

const findOnlineVersionId = (contentId) => {
    const activeVersions = contentLib.getActiveVersions({key: contentId, branches: [MASTER]}) || {};

    return activeVersions[MASTER] ? activeVersions[MASTER].versionId : null;
};

const isCursor = (value) => typeof value === 'string' && CURSOR.test(value);

// A cursor can have the right characters and still not be one that XP made.
const findHistoryPage = (contentId, cursor) => {
    try {
        return contentLib.getVersions({key: contentId, count: HISTORY_PAGE_SIZE, cursor}) || {};
    } catch (e) {
        if (cursor) {
            return null;
        }
        throw e;
    }
};

const serveVersionHistory = (project, contentId, isArchived, cursor) => {
    const run = isArchived ? common.runInArchive : common.runInProject;

    if (!run(project, () => contentLib.get({key: contentId}))) {
        return common.notFound();
    }

    const history = common.runInProject(project, () => {
        const page = findHistoryPage(contentId, cursor);

        if (!page) {
            return null;
        }

        const versions = page.hits || [];
        const pageVersionIds = versions.map((version) => version.versionId);

        return {
            contentVersions: versions.map((version) => toHistoryVersion(contentId, version, pageVersionIds)),
            cursor: page.cursor,
            // The online version is needed once, with the first page.
            onlineVersionId: cursor ? null : findOnlineVersionId(contentId),
        };
    });

    return history ? common.ok(history) : common.badRequest();
};

const serveVersion = (project, contentId, versionId) => {
    const content = common.runInProject(project, () => contentLib.get({key: contentId, versionId}));

    return content ? common.ok(content) : common.notFound();
};

exports.isCursor = isCursor;
exports.serveVersions = serveVersions;
exports.serveVersionHistory = serveVersionHistory;
exports.serveVersion = serveVersion;
