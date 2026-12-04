/**
 * Created on 07.07.2021
 */
const BaseDetailsPanel = require('../details_panel/base.context.window.panel');
const appConst = require('../../libs/app_const');

const xpath = {
    container: `//div[contains(@id,'ArchiveBrowsePanel')]//div[@data-component='ArchiveContextPanel']`,
    widgetSelector: "//div[@data-component='ArchiveContextWidgetSelector']",
};

class ArchiveBrowseContextPanel extends BaseDetailsPanel {

    get container() {
        return xpath.container;
    }
    get widgetSelectorDropdownHandle() {
        return xpath.container + xpath.widgetSelector + "//button[@aria-label='Toggle']";
    }

    get widgetSelectorDropdown() {
        return xpath.container + xpath.widgetSelector;
    }

    waitForContextPanelLoaded() {
        return this.waitForElementDisplayed(xpath.container, appConst.shortTimeout).catch(err => {
            throw new Error('Context Panel was not loaded in ' + err);
        });
    }

    async waitForContextPanelCleared() {
        try {
            let selector = xpath.container + "//div[@data-component='ArchiveContextPanel.Empty']";
            await this.waitForElementDisplayed(selector, appConst.shortTimeout);
        } catch (err) {
            await this.handleError('Context Panel should be cleared', 'err_archive_context_panel_cleared', err);
        }
    }
}

module.exports = ArchiveBrowseContextPanel;
