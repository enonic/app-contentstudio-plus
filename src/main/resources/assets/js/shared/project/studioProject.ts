import {requestJson} from '@enonic/ui-utils/request';
import {$config} from '../config';

const PROJECT_CHANGED_EVENT = 'enonic:cs:active-project-changed';
const PROJECT_NAME = /^[a-z0-9][a-z0-9_-]*$/;

interface ProjectChangedDetail {
    projectName?: string;
}

// Content Studio keeps the project of the tab first in the hash: `#/<project>/widget/plus/archive`.
function readProjectFromUrl(): string | undefined {
    const projectName = window.location.hash.replace(/^#\/?/, '').split('/')[0];
    return PROJECT_NAME.test(projectName) ? projectName : undefined;
}

async function isProjectAvailable(projectName: string): Promise<boolean> {
    const query = new URLSearchParams({project: projectName, available: ''});
    const result = await requestJson<{available?: boolean}>(`${$config.get().services.archiveUrl}?${query.toString()}`);

    return result.match(
        (json) => json.available === true,
        (error) => {
            console.error(error);
            return false;
        },
    );
}

export function followStudioProject(onProject: (projectName: string) => void): void {
    let isAnnounced = false;

    window.addEventListener(PROJECT_CHANGED_EVENT, (event) => {
        const projectName = (event as CustomEvent<ProjectChangedDetail | undefined>).detail?.projectName;
        if (projectName) {
            isAnnounced = true;
            onProject(projectName);
        }
    });

    const projectFromUrl = readProjectFromUrl();
    if (!projectFromUrl) return;

    void isProjectAvailable(projectFromUrl).then((isAvailable) => {
        if (isAvailable && !isAnnounced) {
            onProject(projectFromUrl);
        }
    });
}
