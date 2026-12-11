import {CompareVersionsDialog}
    from '@enonic/lib-contentstudio/v6/widgets/context-panel/widget/versions/compare/CompareVersionsDialog';
import {renderRoot} from '../../../../../shared/renderRoot';
import {ArchiveDeleteDialog} from './ArchiveDeleteDialog';
import {ArchiveRestoreDialog} from './ArchiveRestoreDialog';

let host: HTMLElement | undefined;

/**
 * Renders the archive dialogs in their own root on `body`. Called by every mount of the archive; a second call is a no-op.
 * The root outlives the archive widget, so a running delete or restore still reports its result when the widget is removed.
 */
export function mountArchiveDialogs(): void {
    if (host != null) {
        return;
    }

    host = document.createElement('div');
    document.body.appendChild(host);

    renderRoot(host, 'archive-dialogs', (
        <>
            <ArchiveDeleteDialog />
            <ArchiveRestoreDialog />
            <CompareVersionsDialog />
        </>
    ));
}
