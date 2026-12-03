const Page = require('../page');
const {BUTTONS} = require('../../libs/elements');
const appConst = require('../../libs/app_const');

const itemLabelByDisplayName = displayName => `//div[@data-component='ItemLabel' and descendant::span[contains(.,'${displayName}')]]`;

const XPATH = {
    container: `//div[contains(@id,'NewSettingsItemDialog')]`,
    title: "//h2[@class='title']"
};

class NewSettingsItemDialog extends Page {

    get cancelButton() {
        return XPATH.container + BUTTONS.buttonAriaLabel('Cancel');
    }

    get cancelButtonTop() {
        return XPATH.container + BUTTONS.buttonAriaLabel('Close');
    }

    clickOnCancelButton() {
        return this.clickOnElement(this.cancelButton);
    }

    async clickOnCancelButtonTop() {
        try {
            await this.clickOnElement(this.cancelButtonTop);
            return await this.waitForDialogClosed();
        } catch (err) {
            await this.saveScreenshot('err_click_on_cancel_button');
            throw new Error('New Settings dialog, error when clicking on Cancel(Top) button  ' + err);
        }
    }

    async waitForDialogLoaded() {
        try {
            await this.waitForElementDisplayed(this.cancelButton, appConst.shortTimeout)
        } catch (err) {
            let screenshot = await this.saveScreenshotUniqueName('err_new_settings_item');
            throw new Error('New Settings dialog Dialog should be opened!' + err);
        }
    }

    async waitForDialogClosed() {
        try {
            return await this.waitForElementNotDisplayed(XPATH.container, appConst.shortTimeout);
        } catch (err) {
            throw new Error("Dialog should be closed " + err);
        }
    }

    getTitle() {
        return this.getText(XPATH.container + XPATH.title);
    }

    async waitForCancelButtonDisplayed() {
        try {
            return await this.waitForElementDisplayed(this.cancelButton, appConst.shortTimeout);
        } catch (err) {
            throw new Error("New Setting Item dialog - Cancel button is not displayed :" + err);
        }
    }

    waitForCancelButtonTopDisplayed() {
        return this.waitForElementDisplayed(this.cancelButtonTop, appConst.shortTimeout);
    }

    async clickOnProjectItem(dialogItem) {
        let selector = XPATH.container + itemLabelByDisplayName(dialogItem);
        await this.waitForElementDisplayed(selector, appConst.shortTimeout);
        return await this.clickOnElement(selector);
    }

    waitForProjectDialogItem() {
        let selector = XPATH.container + itemLabelByDisplayName("Project");
        return this.waitForElementDisplayed(selector, appConst.shortTimeout);
    }

    waitForLayerDialogItem() {
        let selector = XPATH.container + itemLabelByDisplayName("Layer");
        return this.waitForElementDisplayed(selector, appConst.shortTimeout);
    }
}

module.exports = NewSettingsItemDialog;
