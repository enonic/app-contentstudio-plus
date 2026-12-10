import {useI18n} from '../../../../../../shared/i18n';
import {Checkbox} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import type {ReactElement} from 'react';
import {$versionsDisplayMode, setVersionsDisplayMode} from '../../../../store/versions';

const COMPONENT_NAME = 'VersionsShowAllActivitiesSection';

export const VersionsShowAllActivitiesSection = (): ReactElement => {
    const displayMode = useStore($versionsDisplayMode);
    const showAllActivitiesLabel = useI18n('widget.versions.showAllActivities');

    return (
        <div data-component={COMPONENT_NAME} className="flex items-center min-h-16 pl-2.5">
            <Checkbox
                label={showAllActivitiesLabel}
                checked={displayMode === 'full'}
                onCheckedChange={(checked) => setVersionsDisplayMode(checked === true ? 'full' : 'standard')}
            />
        </div>
    );
};

VersionsShowAllActivitiesSection.displayName = COMPONENT_NAME;
