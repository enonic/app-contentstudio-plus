/**
 * Created on 20.11.2023
 */
const assert = require('node:assert');
const webDriverHelper = require('../libs/WebDriverHelper');
const appConst = require('../libs/app_const');
const studioUtils = require('../libs/studio.utils.js');
const contentBuilder = require("../libs/content.builder");

const ContentWizardPanel = require('../page_objects/wizardpanel/content.wizard.panel');
const PublishReportWidget = require('../page_objects/details_panel/publish.report.widget');
const ContentPublishDialog = require('../page_objects/content.publish.dialog');

describe(`publish.report.widget.spec: tests for 'Publish report' widget - 'Generate' button, date range inputs and validation messages`, function () {
    this.timeout(appConst.SUITE_TIMEOUT);
    // set up the standalone mode if WDIO-mode is not used:
    if (typeof browser === 'undefined') {
        webDriverHelper.setupBrowser();
    }

    let FOLDER1;
    // The widget displays dates in the local time zone, so the expected date is local as well (YYYY-MM-DD):
    const getCurrentLocalDate = () => {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    };
    const DATE_IN_FUTURE = '2050-11-27';
    const INVALID_DATE = '2050-111-27';
    const DATE_IN_PAST = '2010-11-27';

    it(`Precondition: new 'Ready for publishing' folder should be added`,
        async () => {
            let displayName1 = appConst.generateRandomName('folder');
            FOLDER1 = contentBuilder.buildFolder(displayName1);
            await studioUtils.doAddReadyFolderByApi(FOLDER1);
        });

    it(`GIVEN folder that has never been published is opened in the wizard WHEN 'Publish report' widget has been opened THEN 'Generate' button, 'From' and 'To' date inputs should not be displayed`,
        async () => {
            let contentWizard = new ContentWizardPanel();
            let publishReportWidget = new PublishReportWidget();
            // 1. Select and open the folder:
            await studioUtils.selectAndOpenContentInWizard(FOLDER1.displayName);
            // 2. Open 'Publish Report' widget:
            await contentWizard.openPublishingReportWidget();
            await publishReportWidget.waitForWidgetLoaded();
            // 3. Verify that 'Generate' button should not be displayed:
            await publishReportWidget.waitForGenerateButtonNotDisplayed();
            // 4. Verify that 'From' and 'to' date pickers are not displayed:
            await publishReportWidget.waitForToDateInputNotDisplayed();
            await publishReportWidget.waitForFromDateInputNotDisplayed();
        });

    it(`GIVEN existing folder has been published in the wizard WHEN 'Publish report' widget has been opened THEN 'Generate' button should be enabled AND the current date should be displayed in 'From' and 'To' inputs`,
        async () => {
            let contentWizard = new ContentWizardPanel();
            let publishReportWidget = new PublishReportWidget();
            let contentPublishDialog = new ContentPublishDialog();
            // 1. Select and open the folder:
            await studioUtils.selectAndOpenContentInWizard(FOLDER1.displayName);
            await contentWizard.clickOnPublishButton();
            await contentPublishDialog.waitForDialogOpened();
            await contentPublishDialog.clickOnPublishNowButton();
            await contentWizard.waitForNotificationMessage();
            // 2. Open 'Publish Report' widget:
            await contentWizard.openPublishingReportWidget();
            await publishReportWidget.waitForWidgetLoaded();
            // 3. Verify that 'Generate' button is displayed:
            await publishReportWidget.waitForGenerateButtonEnabled();
            // 4. Verify that 'From' and 'to' date pickers are displayed:
            await publishReportWidget.waitForToDateInputDisplayed();
            await publishReportWidget.waitForFromDateInputDisplayed();
            // 5. Expected date should be displayed in the both date inputs:
            let expectedDate = getCurrentLocalDate();
            let actualFromDate = await publishReportWidget.getDateInFromInput();
            assert.equal(actualFromDate, expectedDate, "Expected date should be in From-input");
            let actualToDate = await publishReportWidget.getDateInToInput();
            assert.equal(actualToDate, expectedDate, "Expected date should be in To-input");
        });

    it(`GIVEN 'Publish report' widget is opened for the published folder WHEN a date in the future has been typed in the 'From' input THEN 'Generate' button gets disabled AND 'The start date must be before the end date' message should be displayed`,
        async () => {
            let contentWizard = new ContentWizardPanel();
            let publishReportWidget = new PublishReportWidget();
            // 1. Select and open the existing published folder:
            await studioUtils.selectAndOpenContentInWizard(FOLDER1.displayName);
            // 2. Open 'Publish Report' widget:
            await contentWizard.openPublishingReportWidget();
            await publishReportWidget.waitForWidgetLoaded();
            // 3. Enter a date in the future:
            await publishReportWidget.typeInFromDateInput(DATE_IN_FUTURE);
            // 4. Verify that 'Generate' button gets disabled:
            await publishReportWidget.waitForGenerateButtonDisabled();
            // 5. Expected validation message should appear:
            let actualMessage = await publishReportWidget.getValidationMessage();
            assert.equal(actualMessage, 'The start date must be before the end date', "Expected validation message should appears in the widget");
        });

    it(`GIVEN 'Publish report' widget is opened for the published folder WHEN a date in invalid format has been typed in the 'From' input THEN 'Generate' button gets disabled AND 'Invalid date' message should be displayed`,
        async () => {
            let contentWizard = new ContentWizardPanel();
            let publishReportWidget = new PublishReportWidget();
            // 1. Select and open the existing published folder:
            await studioUtils.selectAndOpenContentInWizard(FOLDER1.displayName);
            // 2. Open 'Publish Report' widget:
            await contentWizard.openPublishingReportWidget();
            await publishReportWidget.waitForWidgetLoaded();
            // 3. Enter a date in invalid format:
            await publishReportWidget.typeInFromDateInput(INVALID_DATE);
            // 4. Verify that 'Generate' button gets disabled:
            await publishReportWidget.waitForGenerateButtonDisabled();
            // 5. Expected validation message should appear:
            let actualMessage = await publishReportWidget.getValidationMessage();
            assert.equal(actualMessage, 'Invalid date', "Expected validation message should appears in the widget");
        });

    it(`GIVEN 'Publish report' widget is opened for the published folder WHEN a date before the first publication has been typed in the 'From' input THEN 'Generate' button gets disabled AND 'There were no publications before' message should be displayed`,
        async () => {
            let contentWizard = new ContentWizardPanel();
            let publishReportWidget = new PublishReportWidget();
            // 1. Select and open the existing published folder:
            await studioUtils.selectAndOpenContentInWizard(FOLDER1.displayName);
            // 2. Open 'Publish Report' widget:
            await contentWizard.openPublishingReportWidget();
            await publishReportWidget.waitForWidgetLoaded();
            // 3. Enter a date in the past, before the first publication:
            await publishReportWidget.typeInFromDateInput(DATE_IN_PAST);
            // 4. Verify that 'Generate' button gets disabled:
            await publishReportWidget.waitForGenerateButtonDisabled();
            // 5. Expected validation message should appear:
            let actualMessage = await publishReportWidget.getValidationMessage();
            assert.ok(actualMessage.includes('There were no publications before'),
                "Expected validation message should appears in the widget");
        });

    beforeEach(async () => {
        return await studioUtils.navigateToContentStudioApp();
    });
    afterEach(() => studioUtils.doCloseAllWindowTabsAndNavigateToHome());
    before(() => {
        return console.log('specification is starting: ' + this.title);
    });
});
