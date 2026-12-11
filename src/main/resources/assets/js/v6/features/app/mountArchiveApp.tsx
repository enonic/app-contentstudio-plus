import {renderRoot} from '../../../shared/renderRoot';
import {registerArchiveContextWidgets} from '../views/context/archiveContextWidgets';
import {ArchiveApp} from './ArchiveApp';

export function mountArchiveApp(host: HTMLElement): void {
    // ! Content Studio can remove the widget element while the app is still being imported.
    const parent = host.parentNode;
    if (parent == null || !host.isConnected) {
        return;
    }

    registerArchiveContextWidgets();

    const container = document.createElement('div');
    container.className = 'contents';
    host.appendChild(container);

    // ! Content Studio removes the widget element from its parent without telling the widget.
    // ! A hidden element does not change its intersection when it is removed, so the parent is observed.
    const removalObserver = new MutationObserver(() => {
        if (!host.isConnected) {
            unmount();
        }
    });

    const root = renderRoot(container, 'archive', <ArchiveApp />);

    function unmount(): void {
        removalObserver.disconnect();
        root.unmount();
    }

    removalObserver.observe(parent, {childList: true});
}
