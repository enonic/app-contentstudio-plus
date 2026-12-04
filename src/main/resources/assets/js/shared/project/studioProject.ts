const LAST_SELECTED_KEY = 'enonic:cs:lastselectedprojectid';
const PROJECT_CHANGED_EVENT = 'enonic:cs:active-project-changed';

interface ProjectChangedDetail {
    projectName?: string;
}

function readLastSelectedProject(): string | undefined {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(LAST_SELECTED_KEY) ?? 'null');
        return typeof value === 'string' && value !== '' ? value : undefined;
    } catch {
        return undefined;
    }
}

// Content Studio keeps its active project in localStorage and announces every change of it on the window.
export function followStudioProject(onProject: (projectName: string) => void): void {
    const lastSelected = readLastSelectedProject();
    if (lastSelected) {
        onProject(lastSelected);
    }

    window.addEventListener(PROJECT_CHANGED_EVENT, (event) => {
        const projectName = (event as CustomEvent<ProjectChangedDetail | undefined>).detail?.projectName;
        if (projectName) {
            onProject(projectName);
        }
    });
}
