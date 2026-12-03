/**
 * Created on 30/07/2018.
 */
const BaseVersionsWidget = require('../../details_panel/base.versions.widget');
const xpath = {
    widget: "//div[contains(@id,'ContentWizardPanel')]//div[contains(@id,'VersionHistoryView')]",
    versionsList: "//ul[contains(@id,'VersionHistoryList')]",
    versionItem: "//li[contains(@class,'version-list-item') and child::div[not(contains(@class,'publish-action'))]]",
    publishActionItems: "//li[contains(@class,'version-list-item')and child::div[contains(@class,'publish-action')]]",
};

class WizardVersionsWidget extends BaseVersionsWidget {
    constructor() {
        super();
        this._parentElement = "//div[contains(@id,'ContentWizardPanel')]";
    }

    //Gets items with all headers - Edited, Sorted, Marked as Ready,Created...

    get versionsWidget() {
        return xpath.widget;
    }

    get versionItems() {
        return this.versionsWidget + xpath.versionsList + xpath.versionItem;
    }
}

module.exports = WizardVersionsWidget;
