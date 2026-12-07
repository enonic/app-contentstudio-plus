import {requestJson} from '@enonic/ui-utils/request';
import {getActiveProjectName} from '../../../shared/project';
import type {ContentListJson, ContentSummaryJson} from '../../../resource/json/ContentSummaryJson';
import {toVariantContent, type VariantContent} from '../shared/content/variantContent';
import {getArchiveUrl, postArchive} from './archive';
import {withParams} from './cms';

export type DuplicateParams = {
    contentId: string;
    parent: string;
    name: string;
};

const rethrow = (error: Error): never => {
    throw error;
};

export function fetchContent(contentId: string): Promise<VariantContent> {
    const url = withParams(getArchiveUrl(), {project: getActiveProjectName(), content: contentId});

    return requestJson<ContentSummaryJson>(url).match(toVariantContent, rethrow);
}

export function fetchVariants(contentId: string): Promise<VariantContent[]> {
    const url = withParams(getArchiveUrl(), {project: getActiveProjectName(), variants: contentId});

    return requestJson<ContentListJson>(url).match((json) => json.contents.map(toVariantContent), rethrow);
}

/** Creates the variant and resolves with its id. */
export async function duplicateAsVariant({contentId, parent, name}: DuplicateParams): Promise<string> {
    const {id} = await postArchive<{id: string}>('duplicateVariant', {contentId, parent, name});

    return id;
}
