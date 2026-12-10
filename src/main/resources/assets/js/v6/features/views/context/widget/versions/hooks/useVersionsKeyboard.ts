import {useStore} from '@nanostores/preact';
import {type KeyboardEvent, useCallback} from 'react';
import {$comparableVersionsCount, $versions, isVersionComparable, toggleVersionSelection} from '../../../../../store/versions';

type UseVersionsKeyboardOptions = {
    activeListItemId: string | null;
    expandedVersionId: string | null;
    onExpand: (versionId: string) => void;
    onCollapse: () => void;
};

/** Keys of the versions list: Space toggles the selection, ArrowRight expands, ArrowLeft collapses. */
export const useVersionsKeyboard = ({
    activeListItemId,
    expandedVersionId,
    onExpand,
    onCollapse,
}: UseVersionsKeyboardOptions): {handleKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void} => {
    const versions = useStore($versions);
    const comparableVersionsCount = useStore($comparableVersionsCount);

    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLDivElement>) => {
            if (!activeListItemId) return;

            if (e.target instanceof HTMLButtonElement) return;

            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                if (expandedVersionId) {
                    onCollapse();
                }
                // The event goes on to the Listbox, which moves the active item.
                return;
            }

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                e.stopPropagation();
                if (expandedVersionId !== activeListItemId) {
                    onExpand(activeListItemId);
                }
                return;
            }

            if (e.key === 'ArrowLeft') {
                if (expandedVersionId === activeListItemId) {
                    e.preventDefault();
                    e.stopPropagation();
                    onCollapse();
                }
                return;
            }

            if (e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                const version = versions.find((item) => item.id === activeListItemId);
                if (version && isVersionComparable(version) && comparableVersionsCount > 1) {
                    toggleVersionSelection(activeListItemId);
                }
            }
        },
        [activeListItemId, expandedVersionId, onExpand, onCollapse, versions, comparableVersionsCount],
    );

    return {handleKeyDown};
};
