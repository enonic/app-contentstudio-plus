import {renderRoot} from '../../../../../shared/renderRoot';
import {CompareVersionsDialog} from '../../../views/context/widget/versions/compare/CompareVersionsDialog';
import {ArchiveDeleteDialog} from './ArchiveDeleteDialog';
import {ArchiveRestoreDialog} from './ArchiveRestoreDialog';

export function mountArchiveDialogs(container: HTMLElement): void {
    const host = document.createElement('div');
    container.appendChild(host);

    renderRoot(host, 'archive-dialogs', (
        <>
            <ArchiveDeleteDialog />
            <ArchiveRestoreDialog />
            <CompareVersionsDialog />
        </>
    ));
}
