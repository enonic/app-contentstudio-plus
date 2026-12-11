import {useI18n} from '../../../../../../shared/i18n';
import {Button} from '@enonic/ui';
import {type MouseEvent, type ReactElement, useCallback} from 'react';
import type {ContentVersion} from '../../../../shared/content/contentVersion';
import {resetVersionsSelection} from '../../../../store/versions';
import {openCompareVersionsDialog} from '../../../../store/dialogs/compareVersionsDialog.store';

const COMPONENT_NAME = 'VersionSelectionToolbar';

type VersionSelectionToolbarProps = {
    contentId: string;
    selectedVersions: ContentVersion[];
    onCancel?: () => void;
};

export const VersionSelectionToolbar = ({
    contentId,
    selectedVersions,
    onCancel,
}: VersionSelectionToolbarProps): ReactElement => {
    const showChangesButtonLabel = useI18n('text.versions.showChanges');
    const cancelButtonLabel = useI18n('action.cancel');

    const handleShowChanges = useCallback(
        (event: MouseEvent<HTMLButtonElement>) => {
            if (selectedVersions.length !== 2) {
                return;
            }

            openCompareVersionsDialog(contentId, [selectedVersions[0], selectedVersions[1]], event.detail === 0);
        },
        [contentId, selectedVersions],
    );

    const handleCancel = useCallback(() => {
        resetVersionsSelection();
        onCancel?.();
    }, [onCancel]);

    return (
        <div
            className="flex justify-center items-center gap-2.5 sticky -top-5 bg-surface-neutral min-h-16 z-1"
            data-component={COMPONENT_NAME}
        >
            <Button
                label={showChangesButtonLabel}
                variant="filled"
                onClick={handleShowChanges}
                disabled={selectedVersions.length !== 2}
            />
            <Button label={cancelButtonLabel} variant="outline" onClick={handleCancel} />
        </div>
    );
};

VersionSelectionToolbar.displayName = COMPONENT_NAME;
