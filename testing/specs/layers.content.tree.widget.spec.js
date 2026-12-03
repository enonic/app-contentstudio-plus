/**
 * Created on 05.01.2023 updated 06.08.2025
 */
const assert = require('node:assert');
const webDriverHelper = require('../libs/WebDriverHelper');
const studioUtils = require('../libs/studio.utils.js');
const projectUtils = require('../libs/project.utils.js');
const SettingsBrowsePanel = require('../page_objects/project/settings.browse.panel');
const ContentBrowsePanel = require('../page_objects/browsepanel/content.browse.panel');
const contentBuilder = require('../libs/content.builder');
const appConst = require('../libs/app_const');
const ConfirmValueDialog = require('../page_objects/confirm.value.dialog');
const ContentPublishDialog = require('../page_objects/content.publish.dialog');

describe('layers.content.tree.widget.spec - tests for Layers widget: tree of layers, Open and Edit buttons, content status in layer items', function () {
    this.timeout(appConst.SUITE_TIMEOUT);
    // setup standalone mode if WDIO is not defined:
    if (typeof browser === 'undefined') {
        webDriverHelper.setupBrowser();
    }
    const TEST_FOLDER_DISPLAY_NAME = studioUtils.generateRandomName('folder');
    const PROJECT_DISPLAY_NAME = studioUtils.generateRandomName('proj');
    const LAYER1_DISPLAY_NAME = studioUtils.generateRandomName('layer');
    const LAYER2_DISPLAY_NAME = studioUtils.generateRandomName('layer');

    it('Precondition: new project with a folder should be added',
        async () => {
            //1. Navigate to Settings Panel and save new project:
            await projectUtils.saveTestProject({
                name: PROJECT_DISPLAY_NAME,
                accessMode: appConst.PROJECT_ACCESS_MODE.PRIVATE,
            });
            let contentBrowsePanel = new ContentBrowsePanel();
            await studioUtils.switchToContentMode();
            await contentBrowsePanel.selectContext(PROJECT_DISPLAY_NAME);
            let folder = contentBuilder.buildFolder(TEST_FOLDER_DISPLAY_NAME);
            await studioUtils.doAddFolder(folder);
        });

    it('Precondition: the first layer (En) should be added in the new project',
        async () => {
            let settingsBrowsePanel = new SettingsBrowsePanel();
            //1.Select 'Default' project and open wizard for new layer:
            await settingsBrowsePanel.openProjectWizardDialog();
            let layer = projectUtils.buildLayer(PROJECT_DISPLAY_NAME, appConst.LANGUAGES.EN, appConst.PROJECT_ACCESS_MODE.PUBLIC, null,
                null, LAYER1_DISPLAY_NAME);
            await projectUtils.fillFormsWizardAndClickOnCreateButton(layer);
            await settingsBrowsePanel.waitForNotificationMessage();
        });

    it('Precondition: the second layer (Norsk no) should be added in the first layer',
        async () => {
            let settingsBrowsePanel = new SettingsBrowsePanel();
            let layer = projectUtils.buildLayer(LAYER1_DISPLAY_NAME, appConst.LANGUAGES.NORSK_NO, appConst.PROJECT_ACCESS_MODE.PUBLIC, null,
                null, LAYER2_DISPLAY_NAME);
            await settingsBrowsePanel.clickOnNewButton();
            await projectUtils.fillFormsWizardAndClickOnCreateButton(layer);
            await settingsBrowsePanel.waitForNotificationMessage();
        });

    it(`GIVEN inherited folder is selected in the first layer WHEN Layers widget has been opened THEN the parent project and its 2 layers should be displayed in the widget`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            await studioUtils.switchToContentMode();
            // 1. select the layer's context:
            await contentBrowsePanel.selectContext(LAYER1_DISPLAY_NAME);
            // 2. Select the folder and open Layers widget:
            await studioUtils.findAndSelectItem(TEST_FOLDER_DISPLAY_NAME);
            let browseLayersWidget = await studioUtils.openLayersWidgetInBrowsePanel();
            await browseLayersWidget.pause(1000);
            await studioUtils.saveScreenshot('layers_widget_1');
            // 3. Verify  all items in the widget:
            let layers = await browseLayersWidget.getLayersName();
            // 4. Verify that parent project and 2 its layers are displayed in the Layers Tree:
            assert.equal(layers[0], PROJECT_DISPLAY_NAME, 'Expected project should be present in the tree layers');
            assert.equal(layers[1], LAYER1_DISPLAY_NAME, 'The first layer should be present in the tree layers');
            assert.equal(layers[2], LAYER2_DISPLAY_NAME, 'The second layer should be present in the tree layers');
        });

    it(`GIVEN inherited folder is selected in the first layer AND Layers widget is opened WHEN the parent project item has been clicked in the widget THEN 'Open' button gets enabled in the parent project item`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            await studioUtils.switchToContentMode();
            await contentBrowsePanel.selectContext(LAYER1_DISPLAY_NAME);
            // 1. Select the folder and open Layers widget:
            await studioUtils.findAndSelectItem(TEST_FOLDER_DISPLAY_NAME);
            let browseLayersWidget = await studioUtils.openLayersWidgetInBrowsePanel();
            // 2. Click on parent project-item in the widget:
            await browseLayersWidget.clickOnWidgetItem(PROJECT_DISPLAY_NAME);
            await studioUtils.saveScreenshot('layers_tree_widget_2');
            // 3. Verify that 'Open' button should be displayed for its parent project-item:
            await browseLayersWidget.waitForOpenButtonEnabled(PROJECT_DISPLAY_NAME);
        });

    it(`GIVEN inherited folder is selected in the first layer WHEN Layers widget has been opened THEN 'Edit' button should be enabled in the current layer item`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            await studioUtils.switchToContentMode();
            // 1. Open modal dialog and select the layer's context:
            await contentBrowsePanel.selectContext(LAYER1_DISPLAY_NAME);
            // 2. Select the folder and open Layers widget:
            await studioUtils.findAndSelectItem(TEST_FOLDER_DISPLAY_NAME);
            let browseLayersWidget = await studioUtils.openLayersWidgetInBrowsePanel();
            await studioUtils.saveScreenshot('layers_tree_widget_3');
            // 3. Verify that 'Edit' button should be displayed after selecting the folder in the current layer's context:
            await browseLayersWidget.waitForEditButtonEnabled(LAYER1_DISPLAY_NAME);
        });

    it(`GIVEN inherited folder has been published in the first layer WHEN Layers widget has been opened THEN 'Online' status should be displayed in the layer item AND 'New' status should be displayed in the parent project item`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            let contentPublishDialog = new ContentPublishDialog();
            await studioUtils.switchToContentMode();
            // 1. Go to layer1:
            await contentBrowsePanel.selectContext(LAYER1_DISPLAY_NAME);
            // 2. Publish  the inherited content:
            await studioUtils.findAndSelectItem(TEST_FOLDER_DISPLAY_NAME);
            await contentBrowsePanel.clickOnPublishButton();
            await contentPublishDialog.waitForDialogOpened();
            await contentPublishDialog.clickOnMarkAsReadyButton();
            await contentPublishDialog.clickOnPublishNowButton();
            await contentBrowsePanel.waitForNotificationMessage();
            // 3. open Layers widget:
            let browseLayersWidget = await studioUtils.openLayersWidgetInBrowsePanel();
            // 4. Verify that 'Online' status should be displayed for the inherited content in the layer-item:
            let actualStatus = await browseLayersWidget.getContentStatus(LAYER1_DISPLAY_NAME);
            assert.equal(actualStatus, 'Online', `'Online' status should be displayed for inherited content in layer-item`);
            // 5. Verify that 'New' status should be displayed for the content in parent project-item:
            let actualStatusParent = await browseLayersWidget.getContentStatus(PROJECT_DISPLAY_NAME);
            assert.equal(actualStatusParent, 'Offline', `'Offline' status should be displayed for content in parent project-item`);
        });

    it(`GIVEN inherited folder has been duplicated in the first layer AND the local copy is selected WHEN Layers widget has been opened THEN 2 layer items should be displayed in the widget AND 'Edit' button should be enabled in the current layer item`,
        async () => {
            let contentBrowsePanel = new ContentBrowsePanel();
            await studioUtils.switchToContentMode();
            // 1. Select the layer's context:
            await studioUtils.openProjectSelectionDialogAndSelectContext(LAYER1_DISPLAY_NAME);
            // 2. Duplicate the folder that is inherited from the parent project:
            await studioUtils.findAndSelectItem(TEST_FOLDER_DISPLAY_NAME);
            let contentDuplicateDialog = await contentBrowsePanel.clickOnDuplicateButtonAndWait();
            await contentDuplicateDialog.clickOnDuplicateButton();
            await contentDuplicateDialog.waitForDialogClosed();
            // 3. Select the local copy of inherited site and open Layers widget:
            await studioUtils.findAndSelectItem(TEST_FOLDER_DISPLAY_NAME + '-copy');
            let browseLayersWidget = await studioUtils.openLayersWidgetInBrowsePanel();
            await studioUtils.saveScreenshot('layers_widget_local_copy_of_folder');
            // 4.Verify that 2 layers items with button 'Edit' should be present in the widget:
            let layers = await browseLayersWidget.getLayersName();
            assert.equal(layers.length, 2, '2  layers-items should be present in the widget');
            // 5. Verify that the current layer is selected in the widget and 'Edit' button gets visible:
            await browseLayersWidget.waitForEditButtonEnabled(LAYER1_DISPLAY_NAME);
        });

    it('WHEN the second layer and then the first layer have been deleted THEN notification message should appear after each deleting',
        async () => {
            let settingsBrowsePanel = new SettingsBrowsePanel();
            let confirmValueDialog = new ConfirmValueDialog();
            // 1.Delete the first layer:
            await settingsBrowsePanel.clickOnRowByDisplayName(LAYER2_DISPLAY_NAME);
            await settingsBrowsePanel.clickOnDeleteButton();
            await confirmValueDialog.waitForDialogOpened();
            await confirmValueDialog.typeNumberOrName(LAYER2_DISPLAY_NAME);
            await confirmValueDialog.clickOnConfirmButton();
            await settingsBrowsePanel.waitForNotificationMessage();
            // 2.Delete the second layer:
            await settingsBrowsePanel.clickOnRowByDisplayName(LAYER1_DISPLAY_NAME);
            await settingsBrowsePanel.clickOnDeleteButton();
            await confirmValueDialog.waitForDialogOpened();
            await confirmValueDialog.typeNumberOrName(LAYER1_DISPLAY_NAME);
            await confirmValueDialog.clickOnConfirmButton();
            await settingsBrowsePanel.waitForNotificationMessage();
        });

    beforeEach(async () => {
        await studioUtils.navigateToContentStudioApp();
        return await studioUtils.openSettingsPanel();
    });
    afterEach(() => studioUtils.doCloseAllWindowTabsAndNavigateToHome());
    before(() => {
        return console.log('specification is starting: ' + this.title);
    });
});
