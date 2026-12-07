import {ContentSummary} from '@enonic/lib-contentstudio/app/content/ContentSummary';
import type {ContentSummaryJson} from '@enonic/lib-contentstudio/app/content/ContentSummaryJson';
import type {ArchivedContent} from './v6/features/shared/content/archivedContent';

// The panels inherited from Content Studio take its content classes; everything else in the archive reads ArchivedContent.
const summaries = new WeakMap<ArchivedContent, ContentSummary>();

export function toLegacySummary(content: ArchivedContent): ContentSummary {
    let summary = summaries.get(content);
    if (!summary) {
        summary = ContentSummary.fromJson(content.source as unknown as ContentSummaryJson);
        summaries.set(content, summary);
    }
    return summary;
}
