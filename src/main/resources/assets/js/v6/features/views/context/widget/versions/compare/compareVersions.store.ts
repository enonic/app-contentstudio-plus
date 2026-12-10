import {map} from 'nanostores';
import type {ContentVersion} from '../../../../../shared/content/contentVersion';

type CompareVersionsDialogState = {
    open: boolean;
    focusCheckbox: boolean;
    contentId: string | null;
    leftVersion: ContentVersion | null;
    rightVersion: ContentVersion | null;
    showAllContent: boolean;
};

const initialState: CompareVersionsDialogState = {
    open: false,
    focusCheckbox: false,
    contentId: null,
    leftVersion: null,
    rightVersion: null,
    showAllContent: false,
};

export const $compareVersionsDialog = map<CompareVersionsDialogState>({...initialState});

export const openCompareVersionsDialog = (
    contentId: string,
    versions: [ContentVersion, ContentVersion],
    focusCheckbox = false,
): void => {
    const [leftVersion, rightVersion] = versions;

    $compareVersionsDialog.set({...initialState, open: true, focusCheckbox, contentId, leftVersion, rightVersion});
};

export const closeCompareVersionsDialog = (): void => {
    $compareVersionsDialog.set({...initialState});
};

export const setCompareVersionsShowAll = (showAll: boolean): void => {
    $compareVersionsDialog.setKey('showAllContent', showAll);
};
