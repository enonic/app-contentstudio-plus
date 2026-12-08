import {useStore} from '@nanostores/preact';
import {type ReactElement, useEffect, useRef, useState} from 'react';
import {onValidLicenseLoaded} from '../../../event/validLicenseLoaded';
import {handleError} from '../../../shared/errors';
import {fetchHasValidLicense} from '../api/license';
import {mountArchiveDialogs} from '../shared/dialogs/archive/mountArchiveDialogs';
import {NoLicenseBanner} from '../shared/license/NoLicenseBanner';
import {openNoLicenseDialog} from '../shared/license/NoLicenseDialog';
import {$isArchiveVisible} from '../store/archive-layout';
import {ArchiveBrowse} from '../views/browse/ArchiveBrowse';

const ARCHIVE_APP_NAME = 'ArchiveApp';

export type ArchiveAppProps = {
    // Content Studio removes the widget element without telling the widget.
    onDetached: () => void;
};

export const ArchiveApp = ({onDetached}: ArchiveAppProps): ReactElement => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [isLicensed, setIsLicensed] = useState<boolean>();
    const [wasVisible, setWasVisible] = useState(false);
    const isVisible = useStore($isArchiveVisible);

    // ! The host hides an inactive archive from outside and sends no event, so visibility is observed.
    useEffect(() => {
        const root = rootRef.current;
        if (root == null) {
            return undefined;
        }

        const observer = new IntersectionObserver((entries) => {
            $isArchiveVisible.set(entries[entries.length - 1].isIntersecting);
            if (!root.isConnected) {
                onDetached();
            }
        });
        observer.observe(root);

        return () => {
            observer.disconnect();
            $isArchiveVisible.set(false);
        };
    }, [onDetached]);

    useEffect(() => {
        fetchHasValidLicense().then(setIsLicensed).catch(handleError);
    }, []);

    useEffect(() => {
        if (isLicensed !== false) {
            return undefined;
        }

        const closeDialog = openNoLicenseDialog();
        const stopListening = onValidLicenseLoaded(() => setIsLicensed(true));

        return () => {
            stopListening();
            closeDialog();
        };
    }, [isLicensed]);

    useEffect(() => {
        if (isLicensed) {
            mountArchiveDialogs();
        }
    }, [isLicensed]);

    useEffect(() => {
        if (isVisible) {
            setWasVisible(true);
        }
    }, [isVisible]);

    return (
        <div ref={rootRef} data-component={ARCHIVE_APP_NAME} className="absolute inset-0">
            {isLicensed === false && <NoLicenseBanner variant="full" />}
            {isLicensed && wasVisible && <ArchiveBrowse />}
        </div>
    );
};

ArchiveApp.displayName = ARCHIVE_APP_NAME;
