/**
 * Created on 03.12.2026
 */
const Page = require('../page');
const appConst = require('../../libs/app_const');

const XPATH = {
    // 'Confirm restore' dialog, it replaces 'Restore from Archive' dialog when several items should be restored
    container: `//div[@data-component='ArchiveRestoreDialogConfirm']`,
    title: `//h2[@data-component='Dialog.Title']`,
    // 'Selected items will be moved from the Archive back to the Content grid'
    description: `//div[@data-component='ActionDialog.Body']/div[1]`,
    // 'Type 2 to confirm' - the expected value is in the strong element
    expectedValue: `//p[@data-component='Gate.Hint']/strong`,
    valueInput: `//input[@data-component='Gate.Input']`,
    cancelButton: `//footer[@data-component='ActionDialog.Footer']//button[@aria-label='Cancel']`,
    confirmButton: `//footer[@data-component='ActionDialog.Footer']//button[@aria-label='Confirm']`,
};

class ArchiveRestoreConfirmDialog extends Page {

    get container() {
        return XPATH.container;
    }

    get cancelButton() {
        return XPATH.container + XPATH.cancelButton;
    }

    get confirmButton() {
        return XPATH.container + XPATH.confirmButton;
    }

    get numberInput() {
        return XPATH.container + XPATH.valueInput;
    }

    async waitForDialogOpened() {
        try {
            await this.waitForElementDisplayed(XPATH.container);
            await this.waitForElementDisplayed(this.numberInput);
        } catch (err) {
            await this.handleError('Confirm restore dialog should be loaded', 'err_confirm_restore_dlg_opened', err);
        }
    }

    async waitForDialogClosed() {
        try {
            return await this.waitForElementNotDisplayed(XPATH.container);
        } catch (err) {
            await this.handleError('Confirm restore dialog should be closed', 'err_confirm_restore_dlg_closed', err);
        }
    }

    // Title: 'Confirm restore'
    async getDialogTitle() {
        let locator = XPATH.container + XPATH.title;
        await this.waitForElementDisplayed(locator);
        return await this.getText(locator);
    }

    // 'Selected items will be moved from the Archive back to the Content grid'
    async getDialogDescription() {
        let locator = XPATH.container + XPATH.description;
        await this.waitForElementDisplayed(locator);
        return await this.getText(locator);
    }

    // The number that should be typed in the input to enable the 'Confirm' button
    async getSuggestedNumber() {
        let locator = XPATH.container + XPATH.expectedValue;
        await this.waitForElementDisplayed(locator);
        return await this.getText(locator);
    }

    async typeNumber(value) {
        await this.waitForElementDisplayed(this.numberInput);
        return await this.typeTextInInput(this.numberInput, value);
    }

    async getValueInInput() {
        let input = await this.findElement(this.numberInput);
        return await input.getValue();
    }

    async waitForConfirmButtonDisabled() {
        try {
            await this.waitForElementDisabled(this.confirmButton);
        } catch (err) {
            await this.handleError(`Confirm restore dialog - 'Confirm' button should be disabled`, 'err_confirm_restore_btn', err);
        }
    }

    async waitForConfirmButtonEnabled() {
        try {
            await this.waitForElementEnabled(this.confirmButton);
        } catch (err) {
            await this.handleError(`Confirm restore dialog - 'Confirm' button should be enabled`, 'err_confirm_restore_btn', err);
        }
    }

    async clickOnCancelButton() {
        try {
            await this.waitForElementDisplayed(this.cancelButton);
            await this.clickOnElement(this.cancelButton);
        } catch (err) {
            await this.handleError(`Confirm restore dialog - 'Cancel' button`, 'err_confirm_restore_cancel_btn', err);
        }
    }

    async clickOnConfirmButton() {
        try {
            await this.waitForElementEnabled(this.confirmButton);
            await this.clickOnElement(this.confirmButton);
            await this.waitForDialogClosed();
        } catch (err) {
            await this.handleError(`Confirm restore dialog - 'Confirm' button`, 'err_confirm_restore_confirm_btn', err);
        }
    }
}

module.exports = ArchiveRestoreConfirmDialog;
