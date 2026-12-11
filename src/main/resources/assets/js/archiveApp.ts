import {Project} from '@enonic/lib-contentstudio/app/settings/data/project/Project';
import {setActiveProject as setStudioActiveProject} from '@enonic/lib-contentstudio/v6/entities/project/activeProject.store';
import {setPhrases as setStudioPhrases} from '@enonic/lib-contentstudio/v6/shared/i18n';
import {setActiveProjectResolver} from '@enonic/lib-contentstudio/v6/shared/lib/url/cms';
import {mountNotifications} from './extension/mountNotifications';
import {initConfig} from './shared/config';
import {initLegacyConfig} from './shared/config/legacy';
import {setPhrases} from './shared/i18n';
import {getActiveProjectName, setActiveProject} from './shared/project';
import {followStudioProject} from './shared/project/studioProject';
import {getModuleScript, getRequiredAttribute} from './util/ModuleScriptHelper';

// ! Import the app lazily so the config is initialized (initConfig below)
// ! before the bundled Content Studio modules run their import-time code.
const injectApp = async (host: HTMLElement): Promise<void> => {
    const {mountArchiveApp} = await import('./v6/features/app/mountArchiveApp');
    mountArchiveApp(host);
};

void (() => {
    const currentScript = getModuleScript('/archive.js');
    const elemId = getRequiredAttribute(currentScript, 'data-widget-id');

    const host = document.getElementById(elemId);
    if (!host) {
        throw Error(`Could not find the widget element: ${elemId}`);
    }
    const configScriptId = getRequiredAttribute(currentScript, 'data-config-script-id');
    const {phrases} = initConfig(configScriptId);
    setPhrases(phrases);
    initLegacyConfig(configScriptId);
    setStudioPhrases(phrases);
    mountNotifications();
    setActiveProjectResolver(() => getActiveProjectName() || undefined);

    let isInjected = false;

    followStudioProject((projectName) => {
        setStudioActiveProject(Project.create().setName(projectName).setDisplayName(projectName).build());
        setActiveProject(projectName);

        if (!isInjected) {
            isInjected = true;
            void injectApp(host);
        }
    });
})();
