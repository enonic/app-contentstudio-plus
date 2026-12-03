/**
 * Created on 06.09.2024
 */
const BaseDropdown = require('./base.dropdown');
const {DROPDOWN} = require('../../../libs/elements');
const appConst = require('../../../libs/app_const');

const XPATH = {
    container: "//div[contains(@id,'CompareDropdown')]",
    compareVersionsDropdownListUL: "//ul[contains(@id,'CompareList')]",
}

class CompareDropdown extends BaseDropdown {

    get container() {
        return XPATH.container;
    }

    async selectFilteredVersionItem(optionName, parentElement) {
        try {
            await this.clickOnFilteredByNameItemAndClickOnApply(optionName, parentElement);
        } catch (err) {
            let screenshot = await this.saveScreenshotUniqueName('err_dropdown');
            throw new Error('CompareDropdown - Error during selecting the option, screenshot: ' + screenshot + ' ' + err);
        }
    }

    async getOptionsDisplayName() {
        let locator = XPATH.container + XPATH.compareVersionsDropdownListUL + DROPDOWN.ITEM_LABEL_NAME_SPAN;
        await this.waitUntilDisplayed(locator, appConst.mediumTimeout);
        await this.pause(300);
        return await this.getTextInDisplayedElements(locator);
    }
}

module.exports = CompareDropdown;
