import {useI18n} from '../../../../../../../shared/i18n';
import {errorMessage} from '../../../../../../../shared/notifications';
import {Checkbox, cn, Dialog} from '@enonic/ui';
import {useStore} from '@nanostores/preact';
import {showUnchanged} from 'jsondiffpatch/formatters/html';
import {type ReactElement, useEffect, useId, useMemo, useRef} from 'react';
import type {ContentVersion} from '../../../../../shared/content/contentVersion';
import {getVersionOperationTime} from '../../../../../store/versions';
import {buildDiffHtml} from './buildDiffHtml';
import {$compareVersionsDialog, closeCompareVersionsDialog, setCompareVersionsShowAll} from './compareVersions.store';
import {SelectedVersionCard} from './SelectedVersionCard';
import {useVersionContents} from './useVersionContents';

const COMPARE_VERSIONS_DIALOG_NAME = 'CompareVersionsDialog';

type OrderedVersions = {
    older: ContentVersion;
    newer: ContentVersion;
};

const orderVersions = (left: ContentVersion, right: ContentVersion): OrderedVersions =>
    getVersionOperationTime(left) <= getVersionOperationTime(right)
        ? {older: left, newer: right}
        : {older: right, newer: left};

export const CompareVersionsDialog = (): ReactElement => {
    const {open, focusCheckbox, contentId, leftVersion, rightVersion, showAllContent} = useStore($compareVersionsDialog);

    const title = useI18n('dialog.compareVersions.comparingVersions');
    const olderLabel = useI18n('dialog.compareVersions.olderVersion');
    const newerLabel = useI18n('dialog.compareVersions.newerVersion');
    const showEntireLabel = useI18n('field.content.showEntire');
    const loadingLabel = useI18n('widget.versions.loading');
    const versionsIdenticalLabel = useI18n('dialog.compareVersions.versionsIdentical');

    const checkboxRef = useRef<HTMLInputElement>(null);

    const baseId = useId();
    const showAllCheckboxId = `${COMPARE_VERSIONS_DIALOG_NAME}-${baseId}-show-all`;
    const orderedVersions = useMemo(
        () => (leftVersion && rightVersion ? orderVersions(leftVersion, rightVersion) : null),
        [leftVersion, rightVersion],
    );

    const {older, newer, isLoading, error} = useVersionContents(
        open ? (contentId ?? undefined) : undefined,
        open ? orderedVersions?.older.id : undefined,
        open ? orderedVersions?.newer.id : undefined,
    );

    useEffect(() => {
        if (open && focusCheckbox && !isLoading) {
            checkboxRef.current?.focus();
        }
    }, [open, focusCheckbox, isLoading]);

    useEffect(() => {
        if (!open) {
            showUnchanged(false, null, 0);
        }
    }, [open]);

    const {diffHtml, isEmpty} = useMemo(() => {
        if (!open || !older || !newer) {
            return {diffHtml: '', isEmpty: false};
        }

        return buildDiffHtml(older, newer);
    }, [open, older, newer]);

    useEffect(() => {
        if (open && diffHtml) {
            showUnchanged(showAllContent, null, 0);
        }
    }, [open, showAllContent, diffHtml]);

    const deltaClasses = cn(
        'jsondiffpatch-delta block text-sm [&_pre]:whitespace-pre-wrap [&_pre]:wrap-anywhere',
        isEmpty && 'empty',
    );

    return (
        <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && closeCompareVersionsDialog()}>
            <Dialog.Portal>
                <Dialog.Overlay />
                <Dialog.Content
                    className="w-full h-full max-sm:max-h-none sm:h-fit gap-5 md:min-w-184 md:max-w-220 md:max-h-[85vh]"
                    data-component={COMPARE_VERSIONS_DIALOG_NAME}
                >
                    <Dialog.DefaultHeader title={title} withClose />

                    <Dialog.Body className="flex flex-col gap-5 min-h-0">
                        <div className="grid gap-10 md:grid-cols-2">
                            {orderedVersions && (
                                <>
                                    <SelectedVersionCard label={olderLabel} version={orderedVersions.older} />
                                    <SelectedVersionCard label={newerLabel} version={orderedVersions.newer} />
                                </>
                            )}
                        </div>

                        <div className="flex-1 min-h-0 overflow-auto bg-surface-neutral/40 py-3">
                            {isLoading && <div className="text-sm text-subtle">{loadingLabel}</div>}

                            {!isLoading && error != null && (
                                <div className="text-sm text-red-600">{errorMessage(error)}</div>
                            )}

                            {!isLoading && error == null && isEmpty && (
                                <h3 className={cn('text-sm', showAllContent && 'mb-2')}>{versionsIdenticalLabel}</h3>
                            )}

                            {!isLoading && error == null && (!isEmpty || showAllContent) && (
                                <div className={deltaClasses} dangerouslySetInnerHTML={{__html: diffHtml}} />
                            )}
                        </div>
                    </Dialog.Body>

                    <Dialog.Footer className="flex items-center justify-between">
                        {orderedVersions && !isLoading && (
                            <Checkbox
                                id={showAllCheckboxId}
                                ref={checkboxRef}
                                label={showEntireLabel}
                                checked={showAllContent}
                                onCheckedChange={(checked) => setCompareVersionsShowAll(checked === true)}
                            />
                        )}
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

CompareVersionsDialog.displayName = COMPARE_VERSIONS_DIALOG_NAME;
