import {i18n} from '../../../../../../shared/i18n';
import type {ContentVersion} from '../../../../shared/content/contentVersion';
import {
    getVersionConfig,
    getVersionPublishStatus,
    resolveVersionOperationType,
    VersionOperationType,
    VersionPublishStatus,
} from '../../../../store/versions';

export type VersionBranch = 'draft' | 'master';

// Operations applied to a published content land on both branches, producing
// two version entries per event; a branch marker distinguishes them.
const BRANCH_AWARE_OPERATIONS = new Set<VersionOperationType>([
    VersionOperationType.PATCH,
    VersionOperationType.EDITORIAL_PATCH,
    VersionOperationType.METADATA,
    VersionOperationType.PERMISSIONS,
]);

export const getOperationLabel = (version: ContentVersion): string => {
    const config = getVersionConfig(version);
    if (!config) {
        return i18n('operation.content.unknown');
    }

    const type = resolveVersionOperationType(version);

    if (type === VersionOperationType.PUBLISH && getVersionPublishStatus(version) === VersionPublishStatus.SCHEDULED) {
        return i18n('operation.content.scheduled');
    }

    return i18n(config.labelKey);
};

/** Branch a version's action targeted, when the operation can apply to either. */
export const getVersionBranch = (version: ContentVersion): VersionBranch | undefined => {
    const type = resolveVersionOperationType(version);
    if (type == null || !BRANCH_AWARE_OPERATIONS.has(type)) {
        return undefined;
    }

    const origin = version.actions[0]?.origin;
    return origin === 'draft' || origin === 'master' ? origin : undefined;
};

export const getModifierLabel = (version: ContentVersion): string | undefined => {
    const modifierName = version.actions[0]?.userDisplayName;
    return modifierName ? i18n('field.version.by', modifierName) : undefined;
};
