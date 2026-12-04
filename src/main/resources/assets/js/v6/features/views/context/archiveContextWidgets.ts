import {History, List, Newspaper} from 'lucide-react';
import {$config} from '../../../../shared/config';
import {i18n} from '../../../../shared/i18n';
import {setContextWidgets} from '../../store/context/archive-context-widgets.store';
import {ArchiveDetailsWidget} from './widget/details/ArchiveDetailsWidget';
import {ArchivePublishReportWidget} from './widget/publish-report/ArchivePublishReportWidget';
import {ArchiveVersionsWidget} from './widget/versions/ArchiveVersionsWidget';

const DETAILS_WIDGET_NAME = 'details';
const PUBLISH_REPORT_WIDGET_NAME = 'publish-report';
export const VERSIONS_WIDGET_NAME = 'versions';

export function registerArchiveContextWidgets(): void {
    const applicationKey = $config.get().appId;

    setContextWidgets([
        {
            key: `${applicationKey}:${DETAILS_WIDGET_NAME}`,
            name: DETAILS_WIDGET_NAME,
            title: i18n('field.contextPanel.details'),
            description: i18n('field.contextPanel.details.description'),
            icon: List,
            component: ArchiveDetailsWidget,
        },
        {
            key: `${applicationKey}:${PUBLISH_REPORT_WIDGET_NAME}`,
            name: PUBLISH_REPORT_WIDGET_NAME,
            title: i18n('widget.publishReport.displayName'),
            description: i18n('widget.publishReport.description'),
            icon: Newspaper,
            component: ArchivePublishReportWidget,
        },
        {
            key: `${applicationKey}:${VERSIONS_WIDGET_NAME}`,
            name: VERSIONS_WIDGET_NAME,
            title: i18n('field.contextPanel.versionHistory'),
            description: i18n('field.contextPanel.versionHistory.description'),
            icon: History,
            component: ArchiveVersionsWidget,
        },
    ]);
}
