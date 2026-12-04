/**
 * Created on 02.12.2021
 */
const webDriverHelper = require('../libs/WebDriverHelper');
const appConst = require('../libs/app_const');
const ContentBrowsePanel = require('../page_objects/browsepanel/content.browse.panel');
const studioUtils = require('../libs/studio.utils.js');
const contentBuilder = require("../libs/content.builder");
const DeleteContentDialog = require('../page_objects/delete.content.dialog');
const ArchiveBrowsePanel = require('../page_objects/archive/archive.browse.panel');
const ConfirmValueDialog = require('../page_objects/confirm.value.dialog');
const ArchiveRestoreDialog = require('../page_objects/archive/archive.restore.dialog');
const ArchiveRestoreConfirmDialog = require('../page_objects/archive/archive.restore.confirm.dialog');
const assert = require('node:assert');
const ArchiveBrowseContextPanel = require('../page_objects/archive/archive.browse.context.panel');
const ArchivedContentVersionsWidget = require('../page_objects/archive/archived.content.versions.widget');
const ArchiveFilterPanel = require('../page_objects/archive/archive.filter.panel');

describe('archive.muiltiselect.restore.spec: tests for restore several items', function () {
    this.timeout(appConst.SUITE_TIMEOUT);
    // setup standalone mode if WDIO is not defined:
    if (typeof browser === 'undefined') {
        webDriverHelper.setupBrowser();
    }

    let FOLDER1;
    let FOLDER2;
    const FOLDER_DISPLAY_NAME = appConst.TEST_FOLDER_WITH_IMAGES_2;
    const FOLDER_NAME = appConst.TEST_FOLDER_WITH_IMAGES_NAME_2;
    //const TEST_ARCHIVE_LOG_MSG = 'test archive message';
    const CHILD_ARCHIVED_CONTENT_NAME = 'geek.png';

    it(`Precondition: new folders should be added`,
        async () => {
            let displayName1 = appConst.generateRandomName('folder');
            let displayName2 = appConst.generateRandomName('folder');
            FOLDER1 = contentBuilder.buildFolder(displayName1);
            FOLDER2 = contentBuilder.buildFolder(displayName2);
            await studioUtils.doAddFolderByApi(FOLDER1);
            await studioUtils.doAddFolderByApi(FOLDER2);
        });

    it(`GIVEN 2 folders are selected WHEN Archive button has been pressed in Delete/Archive modal dialog THEN Confirm Archive dialog should appear`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            let deleteContentDialog = new DeleteContentDialog();
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let confirmValueDialog = new ConfirmValueDialog();
            // 1. Select two folders
            await studioUtils.findContentAndClickCheckBox(FOLDER1.displayName);
            await studioUtils.findContentAndClickCheckBox(FOLDER2.displayName);
            // 2. Click on 'Archive...' menu item in the Context menu
            await contentBrowsePanel.rightClickOnItemByDisplayName(FOLDER2.displayName);
            await contentBrowsePanel.clickOnMenuItem(appConst.GRID_CONTEXT_MENU.DELETE);
            await deleteContentDialog.waitForDialogOpened();
            await studioUtils.saveScreenshot('folder_to_archive2');
            // 3. Click on 'Archive' button in Archive/Delete modal dialog:
            await deleteContentDialog.clickOnDeleteButton();
            // 4. Verify that 'Confirm Archive' dialog is loaded:
            await confirmValueDialog.waitForDialogOpened();
            await confirmValueDialog.typeNumberOrName(2);
            // 5. Confirm the archiving:
            await confirmValueDialog.clickOnConfirmButton();
            // 6. Verify that the content is not displayed in Content Browse Panel:
            await contentBrowsePanel.waitForContentNotDisplayed(FOLDER2.displayName);
            // 7. Navigate to 'Archive Browse Panel' and check the archived content:
            await studioUtils.openArchivePanel();
            await studioUtils.saveScreenshot('folder_in_archive2');
            await archiveBrowsePanel.waitForContentDisplayed(FOLDER2.displayName);
        });

    // Verifies issue https://github.com/enonic/app-contentstudio-plus/issues/311
    // Confirm restore dialog - the modal dialog should be closed after click on Cancel button or Esc #311
    it(`GIVEN 2 folders are selected in Archive AND Confirm Value dialog has been opened WHEN 'Cancel' button has been pressed THEN modal dialog should be closed`,
        async () => {
            let archiveRestoreDialog = new ArchiveRestoreDialog();
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let archiveRestoreConfirmDialog = new ArchiveRestoreConfirmDialog();
            // 1. Navigate to 'Archive Browse Panel':
            await studioUtils.openArchivePanel();
            // 2. Select two folders
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER1.displayName);
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER2.displayName);
            // 3. Click on Restore... button in the browse toolbar
            await archiveBrowsePanel.clickOnRestoreButton();
            await archiveRestoreDialog.waitForOpened();
            // 4. Click on Restore in the modal dialog:
            await archiveRestoreDialog.clickOnRestoreButton();
            await archiveRestoreConfirmDialog.waitForDialogOpened();
            // 5. Click on Cancel button in the modal dialog:
            await archiveRestoreConfirmDialog.clickOnCancelButton();
            // 6. Verify that both dialogs are closed:
            await archiveRestoreConfirmDialog.waitForDialogClosed();
            await archiveRestoreDialog.waitForClosed();
        });

    // Verifies issue https://github.com/enonic/app-contentstudio-plus/issues/311
    // Confirm restore dialog - the modal dialog should be closed after click on Cancel button or Esc #311
    it(`GIVEN 2 folders are selected in Archive AND Confirm Value dialog has been opened WHEN 'Esc' key has been pressed THEN modal dialog should be closed`,
        async () => {
            let archiveRestoreDialog = new ArchiveRestoreDialog();
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let archiveRestoreConfirmDialog = new ArchiveRestoreConfirmDialog();
            // 1. Navigate to 'Archive Browse Panel':
            await studioUtils.openArchivePanel();
            await studioUtils.saveScreenshot('2_items_to_check');
            // 2. Select two folders
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER1.displayName);
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER2.displayName);
            // 3. Click on Restore... button in the browse toolbar
            await archiveBrowsePanel.clickOnRestoreButton();
            await archiveRestoreDialog.waitForOpened();
            // 4. Click on Restore in the modal dialog:
            await archiveRestoreDialog.clickOnRestoreButton();
            await archiveRestoreConfirmDialog.waitForDialogOpened();
            // 5. Press the ESC key
            await archiveRestoreConfirmDialog.pressEscKey();
            // 6. Verify that both dialogs are closed:
            await archiveRestoreConfirmDialog.waitForDialogClosed();
            await archiveRestoreDialog.waitForClosed();
        });

    it(`GIVEN 2 folders are selected in Archive AND 'Confirm Value' dialog has been opened WHEN the restoring has been confirmed THEN both folders should not be present in Archive`,
        async () => {
            let archiveRestoreDialog = new ArchiveRestoreDialog();
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let archiveRestoreConfirmDialog = new ArchiveRestoreConfirmDialog();
            // 1. Navigate to 'Archive Browse Panel':
            await studioUtils.openArchivePanel();
            // 2. Select two folders
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER1.displayName);
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER2.displayName);
            // 3. Click on Restore... button in the browse toolbar
            await archiveBrowsePanel.clickOnRestoreButton();
            await archiveRestoreDialog.waitForOpened();
            // 4. Click on Restore in the modal dialog:
            await archiveRestoreDialog.clickOnRestoreButton();
            await archiveRestoreConfirmDialog.waitForDialogOpened();
            // 5. Confirm the value:
            await archiveRestoreConfirmDialog.typeNumber(2);
            await archiveRestoreConfirmDialog.clickOnConfirmButton();
            await archiveRestoreDialog.waitForClosed();
            // 6. Verify that both folders are removed from Archive-grid
            await archiveBrowsePanel.waitForContentNotDisplayed(FOLDER1.displayName);
            await archiveBrowsePanel.waitForContentNotDisplayed(FOLDER2.displayName);
        });

    // https://github.com/enonic/app-contentstudio/issues/9361
    // Archive message doesn't work for multiple items #9361
    it(`GIVEN existing folder with children items has been archived WHEN the archived parent folder has been selected in Archive THEN 'Archive message' should be displayed in Versions Widget`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            let deleteContentDialog = new DeleteContentDialog();
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let confirmValueDialog = new ConfirmValueDialog();
            let archiveBrowseContextPanel = new ArchiveBrowseContextPanel();
            let archivedContentVersionsWidget = new ArchivedContentVersionsWidget();
            // 1. Select a folder
            await studioUtils.findContentAndClickCheckBox(FOLDER_DISPLAY_NAME);
            // 2. Archive this folder with children:
            await contentBrowsePanel.clickOnDeleteButton();
            await deleteContentDialog.waitForDialogOpened();
            await deleteContentDialog.clickOnIgnoreInboundReferences();
            // TODO https://github.com/enonic/app-contentstudio/issues/11193
            //await deleteContentDialog.clickOnLogMessageLinkAndShowInput();
            // 3. Insert Archive message:
            //await deleteContentDialog.typeTextInArchiveMessageInput(TEST_ARCHIVE_LOG_MSG);
            await deleteContentDialog.clickOnDeleteButton();
            // 4. Confirm the archiving
            await confirmValueDialog.waitForDialogOpened();
            await confirmValueDialog.typeNumberOrName(11);
            await confirmValueDialog.clickOnConfirmButton();
            // 5. Navigate to 'Archive Browse Panel' and select the archived parent folder:
            await studioUtils.openArchivePanel();
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER_NAME);
            await studioUtils.saveScreenshot('parent_folder_archived_message');
            await archiveBrowsePanel.openContextWindow();
            // 6. Open Versions widget:
            await archiveBrowseContextPanel.openVersionHistory();
            await archivedContentVersionsWidget.clickOnShowAllActivitiesCheckbox();
            await studioUtils.saveScreenshot('parent_folder_archived_message_versions_widget');
            // 7. Verify that 'Archived' version item is displayed in the Versions Widget:
            await archivedContentVersionsWidget.waitForArchivedItemDisplayed();
            // the folder can be archived and restored several times, so the number of 'Archived' items is not fixed:
            let numberOfArchivedItems = await archivedContentVersionsWidget.countArchivedItems();
            assert.ok(numberOfArchivedItems >= 1, `At least one 'Archived' item should be displayed in the Versions Widget, actual: ${numberOfArchivedItems}`);
            // 8. Verify that the Archive message is displayed for the parent item in the Versions Widget:
            //let result = await archivedContentVersionsWidget.getLogMessageFromArchivedItems();
            //assert.strictEqual(result[0], TEST_ARCHIVE_LOG_MSG,
            //    'Expected log message should be displayed in the archived item in the Versions Widget');
        });

    // https://github.com/enonic/app-contentstudio/issues/9361
    // Archive message doesn't work for multiple items #9361
    it.skip(`WHEN archived child content has been selected in Archive THEN 'Archive message' should be displayed in Versions Widget`,
        async () => {
            let archiveFilterPanel = new ArchiveFilterPanel();
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let confirmValueDialog = new ConfirmValueDialog();
            let archiveBrowseContextPanel = new ArchiveBrowseContextPanel();
            let archivedContentVersionsWidget = new ArchivedContentVersionsWidget();
            // 1. Navigate to 'Archive Browse Panel' and select the archived child content:
            await studioUtils.openArchivePanel();
            // 2. Select the child content:
            await archiveBrowsePanel.clickOnSearchButton();
            await archiveFilterPanel.waitForOpened();
            await archiveFilterPanel.typeSearchText(CHILD_ARCHIVED_CONTENT_NAME);
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(CHILD_ARCHIVED_CONTENT_NAME);
            // 3. Open Versions widget
            await archiveBrowsePanel.openContextWindow();
            await archiveBrowseContextPanel.openVersionHistory();
            await studioUtils.saveScreenshot('child_image_archived_message_versions_widget');
            // 7. Verify that the Archive message is displayed for the child item in the Versions Widget:
            //let result = await archivedContentVersionsWidget.getLogMessageFromArchivedItems();
            //assert.strictEqual(result[0], TEST_ARCHIVE_LOG_MSG,
            //    'Expected log message should be displayed in the archived item in the Versions Widget');
        });

    it(`GIVEN existing archived folder with children items is filtered WHEN the folder has been restored THEN the restored folder should not be displayed in the Archive grid`,
        async () => {
            let archiveBrowsePanel = new ArchiveBrowsePanel();
            let archiveRestoreConfirmDialog = new ArchiveRestoreConfirmDialog();
            let archiveRestoreDialog = new ArchiveRestoreDialog();
            // 1. Navigate to 'Archive Browse Panel' and select the archived parent folder:
            await studioUtils.openArchivePanel();
            await archiveBrowsePanel.clickOnCheckboxAndSelectRowByName(FOLDER_NAME);
            // 2. Open 'Restore from Archive' dialog:
            await archiveBrowsePanel.clickOnRestoreButton();
            await archiveRestoreDialog.waitForOpened();
            await archiveRestoreDialog.clickOnRestoreButton();
            // 3. Confirm the value:
            await archiveRestoreConfirmDialog.typeNumber(11);
            await archiveRestoreConfirmDialog.clickOnConfirmButton();
            await archiveRestoreDialog.waitForClosed();
            // 4. Verify that the restored folder should not be displayed in the Archive grid:
            await studioUtils.saveScreenshot('archive_selection_controller_not_visible_2');
            await archiveBrowsePanel.waitForContentNotDisplayed(FOLDER_NAME);
        });

    beforeEach(async () => {
        return await studioUtils.navigateToContentStudioApp();
    });
    afterEach(() => studioUtils.doCloseAllWindowTabsAndNavigateToHome());
    before(() => {
        return console.log('specification is starting: ' + this.title);
    });
});
