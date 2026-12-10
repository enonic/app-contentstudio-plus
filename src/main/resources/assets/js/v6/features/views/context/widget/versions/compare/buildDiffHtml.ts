import {format} from 'jsondiffpatch/formatters/html';
import {create as createDiffPatcher} from 'jsondiffpatch/with-text-diffs';
import type {VersionContent} from '../../../../../api/publish-report';

export type DiffHtmlResult = {
    diffHtml: string;
    isEmpty: boolean;
};

export const buildDiffHtml = (older: VersionContent, newer: VersionContent): DiffHtmlResult => {
    const delta = createDiffPatcher().diff(older, newer);

    if (delta) {
        return {diffHtml: format(delta, older), isEmpty: false};
    }

    return {diffHtml: format({}, older), isEmpty: true};
};
