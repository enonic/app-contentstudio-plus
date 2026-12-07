const contentLib = require('/lib/xp/content');
const common = require('/lib/archive/common');
const iconsLib = require('/lib/archive/icons');

const ALL = -1;
const IN_PROGRESS = 'IN_PROGRESS';
const THUMBNAIL = '_thumbnail';
const SOURCE_LABEL = 'source';
const IMAGE_TYPES = ['media:image', 'media:vector'];

const hasSource = (attachments) => Object.keys(attachments).some((name) => attachments[name].label === SOURCE_LABEL);

const toItem = (content) => {
    const attachments = content.attachments || {};

    return {
        id: content._id,
        name: content._name,
        path: content._path,
        displayName: content.displayName,
        type: content.type,
        variantOf: content.variantOf || null,
        publish: content.publish || null,
        modifiedTime: content.modifiedTime,
        thumbnail: !!attachments[THUMBNAIL],
        isImage: IMAGE_TYPES.indexOf(content.type) >= 0 && hasSource(attachments),
    };
};

const toItems = (contents, project) =>
    iconsLib.withIconUrls(contents.map(toItem), project, true).map((item) => {
        delete item.thumbnail;
        return item;
    });

const serveContent = (project, contentId) => {
    const content = common.runInProject(project, () => contentLib.get({key: contentId}));

    return content ? common.ok(toItems([content], project)[0]) : common.notFound();
};

const serveVariants = (project, contentId) => {
    const result = common.runInProject(project, () =>
        contentLib.query({query: `variantOf = '${contentId}'`, sort: 'modifiedTime DESC', count: ALL})
    );

    return common.ok({contents: toItems((result || {}).hits || [], project)});
};

const childPath = (parent, name) => (parent === '/' ? '' : parent) + '/' + name;

const jsonError = (status, message) => ({
    status,
    contentType: 'application/json',
    body: {message},
});

const duplicate = (project, contentId, parent, name) => {
    try {
        return common.runInProject(project, () => {
            if (contentLib.exists({key: childPath(parent, name)})) {
                return jsonError(409, `Content named "${name}" already exists in ${parent}`);
            }

            const result = contentLib.duplicate({
                contentId,
                parent,
                name,
                variant: true,
                includeChildren: false,
                workflow: {state: IN_PROGRESS, checks: {}},
            });

            return common.ok({id: result.duplicatedContents[0]});
        });
    } catch (e) {
        return jsonError(500, String((e && e.message) || e));
    }
};

exports.serveContent = serveContent;
exports.serveVariants = serveVariants;
exports.duplicate = duplicate;
