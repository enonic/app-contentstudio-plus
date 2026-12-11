import {i18n, useI18n} from '../../../../../../shared/i18n';
import {Checkbox, useListbox} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {type MouseEvent, type ReactElement, useCallback, useMemo} from 'react';
import type {ContentVersion} from '../../../../shared/content/contentVersion';
import {formatDateTime, formatTime} from '../../../../shared/lib/formatDateTime';
import {
    $comparableVersionsCount,
    $publishBadgeByVersionId,
    $selectedVersions,
    getVersionOperationTime,
    isVersionComparable,
    toggleVersionSelection,
    VersionPublishStatus,
} from '../../../../store/versions';
import {getOperationLabel, getVersionBranch} from '../../../../shared/content/versionLabels';
import {VersionBranchMarker} from './VersionBranchMarker';
import {VersionItemPublishStatus} from '../../../../shared/content/VersionItemPublishStatus';

const COMPONENT_NAME = 'VersionsListItem';

const preventFocusChange = (e: MouseEvent<HTMLElement>): void => {
    e.preventDefault();
};

type VersionsListItemProps = {
    version: ContentVersion;
    isExpanded?: boolean;
    onToggleExpanded?: (versionId: string) => void;
};

const VersionItemMainInfo = ({version}: {version: ContentVersion}): ReactElement => {
    const modifierDisplayName = version.actions[0]?.userDisplayName;
    const modifierLabel = useI18n('field.version.by', modifierDisplayName ?? '');
    const branch = getVersionBranch(version);

    return (
        <div className="flex flex-col justify-center grow">
            <div className="flex gap-1">
                <span className="shrink-0 text-sm font-semibold">{formatTime(getVersionOperationTime(version))}</span>
                <span className="text-bdr-soft text-sm">|</span>
                <span className="text-sm font-semibold">{getOperationLabel(version)}</span>
                {branch && <VersionBranchMarker branch={branch} />}
            </div>
            {modifierDisplayName && <div className="text-xs">{modifierLabel}</div>}
        </div>
    );
};

/** A version in the list: a click expands or collapses it, Space toggles its selection. */
export const VersionsListItem = ({version, isExpanded = false, onToggleExpanded}: VersionsListItemProps): ReactElement => {
    const selectedVersions = useStore($selectedVersions);
    const comparableVersionsCount = useStore($comparableVersionsCount);
    const publishBadges = useStore($publishBadgeByVersionId);
    const {active, setActive} = useListbox();

    const versionId = version.id;
    const isActive = active === versionId;
    const isSelected = selectedVersions.has(versionId);
    const isComparable = isVersionComparable(version) && comparableVersionsCount > 1;

    const handleMouseDown = useCallback(() => {
        if (!isActive) {
            setActive(versionId);
        }
    }, [versionId, isActive, setActive]);

    const handleClick = useCallback(
        (e: MouseEvent<HTMLDivElement>) => {
            e.stopPropagation();
            onToggleExpanded?.(versionId);
        },
        [versionId, onToggleExpanded],
    );

    const handleCheckboxClick = useCallback(
        (e: MouseEvent<HTMLLabelElement>) => {
            e.stopPropagation();
            e.preventDefault();
            toggleVersionSelection(versionId);
        },
        [versionId],
    );

    const publishMessage = version.publishInfo ? version.comment : undefined;
    const badge = useMemo(() => publishBadges.get(versionId), [versionId, publishBadges]);

    const publishStatusMessage = useMemo(() => {
        if (!badge) return undefined;

        if (badge.status === VersionPublishStatus.SCHEDULED && badge.publishedFrom) {
            return i18n('widget.versionhistory.scheduled', formatDateTime(badge.publishedFrom));
        }

        if (badge.status === VersionPublishStatus.EXPIRED && badge.publishedTo) {
            return i18n('widget.versionhistory.expired', formatDateTime(badge.publishedTo));
        }

        // Online version with a scheduled expiry keeps the "Published until" message.
        if (badge.isOnline && badge.status === VersionPublishStatus.PUBLISHED && badge.publishedTo) {
            return i18n('widget.versionhistory.publishedUntil', formatDateTime(badge.publishedTo));
        }

        // A published version shows its publish (and, if unpublished, unpublish) date.
        if (badge.publishedFrom) {
            if (badge.unpublishedAt) {
                return i18n(
                    'widget.versionhistory.publishedFromTo',
                    formatDateTime(badge.publishedFrom),
                    formatDateTime(badge.unpublishedAt),
                );
            }
            return i18n('widget.versionhistory.publishedFrom', formatDateTime(badge.publishedFrom));
        }

        return undefined;
    }, [badge]);

    return (
        <div
            data-component={COMPONENT_NAME}
            className="group w-full p-2.5 flex flex-col gap-5 cursor-pointer rounded-sm"
            onMouseDownCapture={handleMouseDown}
            onClick={handleClick}
        >
            <div className="w-full flex items-center gap-2">
                <div className="w-7.5 h-full flex justify-center items-center">
                    {isComparable && (
                        <Checkbox
                            checked={isSelected}
                            tabIndex={-1}
                            onMouseDown={preventFocusChange}
                            onClick={handleCheckboxClick}
                        />
                    )}
                </div>

                <VersionItemMainInfo version={version} />

                <VersionItemPublishStatus version={version} />
            </div>

            {isExpanded && publishMessage && <div className="text-sm font-normal">{publishMessage}</div>}

            {isExpanded && publishStatusMessage && <div className="text-xs font-normal">{publishStatusMessage}</div>}
        </div>
    );
};

VersionsListItem.displayName = COMPONENT_NAME;
