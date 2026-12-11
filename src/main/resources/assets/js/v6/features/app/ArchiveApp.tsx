import {type ReactElement, useEffect, useRef, useState} from 'react';
import {handleError} from '../../../shared/errors';
import {fetchHasValidLicense} from '../api/license';
import {mountArchiveDialogs} from '../shared/dialogs/archive/mountArchiveDialogs';
import {NoLicenseBanner} from '../shared/license/NoLicenseBanner';
import {openNoLicenseDialog} from '../shared/license/NoLicenseDialog';
import {onValidLicenseLoaded} from '../shared/license/validLicenseLoaded';
import {setArchiveVisible} from '../store/archive-layout';
import {ArchiveBrowse} from '../views/browse/ArchiveBrowse';

const ARCHIVE_APP_NAME = 'ArchiveApp';

export const ArchiveApp = (): ReactElement => {
    const rootRef = useRef<HTMLDivElement>(null);
    // Stays undefined until the license check answers.
    const [isLicensed, setIsLicensed] = useState<boolean>();
    const [wasVisible, setWasVisible] = useState(false);

    // ! The host hides an inactive archive from outside and sends no event, so visibility is observed.
    useEffect(() => {
        const root = rootRef.current;
        if (root == null) {
            return undefined;
        }

        const observer = new IntersectionObserver((entries) => {
            const isVisible = entries[entries.length - 1].isIntersecting;
            setArchiveVisible(isVisible);
            if (isVisible) {
                setWasVisible(true);
            }
        });
        observer.observe(root);

        return () => {
            observer.disconnect();
            setArchiveVisible(false);
        };
    }, []);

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

    return (
        <div ref={rootRef} data-component={ARCHIVE_APP_NAME} className="absolute inset-0">
            {isLicensed === false && <NoLicenseBanner variant="full" />}
            {isLicensed && wasVisible && <ArchiveBrowse />}
        </div>
    );
};

ArchiveApp.displayName = ARCHIVE_APP_NAME;
