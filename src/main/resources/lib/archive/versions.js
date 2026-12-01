const contentLib = require('/lib/xp/content');
const common = require('/lib/archive/common');

const PUBLISH_OPERATION = 'content.publish';
const ALL = -1;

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

const serveVersion = (project, contentId, versionId) =>
    common.ok(common.runInProject(project, () => contentLib.get({key: contentId, versionId})));

exports.serveVersions = serveVersions;
exports.serveVersion = serveVersion;
