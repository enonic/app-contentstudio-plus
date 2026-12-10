import type {ReactElement} from 'react';
import type {ContentVersion} from '../../../../../shared/content/contentVersion';
import {formatTime} from '../../../../../shared/lib/formatDateTime';
import {getVersionOperationTime} from '../../../../../store/versions';
import {getModifierLabel, getOperationLabel} from '../labels';
import {VersionItemPublishStatus} from '../VersionItemPublishStatus';

type SelectedVersionCardProps = {
    label: string;
    version: ContentVersion;
};

export const SelectedVersionCard = ({label, version}: SelectedVersionCardProps): ReactElement => {
    const modifierLabel = getModifierLabel(version);

    return (
        <div className="flex flex-col gap-5">
            <span className="text-base font-semibold">{label}</span>
            <div className="flex items-center gap-2 px-4.5 py-3 rounded-lg border border-bdr-subtle bg-surface">
                <div className="flex flex-col justify-center grow">
                    <div className="flex gap-1">
                        <span className="shrink-0 text-base text-subtle">
                            {formatTime(getVersionOperationTime(version))}
                        </span>
                        <span className="text-bdr-soft text-base">|</span>
                        <span className="text-base text-subtle">{getOperationLabel(version)}</span>
                    </div>
                    {modifierLabel && <div className="text-xs">{modifierLabel}</div>}
                </div>

                <VersionItemPublishStatus version={version} />
            </div>
        </div>
    );
};

SelectedVersionCard.displayName = 'SelectedVersionCard';
