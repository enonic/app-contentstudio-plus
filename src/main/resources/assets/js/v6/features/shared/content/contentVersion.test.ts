import {describe, expect, it} from 'vitest';
import type {ContentVersionJson} from '../../../../resource/json/ContentVersionJson';
import {toContentVersion, toHistoryVersion} from './contentVersion';

const HISTORY_JSON: ContentVersionJson = {
    id: 'v3',
    timestamp: '2026-01-03T10:00:00Z',
    comment: 'Ready',
    publishInfo: {from: '2026-01-03T10:00:00.200Z', first: '2026-01-01T10:00:00Z', to: null, time: null},
    actions: [
        {
            operation: 'content.publish',
            fields: ['data', 'name'],
            origin: 'draft',
            editorial: 'v2',
            userDisplayName: 'Known User',
            opTime: '2026-01-03T10:00:01Z',
        },
    ],
};

describe('toHistoryVersion', () => {
    it('reads the fields, the origin, the editorial version and the user name of an action', () => {
        expect(toHistoryVersion(HISTORY_JSON)).toEqual({
            id: 'v3',
            timestamp: new Date('2026-01-03T10:00:00Z'),
            comment: 'Ready',
            publishInfo: {
                from: new Date('2026-01-03T10:00:00.200Z'),
                first: new Date('2026-01-01T10:00:00Z'),
                to: undefined,
                time: undefined,
            },
            actions: [
                {
                    operation: 'content.publish',
                    fields: ['data', 'name'],
                    origin: 'draft',
                    editorial: 'v2',
                    userDisplayName: 'Known User',
                    opTime: new Date('2026-01-03T10:00:01Z'),
                },
            ],
        });
    });

    it('reads an action of an older XP, which has no fields, origin or editorial version', () => {
        const version = toHistoryVersion({
            id: 'v1',
            timestamp: '2026-01-01T10:00:00Z',
            publishInfo: null,
            actions: [{operation: 'content.move', opTime: '2026-01-01T10:00:01Z', editorial: null}],
        });

        expect(version.publishInfo).toBeUndefined();
        expect(version.actions).toEqual([
            {
                operation: 'content.move',
                fields: [],
                origin: undefined,
                editorial: undefined,
                userDisplayName: undefined,
                opTime: new Date('2026-01-01T10:00:01Z'),
            },
        ]);
    });

    it('reads a version without actions', () => {
        expect(toHistoryVersion({id: 'v1', timestamp: '2026-01-01T10:00:00Z', actions: null}).actions).toEqual([]);
    });
});

describe('toContentVersion', () => {
    it('sets a publish start within half a second of the version to the version time', () => {
        expect(toContentVersion(HISTORY_JSON).publishInfo?.from).toEqual(new Date('2026-01-03T10:00:00Z'));
    });

    it('keeps a publish start that is later than half a second after the version', () => {
        const json = {...HISTORY_JSON, publishInfo: {from: '2026-01-03T10:00:02Z'}};

        expect(toContentVersion(json).publishInfo?.from).toEqual(new Date('2026-01-03T10:00:02Z'));
    });
});
