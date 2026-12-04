/**
 * Created on 10.04.2020.
 */
const Page = require('../page');
const {BUTTONS, DROPDOWN} = require('../../libs/elements');
const appConst = require('../../libs/app_const');

const itemLabelByDisplayName = displayName => `//div[@data-component='ItemLabel' and descendant::span[contains(.,'${displayName}')]]`;
const itemLabelByName = name => `//div[@data-component='ItemLabel' and descendant::small[contains(.,'${name}')]]`;

const XPATH = {
    container: "//div[contains(@id,'NewPrincipalDialog')]",
    itemViewer: "//div[contains(@id,'UserTypesTreeGridItemViewer')]",
    header: "//h2[@class='title']",
    expanderIconByName: function (name) {
        return itemLabelByDisplayName(name) +
               `/ancestor::div[contains(@class,'slick-cell')]/span[contains(@class,'collapse') or contains(@class,'expand')]`;
    },
};

class NewPrincipalDialog extends Page {

    get header() {
        return XPATH.container + XPATH.header;
    }

    get cancelButton() {
        return XPATH.container + BUTTONS.buttonAriaLabel('Close');
    }

    clickOnCancelButtonTop() {
        return this.clickOnElement(this.cancelButton);
    }

    //clicks on User, User Group, Id Provider....
    clickOnItem(itemName) {
        let selector = XPATH.itemViewer + itemLabelByDisplayName(itemName);
        return this.clickOnElement(selector)
    }

    async waitForDialogLoaded() {
        try {
            await this.waitForElementDisplayed(XPATH.container, appConst.mediumTimeout);
            return await this.pause(300);
        } catch (err) {
            throw new Error("New Principal dialog is not loaded in: " + appConst.mediumTimeout + " ms  " + err);
        }
    }

    async getNumberOfItems() {
        let items = XPATH.itemViewer + DROPDOWN.ITEM_LABEL_NAME_SPAN;
        let elements = await this.getDisplayedElements(items);
        return elements.length;
    }

    getItemNames() {
        let items = XPATH.itemViewer + DROPDOWN.ITEM_LABEL_NAME_SPAN;
        return this.getTextInElements(items);
    }

    waitForExpanderIconDisplayed(name) {
        let selector = XPATH.container + XPATH.expanderIconByName(name);
        return this.waitForElementDisplayed(selector, appConst.mediumTimeout).catch(err => {
            console.log("Expander is not visible " + err);
            return false;
        })
    }

    async waitForDialogClosed() {
        try {
            return await this.waitForElementNotDisplayed(XPATH.container, appConst.mediumTimeout);
        } catch (err) {
            this.saveScreenshot('err_principal_dialog_close');
            throw new Error("New Principal Dialog was not closed  " + err);
        }
    }

    async clickOnExpanderIcon(name) {
        let selector = XPATH.container + XPATH.expanderIconByName(name);
        await this.clickOnElement(selector);
        return await this.pause(300);
    }

    waitForProviderNameDisplayed(name) {
        let selector = XPATH.container + XPATH.itemViewer + itemLabelByName(name);
        return this.waitForElementDisplayed(selector, appConst.shortTimeout);
    }
}
module.exports = NewPrincipalDialog;
