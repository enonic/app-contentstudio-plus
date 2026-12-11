import {beforeEach, describe, expect, it, vi} from 'vitest';
import type {ContentVersion, VersionAction} from '../../shared/content/contentVersion';
import {getOperationLabel, getVersionBranch} from '../../shared/content/versionLabels';
import {
    ContentOperation,
    getVersionConfig,
    isStandardModeVersion,
    isVersionComparable,
    resolveVersionOperationType,
    SYNTHETIC_VERSION_ID,
    VersionField,
    VersionOperationType,
} from './versionOperations';
import {
    $activePublishStatus,
    $activePublishVersionId,
    $onlineVersionId,
    $pastPublishBadges,
    $publishBadgeByVersionId,
    VersionPublishStatus,
} from './versionPublishState';
import {
    $allVersionsLoaded,
    $versions,
    $versionsByDate,
    $versionsDisplayMode,
    $versionsForDisplay,
    setContentCreatedTime,
} from './versions.store';

vi.mock('../../../../shared/i18n', () => ({
    i18n: (key: string) => key,
}));

type ActionOptions = {
    editorial?: string;
    origin?: string;
};

const DEFAULT_TIMESTAMP = new Date('2024-01-15T10:00:00Z');

function createAction(operation: string, fields: string[] = [], options: ActionOptions = {}): VersionAction {
    return {operation, fields, opTime: undefined, editorial: options.editorial, origin: options.origin};
}

function createVersion(id: string, actions: VersionAction[], timestamp?: Date): ContentVersion {
    return {id, actions, timestamp: timestamp ?? DEFAULT_TIMESTAMP};
}

function createSyntheticVersion(): ContentVersion {
    return createVersion(SYNTHETIC_VERSION_ID, [], new Date());
}

function createPublishedVersion(
    id: string,
    publishedFrom: Date,
    publishedTo?: Date,
    publishOptions: ActionOptions = {},
): ContentVersion {
    return {
        id,
        actions: [createAction(ContentOperation.PUBLISH, [], publishOptions)],
        timestamp: DEFAULT_TIMESTAMP,
        publishInfo: {from: publishedFrom, to: publishedTo, first: publishedFrom, time: DEFAULT_TIMESTAMP},
    };
}

beforeEach(() => {
    $versions.set([]);
    $allVersionsLoaded.set(false);
    $versionsDisplayMode.set('standard');
    $onlineVersionId.set(undefined);
    setContentCreatedTime(undefined);
});

describe('resolveVersionOperationType', () => {
    it('maps standard operations 1:1', () => {
        const cases: [string, VersionOperationType][] = [
            [ContentOperation.CREATE, VersionOperationType.CREATE],
            [ContentOperation.DUPLICATE, VersionOperationType.DUPLICATE],
            [ContentOperation.UPDATE, VersionOperationType.UPDATE],
            [ContentOperation.PUBLISH, VersionOperationType.PUBLISH],
            [ContentOperation.UNPUBLISH, VersionOperationType.UNPUBLISH],
            [ContentOperation.PERMISSIONS, VersionOperationType.PERMISSIONS],
            [ContentOperation.MOVE, VersionOperationType.MOVE],
            [ContentOperation.SORT, VersionOperationType.SORT],
            [ContentOperation.PATCH, VersionOperationType.PATCH],
            [ContentOperation.ARCHIVE, VersionOperationType.ARCHIVE],
            [ContentOperation.RESTORE, VersionOperationType.RESTORE],
            [ContentOperation.METADATA, VersionOperationType.METADATA],
            [ContentOperation.WORKFLOW, VersionOperationType.WORKFLOW],
            [ContentOperation.SYNC, VersionOperationType.SYNC],
        ];

        for (const [operation, expected] of cases) {
            const version = createVersion('v1', [createAction(operation)]);
            expect(resolveVersionOperationType(version)).toBe(expected);
        }
    });

    it('uses the operation names that XP sends', () => {
        expect(ContentOperation).toEqual({
            CREATE: 'content.create',
            DUPLICATE: 'content.duplicate',
            UPDATE: 'content.update',
            PERMISSIONS: 'content.permissions',
            MOVE: 'content.move',
            SORT: 'content.sort',
            PATCH: 'content.patch',
            ARCHIVE: 'content.archive',
            RESTORE: 'content.restore',
            PUBLISH: 'content.publish',
            UNPUBLISH: 'content.unpublish',
            METADATA: 'content.updateMetadata',
            WORKFLOW: 'content.updateWorkflow',
            SYNC: 'content.sync',
            IMPORT: 'content.import',
        });
    });

    it('resolves MOVE with name-only field as RENAME', () => {
        const version = createVersion('v1', [createAction(ContentOperation.MOVE, [VersionField.NAME])]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.RENAME);
    });

    it('resolves MOVE with multiple fields as MOVE', () => {
        const version = createVersion('v1', [
            createAction(ContentOperation.MOVE, [VersionField.NAME, VersionField.PARENT_PATH]),
        ]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.MOVE);
    });

    it('resolves MOVE with parentPath-only as MOVE', () => {
        const version = createVersion('v1', [createAction(ContentOperation.MOVE, [VersionField.PARENT_PATH])]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.MOVE);
    });

    it('resolves MOVE with no fields as MOVE', () => {
        const version = createVersion('v1', [createAction(ContentOperation.MOVE)]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.MOVE);
    });

    it('resolves UPDATE and METADATA with the inherit field as LOCALIZE', () => {
        for (const operation of [ContentOperation.UPDATE, ContentOperation.METADATA]) {
            const version = createVersion('v1', [createAction(operation, [VersionField.DATA, VersionField.INHERIT])]);
            expect(resolveVersionOperationType(version)).toBe(VersionOperationType.LOCALIZE);
        }
    });

    it('resolves UPDATE without the inherit field as UPDATE', () => {
        const version = createVersion('v1', [createAction(ContentOperation.UPDATE, [VersionField.DATA])]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.UPDATE);
    });

    it('resolves no-actions version as UNKNOWN', () => {
        const version = createVersion('v1', []);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.UNKNOWN);
    });

    it('resolves no-actions version as UNKNOWN when first version and all loaded', () => {
        const version = createVersion('v1', []);
        $versions.set([version]);
        $allVersionsLoaded.set(true);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.UNKNOWN);
    });

    it('resolves version with IMPORT action as IMPORT', () => {
        const version = createVersion('v1', [createAction(ContentOperation.IMPORT)]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.IMPORT);
    });

    it('resolves synthetic version as SYNTHETIC_CREATE', () => {
        expect(resolveVersionOperationType(createSyntheticVersion())).toBe(VersionOperationType.SYNTHETIC_CREATE);
    });

    it('returns undefined for unknown operations', () => {
        const version = createVersion('v1', [createAction('unknown.operation')]);
        expect(resolveVersionOperationType(version)).toBeUndefined();
    });

    it('resolves PATCH with editorial field as EDITORIAL_PATCH', () => {
        const editorialFields = [
            VersionField.DISPLAY_NAME,
            VersionField.DATA,
            VersionField.X,
            VersionField.PAGE,
            VersionField.NAME,
            VersionField.PARENT_PATH,
        ];
        for (const field of editorialFields) {
            const version = createVersion('v1', [createAction(ContentOperation.PATCH, [field])]);
            expect(resolveVersionOperationType(version)).toBe(VersionOperationType.EDITORIAL_PATCH);
        }
    });

    it('resolves PATCH with at least one editorial field among others as EDITORIAL_PATCH', () => {
        const version = createVersion('v1', [
            createAction(ContentOperation.PATCH, [VersionField.OWNER, VersionField.DATA]),
        ]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.EDITORIAL_PATCH);
    });

    it('resolves PATCH with only non-editorial fields as PATCH', () => {
        const version = createVersion('v1', [
            createAction(ContentOperation.PATCH, [VersionField.OWNER, VersionField.LANGUAGE]),
        ]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.PATCH);
    });

    it('resolves PATCH with no fields as PATCH', () => {
        const version = createVersion('v1', [createAction(ContentOperation.PATCH)]);
        expect(resolveVersionOperationType(version)).toBe(VersionOperationType.PATCH);
    });
});

describe('isVersionComparable', () => {
    it('returns true for comparable operations', () => {
        const comparableOps = [
            ContentOperation.CREATE,
            ContentOperation.DUPLICATE,
            ContentOperation.UPDATE,
            ContentOperation.MOVE,
            ContentOperation.SORT,
            ContentOperation.SYNC,
        ];
        for (const op of comparableOps) {
            const version = createVersion('v1', [createAction(op)]);
            expect(isVersionComparable(version)).toBe(true);
        }
    });

    it('returns true for RENAME', () => {
        const version = createVersion('v1', [createAction(ContentOperation.MOVE, [VersionField.NAME])]);
        expect(isVersionComparable(version)).toBe(true);
    });

    it('returns false for non-comparable operations', () => {
        const nonComparableOps = [
            ContentOperation.PUBLISH,
            ContentOperation.UNPUBLISH,
            ContentOperation.PERMISSIONS,
            ContentOperation.PATCH,
            ContentOperation.ARCHIVE,
            ContentOperation.METADATA,
            ContentOperation.WORKFLOW,
        ];
        for (const op of nonComparableOps) {
            const version = createVersion('v1', [createAction(op)]);
            expect(isVersionComparable(version)).toBe(false);
        }
    });

    it('returns false for SYNTHETIC_CREATE', () => {
        expect(isVersionComparable(createSyntheticVersion())).toBe(false);
    });
});

describe('isStandardModeVersion', () => {
    it('returns true for standard mode operations', () => {
        const standardOps = [
            ContentOperation.CREATE,
            ContentOperation.DUPLICATE,
            ContentOperation.UPDATE,
            ContentOperation.MOVE,
            ContentOperation.SORT,
            ContentOperation.SYNC,
        ];
        for (const op of standardOps) {
            const version = createVersion('v1', [createAction(op)]);
            expect(isStandardModeVersion(version)).toBe(true);
        }
    });

    it('returns false for non-standard mode operations', () => {
        const nonStandardOps = [
            ContentOperation.PUBLISH,
            ContentOperation.UNPUBLISH,
            ContentOperation.PERMISSIONS,
            ContentOperation.PATCH,
            ContentOperation.ARCHIVE,
            ContentOperation.METADATA,
            ContentOperation.WORKFLOW,
        ];
        for (const op of nonStandardOps) {
            const version = createVersion('v1', [createAction(op)]);
            expect(isStandardModeVersion(version)).toBe(false);
        }
    });

    it('returns true for SYNTHETIC_CREATE', () => {
        expect(isStandardModeVersion(createSyntheticVersion())).toBe(true);
    });

    it('returns true for EDITORIAL_PATCH', () => {
        const version = createVersion('v1', [createAction(ContentOperation.PATCH, [VersionField.DATA])]);
        expect(isStandardModeVersion(version)).toBe(true);
    });

    it('returns true for PUBLISH without editorial counterpart (standalone publish badge target)', () => {
        const version = createPublishedVersion('v1', new Date('2024-01-15T09:00:00Z'));
        expect(isStandardModeVersion(version)).toBe(true);
    });

    it('returns false for PUBLISH with editorial counterpart', () => {
        const version = createPublishedVersion('v1', new Date('2024-01-15T09:00:00Z'), undefined, {
            editorial: 'editorial-1',
        });
        expect(isStandardModeVersion(version)).toBe(false);
    });

    it('returns false for PUBLISH without publishInfo', () => {
        const version = createVersion('v1', [createAction(ContentOperation.PUBLISH)]);
        expect(isStandardModeVersion(version)).toBe(false);
    });
});

describe('$versionsByDate', () => {
    it('filters to standard mode versions in standard mode', () => {
        const create = createVersion('v1', [createAction(ContentOperation.CREATE)], new Date('2024-01-15'));
        const publish = createVersion('v2', [createAction(ContentOperation.PUBLISH)], new Date('2024-01-15'));
        const patch = createVersion('v3', [createAction(ContentOperation.PATCH)], new Date('2024-01-15'));

        $versions.set([patch, publish, create]);
        $versionsDisplayMode.set('standard');

        const allVersions = Object.values($versionsByDate.get()).flat();
        expect(allVersions).toEqual([create]);
    });

    it('keeps a publish without editorial counterpart visible in standard mode', () => {
        const create = createVersion('v1', [createAction(ContentOperation.CREATE)], new Date('2024-01-15'));
        const orphanPublish = createPublishedVersion('v2', new Date('2024-01-15T09:00:00Z'));
        $versions.set([orphanPublish, create]);
        $versionsDisplayMode.set('standard');

        const allVersions = Object.values($versionsByDate.get()).flat();
        expect(allVersions).toEqual([orphanPublish, create]);
    });

    it('hides a publish that has an editorial counterpart in standard mode', () => {
        const create = createVersion('v1', [createAction(ContentOperation.CREATE)], new Date('2024-01-15'));
        const editorial = createVersion(
            'editorial-1',
            [createAction(ContentOperation.PATCH, [VersionField.DATA])],
            new Date('2024-01-15'),
        );
        const publish = createPublishedVersion('v3', new Date('2024-01-15T09:00:00Z'), undefined, {
            editorial: 'editorial-1',
        });
        $versions.set([publish, editorial, create]);
        $versionsDisplayMode.set('standard');

        const allVersions = Object.values($versionsByDate.get()).flat();
        expect(allVersions).toEqual([editorial, create]);
    });

    it('includes SORT with manualOrderValue in full mode', () => {
        const sort = createVersion(
            'v1',
            [createAction(ContentOperation.SORT, [VersionField.MANUAL_ORDER])],
            new Date('2024-01-15'),
        );
        const update = createVersion('v2', [createAction(ContentOperation.UPDATE)], new Date('2024-01-15'));

        $versions.set([update, sort]);
        $versionsDisplayMode.set('full');

        const allVersions = Object.values($versionsByDate.get()).flat();
        expect(allVersions).toEqual([update, sort]);
    });

    it('includes SORT without manualOrderValue in full mode', () => {
        const sort = createVersion('v1', [createAction(ContentOperation.SORT, [])], new Date('2024-01-15'));

        $versions.set([sort]);
        $versionsDisplayMode.set('full');

        const allVersions = Object.values($versionsByDate.get()).flat();
        expect(allVersions).toEqual([sort]);
    });

    it('groups versions by the time of the first action', () => {
        const older = createVersion('v1', [createAction(ContentOperation.CREATE)], new Date(2024, 0, 14, 12));
        const newer: ContentVersion = {
            id: 'v2',
            timestamp: new Date(2024, 0, 14, 12),
            actions: [{operation: ContentOperation.UPDATE, fields: [], opTime: new Date(2024, 0, 15, 12)}],
        };

        $versions.set([newer, older]);

        expect($versionsByDate.get()).toEqual({'2024-01-15': [newer], '2024-01-14': [older]});
    });
});

describe('getOperationLabel', () => {
    it('returns matrix labelKey for each operation', () => {
        const cases: [string, string][] = [
            [ContentOperation.CREATE, 'operation.content.create'],
            [ContentOperation.UPDATE, 'operation.content.update'],
            [ContentOperation.PUBLISH, 'operation.content.publish'],
            [ContentOperation.UNPUBLISH, 'operation.content.unpublish'],
            [ContentOperation.MOVE, 'operation.content.move'],
        ];

        for (const [operation, expectedKey] of cases) {
            const version = createVersion('v1', [createAction(operation)]);
            expect(getOperationLabel(version)).toBe(expectedKey);
        }
    });

    it('returns rename label for MOVE with name-only field', () => {
        const version = createVersion('v1', [createAction(ContentOperation.MOVE, [VersionField.NAME])]);
        expect(getOperationLabel(version)).toBe('operation.content.name');
    });

    it('returns unknown label for unrecognized operations', () => {
        const version = createVersion('v1', [createAction('unknown.operation')]);
        expect(getOperationLabel(version)).toBe('operation.content.unknown');
    });

    it('returns scheduled label for a publish that starts in the future', () => {
        const version = createPublishedVersion('v1', new Date(Date.now() + 24 * 60 * 60 * 1000));
        expect(getOperationLabel(version)).toBe('operation.content.scheduled');
    });

    it('returns generic patch label regardless of origin', () => {
        const draft = createVersion('v1', [createAction(ContentOperation.PATCH, [], {origin: 'draft'})]);
        const master = createVersion('v2', [createAction(ContentOperation.PATCH, [], {origin: 'master'})]);
        const none = createVersion('v3', [createAction(ContentOperation.PATCH)]);

        expect(getOperationLabel(draft)).toBe('operation.content.patch');
        expect(getOperationLabel(master)).toBe('operation.content.patch');
        expect(getOperationLabel(none)).toBe('operation.content.patch');
    });

    it('returns create label for SYNTHETIC_CREATE', () => {
        expect(getOperationLabel(createSyntheticVersion())).toBe('operation.content.create');
    });
});

describe('getVersionBranch', () => {
    const branchAwareCases: [string, string, string[]?][] = [
        ['PATCH', ContentOperation.PATCH],
        ['EDITORIAL_PATCH', ContentOperation.PATCH, [VersionField.DATA]],
        ['METADATA', ContentOperation.METADATA],
        ['PERMISSIONS', ContentOperation.PERMISSIONS],
    ];

    for (const [name, operation, fields] of branchAwareCases) {
        it(`resolves draft origin for ${name}`, () => {
            const version = createVersion('v1', [createAction(operation, fields ?? [], {origin: 'draft'})]);
            expect(getVersionBranch(version)).toBe('draft');
        });

        it(`resolves master origin for ${name}`, () => {
            const version = createVersion('v1', [createAction(operation, fields ?? [], {origin: 'master'})]);
            expect(getVersionBranch(version)).toBe('master');
        });

        it(`returns undefined for ${name} with no origin`, () => {
            const version = createVersion('v1', [createAction(operation, fields ?? [])]);
            expect(getVersionBranch(version)).toBeUndefined();
        });
    }

    it('returns undefined for operations that do not target a branch', () => {
        const version = createVersion('v1', [createAction(ContentOperation.UPDATE, [], {origin: 'draft'})]);
        expect(getVersionBranch(version)).toBeUndefined();
    });
});

describe('publish badge', () => {
    it('returns undefined when no onlineVersionId', () => {
        const update = createVersion('v-update', [createAction(ContentOperation.UPDATE)]);
        const publish = createPublishedVersion('v-pub', new Date('2020-01-01'), undefined, {
            editorial: 'v-update',
        });

        $versions.set([publish, update]);
        $onlineVersionId.set(undefined);

        expect($activePublishVersionId.get()).toBeUndefined();
        expect($activePublishStatus.get()).toBeUndefined();
    });

    it('marks the editorial version when editorial is present', () => {
        const update = createVersion('v-update', [createAction(ContentOperation.UPDATE)], new Date('2024-01-14'));
        const publish = createPublishedVersion('v-pub', new Date('2020-01-01'), undefined, {
            editorial: 'v-update',
        });

        $versions.set([publish, update]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBe('v-update');
        expect($activePublishStatus.get()).toBe(VersionPublishStatus.PUBLISHED);
    });

    it('marks the publish version itself when editorial is missing', () => {
        const update = createVersion('v-update', [createAction(ContentOperation.UPDATE)], new Date('2024-01-14'));
        const publish = createPublishedVersion('v-pub', new Date('2020-01-01'));

        $versions.set([publish, update]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBe('v-pub');
        expect($activePublishStatus.get()).toBe(VersionPublishStatus.PUBLISHED);
    });

    it('marks the editorial version for a master editorial patch with editorial', () => {
        const update = createVersion('v-update', [createAction(ContentOperation.UPDATE)], new Date('2024-01-14'));
        const patch = createVersion(
            'v-patch',
            [createAction(ContentOperation.PATCH, [VersionField.DATA], {origin: 'master', editorial: 'v-update'})],
            new Date('2024-01-15'),
        );

        $versions.set([patch, update]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBe('v-update');
        expect($activePublishStatus.get()).toBe(VersionPublishStatus.PUBLISHED);
    });

    it('marks the patch version itself when editorial is missing on master editorial patch', () => {
        const patch = createVersion(
            'v-patch',
            [createAction(ContentOperation.PATCH, [VersionField.DATA], {origin: 'master'})],
            new Date('2024-01-15'),
        );

        $versions.set([patch]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBe('v-patch');
        expect($activePublishStatus.get()).toBe(VersionPublishStatus.PUBLISHED);
    });

    it('does not treat draft editorial patch as an online event', () => {
        const patch = createVersion(
            'v-patch',
            [createAction(ContentOperation.PATCH, [VersionField.DATA], {origin: 'draft', editorial: 'v-other'})],
            new Date('2024-01-15'),
        );

        $versions.set([patch]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBeUndefined();
        expect($activePublishStatus.get()).toBeUndefined();
    });

    it('does not treat plain master patch (no editorial fields) as an online event', () => {
        const patch = createVersion(
            'v-patch',
            [createAction(ContentOperation.PATCH, [], {origin: 'master'})],
            new Date('2024-01-15'),
        );

        $versions.set([patch]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBeUndefined();
        expect($activePublishStatus.get()).toBeUndefined();
    });

    it('master editorial patch supersedes a prior publish, which becomes a past badge', () => {
        const publish = createPublishedVersion('v-pub', new Date('2024-01-10'));
        const patch = createVersion(
            'v-patch',
            [createAction(ContentOperation.PATCH, [VersionField.DATA], {origin: 'master'})],
            new Date('2024-01-15'),
        );

        $versions.set([patch, publish]);
        $onlineVersionId.set('some-id');

        expect($activePublishVersionId.get()).toBe('v-patch');
        expect($activePublishStatus.get()).toBe(VersionPublishStatus.PUBLISHED);

        const past = $pastPublishBadges.get();
        expect(past.has('v-pub')).toBe(true);
        expect(past.get('v-pub')?.publishedTo).toBeUndefined();
    });

    it('unpublish between online events sets the earlier patch unpublishedAt to unpublish timestamp', () => {
        const earlyPatchTimestamp = new Date('2024-01-10');
        const unpublishTimestamp = new Date('2024-01-12');
        const laterPublishTimestamp = new Date('2024-01-15');

        const earlyPatch = createVersion(
            'v-patch',
            [createAction(ContentOperation.PATCH, [VersionField.DATA], {origin: 'master'})],
            earlyPatchTimestamp,
        );
        const unpublish = createVersion('v-unpub', [createAction(ContentOperation.UNPUBLISH)], unpublishTimestamp);
        const laterPublish = createPublishedVersion('v-pub', laterPublishTimestamp);

        $versions.set([laterPublish, unpublish, earlyPatch]);
        $onlineVersionId.set('some-id');

        const past = $pastPublishBadges.get();
        expect(past.get('v-patch')?.unpublishedAt).toEqual(unpublishTimestamp);
        expect(past.get('v-patch')?.publishedTo).toBeUndefined();
    });
});

describe('publish badge of an archived item', () => {
    it('marks the editorial version as not online and keeps the time of the unpublish', () => {
        const unpublishTimestamp = new Date('2024-01-20');
        const update = createVersion('v-update', [createAction(ContentOperation.UPDATE)], new Date('2024-01-14'));
        const publish = createPublishedVersion('v-pub', new Date('2024-01-15'), undefined, {editorial: 'v-update'});
        const unpublish = createVersion('v-unpub', [createAction(ContentOperation.UNPUBLISH)], unpublishTimestamp);
        const archive = createVersion('v-archive', [createAction(ContentOperation.ARCHIVE)], new Date('2024-01-21'));

        $versions.set([archive, unpublish, publish, update]);

        const badges = $publishBadgeByVersionId.get();
        expect([...badges.keys()]).toEqual(['v-update']);
        expect(badges.get('v-update')?.isOnline).toBe(false);
        expect(badges.get('v-update')?.status).toBe(VersionPublishStatus.PUBLISHED);
        expect(badges.get('v-update')?.unpublishedAt).toEqual(unpublishTimestamp);
    });

    it('gives no badge to a publish whose content could not be read', () => {
        const publish = createVersion('v-pub', [createAction(ContentOperation.PUBLISH)]);

        $versions.set([publish]);

        expect($publishBadgeByVersionId.get().size).toBe(0);
    });

    it('gives no badge to a scheduled publish that was unpublished before its start', () => {
        const publish = createPublishedVersion('v-pub', new Date('2024-02-01'));
        const unpublish = createVersion('v-unpub', [createAction(ContentOperation.UNPUBLISH)], new Date('2024-01-20'));

        $versions.set([unpublish, publish]);

        expect($publishBadgeByVersionId.get().size).toBe(0);
    });
});

describe('$versionsForDisplay synthetic placeholder', () => {
    it('appends synthetic version when last version is not CREATE/IMPORT/SYNC', () => {
        const update = createVersion('v1', [createAction(ContentOperation.UPDATE)]);
        $versions.set([update]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        const versions = $versionsForDisplay.get();
        expect(versions).toHaveLength(2);
        expect(versions[1].id).toBe(SYNTHETIC_VERSION_ID);
        expect(resolveVersionOperationType(versions[1])).toBe(VersionOperationType.SYNTHETIC_CREATE);
    });

    it('uses the provided createdDate as timestamp', () => {
        const update = createVersion('v1', [createAction(ContentOperation.UPDATE)]);
        $versions.set([update]);
        $allVersionsLoaded.set(true);

        const createdDate = new Date('2023-06-01T12:00:00Z');
        setContentCreatedTime(createdDate);

        expect($versionsForDisplay.get()[1].timestamp).toEqual(createdDate);
    });

    it('does not append when last version is CREATE', () => {
        const create = createVersion('v1', [createAction(ContentOperation.CREATE)]);
        $versions.set([create]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        expect($versionsForDisplay.get()).toHaveLength(1);
    });

    it('appends synthetic when last version has no actions (UNKNOWN)', () => {
        const noActions = createVersion('v1', []);
        $versions.set([noActions]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        expect($versionsForDisplay.get()).toHaveLength(2);
        expect(resolveVersionOperationType(noActions)).toBe(VersionOperationType.UNKNOWN);
    });

    it('does not append when last version is IMPORT', () => {
        const imported = createVersion('v-import', [createAction(ContentOperation.IMPORT)]);
        const update = createVersion('v-update', [createAction(ContentOperation.UPDATE)]);
        $versions.set([update, imported]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        expect($versionsForDisplay.get()).toHaveLength(2);
    });

    it('does not append when last version is SYNC', () => {
        const sync = createVersion('v1', [createAction(ContentOperation.SYNC)]);
        $versions.set([sync]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        expect($versionsForDisplay.get()).toHaveLength(1);
    });

    it('does not append when versions are empty', () => {
        $versions.set([]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        expect($versionsForDisplay.get()).toHaveLength(0);
    });

    it('does not append when $allVersionsLoaded is false', () => {
        const update = createVersion('v1', [createAction(ContentOperation.UPDATE)]);
        $versions.set([update]);
        $allVersionsLoaded.set(false);
        setContentCreatedTime(new Date('2023-06-01'));

        expect($versionsForDisplay.get()).toHaveLength(1);
    });

    it('does not append when createdTime is undefined', () => {
        const update = createVersion('v1', [createAction(ContentOperation.UPDATE)]);
        $versions.set([update]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(undefined);

        expect($versionsForDisplay.get()).toHaveLength(1);
    });

    it('appends when last version is PUBLISH', () => {
        const publish = createVersion('v1', [createAction(ContentOperation.PUBLISH)]);
        $versions.set([publish]);
        $allVersionsLoaded.set(true);
        setContentCreatedTime(new Date('2023-06-01'));

        const versions = $versionsForDisplay.get();
        expect(versions).toHaveLength(2);
        expect(versions[1].id).toBe(SYNTHETIC_VERSION_ID);
    });
});

describe('VERSION_OPERATION_MATRIX', () => {
    const createVersionOfType = (type: VersionOperationType): ContentVersion => {
        switch (type) {
            case VersionOperationType.RENAME:
                return createVersion('v1', [createAction(ContentOperation.MOVE, [VersionField.NAME])]);
            case VersionOperationType.LOCALIZE:
                return createVersion('v1', [createAction(ContentOperation.UPDATE, [VersionField.INHERIT])]);
            case VersionOperationType.EDITORIAL_PATCH:
                return createVersion('v1', [createAction(ContentOperation.PATCH, [VersionField.DATA])]);
            case VersionOperationType.SYNTHETIC_CREATE:
                return createSyntheticVersion();
            case VersionOperationType.UNKNOWN:
                return createVersion('v1', []);
            default:
                return createVersion('v1', [createAction(type)]);
        }
    };

    it('covers all VersionOperationType values', () => {
        for (const type of Object.values(VersionOperationType)) {
            const version = createVersionOfType(type);

            expect(resolveVersionOperationType(version)).toBe(type);
            expect(getVersionConfig(version)).toBeDefined();
            expect(getOperationLabel(version)).toMatch(/^operation\.content\./);
        }
    });
});
