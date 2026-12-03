import {Body} from '@enonic/lib-admin-ui/dom/Body';
import {DivEl} from '@enonic/lib-admin-ui/dom/DivEl';
import {Panel} from '@enonic/lib-admin-ui/ui/panel/Panel';
import {ResponsiveManager} from '@enonic/lib-admin-ui/ui/responsive/ResponsiveManager';
import {ArchiveBrowsePanel} from './ArchiveBrowsePanel';
import {fetchHasValidLicense} from './v6/features/api/license';
import {handleError} from './shared/errors';
import {NoLicenseBannerElement} from './v6/features/shared/license/NoLicenseBannerElement';
import {openNoLicenseDialog} from './v6/features/shared/license/NoLicenseDialog';
import {onValidLicenseLoaded} from './event/validLicenseLoaded';
import {mountArchiveDialogs} from './v6/features/shared/dialogs/archive/mountArchiveDialogs';

export class ArchiveAppContainer
    extends DivEl {

    private appPanel?: Panel;

    private browsePanel?: ArchiveBrowsePanel;

    private noLicenseBanner?: NoLicenseBannerElement;

    private active: boolean = false;

    constructor() {
        super('app-container archive-app-container');

        // ! The host hides an inactive widget from outside and sends no event, so visibility is observed.
        const observer = new IntersectionObserver((entries: IntersectionObserverEntry[]) => {
            this.setActive(entries[entries.length - 1].isIntersecting);
            if (!this.getHTMLElement().isConnected) {
                observer.disconnect();
            }
        });
        observer.observe(this.getHTMLElement());

        fetchHasValidLicense().then((isValid: boolean) => {
            this.handleValidationCheckResult(isValid);
        }).catch(handleError);
    }

    private setActive(active: boolean): void {
        if (this.active === active) {
            return;
        }

        this.active = active;
        Body.get().toggleClass('archive', active);

        if (active) {
            this.activateAppPanel();
        }
    }

    private activateAppPanel(): void {
        if (!this.appPanel) {
            return;
        }

        this.show();

        if (!this.browsePanel) {
            this.browsePanel = new ArchiveBrowsePanel();
            this.browsePanel.setDoOffset(false);
            this.appPanel.appendChild(this.browsePanel);
            ResponsiveManager.fireResizeEvent();
        }
    }

    private handleValidationCheckResult(isValid: boolean): void {
        if (isValid) {
            this.handleValidLicenseLoaded();
        } else {
            this.addClass('no-license');
            this.renderNoLicense();
        }
    }

    private renderNoLicense(): void {
        this.noLicenseBanner = new NoLicenseBannerElement({variant: 'full'});
        this.appendChild(this.noLicenseBanner);

        const stopListening = onValidLicenseLoaded(() => {
            stopListening();
            this.handleValidLicenseLoaded();
        });

        openNoLicenseDialog();
    }

    private handleValidLicenseLoaded(): void {
        this.removeClass('no-license');
        this.noLicenseBanner?.remove();
        this.noLicenseBanner = undefined;

        const appPanel = new Panel('deck-panel archive-app-panel content-app-panel');
        appPanel.setDoOffset(false);
        this.appPanel = appPanel;

        this.whenRendered(() => {
            this.appendChild(appPanel);
            mountArchiveDialogs(this.getHTMLElement());
        });

        if (this.active) {
            this.activateAppPanel();
        }
    }

}
