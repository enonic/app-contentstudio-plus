/*global app, require*/

const admin = require('/lib/xp/admin');
const portal = require('/lib/xp/portal');
const authLib = require('/lib/xp/auth');
const i18n = require('/lib/xp/i18n');

const getPhrases = function (locales) {
    const phrases = {};
    const bundles = ['i18n/phrases'];

    for (const bundleIndex in bundles) {
        const bundlePhrases = i18n.getPhrases(locales, [bundles[bundleIndex]]);
        for (const key in bundlePhrases) {
            phrases[key] = bundlePhrases[key]
        }
    }

    return phrases;
};

const getConfig = (locales) => {
    const csAppName = 'com.enonic.app.contentstudio';
    const csToolUri = admin.getToolUrl(csAppName, 'main');
    const user = authLib.getUser();

    return {
        branch: 'draft',
        appId: app.name,
        services: {
            licenseUrl: portal.apiUrl({
                api: `${app.name}:license`,
            }),
            layersUrl: portal.apiUrl({
                api: `${app.name}:layers`,
            }),
            archiveUrl: portal.apiUrl({
                api: `${app.name}:archive`,
            }),
        },
        extensionApiUrl: portal.apiUrl({
            api: 'admin:extension',
        }),
        toolUri: csToolUri,
        phrasesAsJson: JSON.stringify(getPhrases(locales)),
        user
    };
}

exports.getConfig = getConfig;
