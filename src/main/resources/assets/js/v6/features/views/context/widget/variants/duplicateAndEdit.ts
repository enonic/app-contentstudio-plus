import {RequestError} from '@enonic/ui-utils';
import {handleError} from '../../../../../../shared/errors';
import {i18n} from '../../../../../../shared/i18n';
import {notifyWarning} from '../../../../../../shared/notifications';
import {getActiveProjectName} from '../../../../../../shared/project';
import {type DuplicateParams, duplicateAsVariant} from '../../../../api/variants';
import {openContentEditor} from '../../../../shared/content/openContentEditor';

const CONFLICT = 409;

export const duplicateAndEdit = (params: DuplicateParams): void => {
    const projectName = getActiveProjectName();

    duplicateAsVariant(params)
        .then((id) => openContentEditor(projectName, id, {displayAsNew: true}))
        .catch((error: unknown) => {
            if (error instanceof RequestError && error.status === CONFLICT) {
                console.error(error);
                notifyWarning(i18n('notify.variant.name.occupied', params.name));
                return;
            }
            handleError(error);
        });
};
