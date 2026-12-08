import {useI18n} from '../../../../../shared/i18n';
import {Checkbox, type CheckboxChecked, IconButton} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {RefreshCcw} from 'lucide-react';
import {type ReactElement, useMemo} from 'react';
import {loadArchiveItems} from '../../../store/archive-list';
import {
    $isAllSelected,
    $isNoneSelected,
    $selectionCount,
    clearSelection,
    selectAll,
    setActive,
} from '../../../store/archive-selection';

const handleReload = (): void => {
    clearSelection();
    setActive(null);
    void loadArchiveItems();
};

export const ArchiveTreeListToolbar = (): ReactElement => {
    const isAllSelected = useStore($isAllSelected);
    const totalSelected = useStore($selectionCount);
    const isNoneSelected = useStore($isNoneSelected);
    const selectAllPhrase = useI18n('field.selection.selectAll');
    const refreshLabel = useI18n('action.refresh');
    const deselectAllPhrase = useI18n('field.selection.clear', totalSelected);
    const selectAllLabel = isNoneSelected ? selectAllPhrase : deselectAllPhrase;

    const checkedStatus = useMemo<CheckboxChecked>(() => {
        if (isAllSelected) return true;
        if (isNoneSelected) return false;
        return 'indeterminate';
    }, [isAllSelected, isNoneSelected]);

    const handleCheckedChange = (): void => {
        if (isNoneSelected) {
            selectAll();
        } else {
            clearSelection();
        }
    };

    return (
        <div className="bg-surface-neutral flex items-center justify-between px-3.5 sm:px-5 py-2.5 gap-2">
            <div className="ml-2.5 flex items-center gap-2.5">
                <Checkbox
                    aria-label={selectAllLabel}
                    label={selectAllLabel}
                    defaultChecked={false}
                    checked={checkedStatus}
                    onCheckedChange={handleCheckedChange}
                />
            </div>

            <IconButton
                icon={RefreshCcw}
                aria-label={refreshLabel}
                onClick={handleReload}
                className="max-sm:size-7.5"
            />
        </div>
    );
};

ArchiveTreeListToolbar.displayName = 'ArchiveTreeListToolbar';
