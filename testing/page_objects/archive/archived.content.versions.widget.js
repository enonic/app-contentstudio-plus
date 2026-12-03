/**
 * Created on 08.12.2021
 */
const BaseVersionsWidget = require('../details_panel/base.versions.widget');
const appConst = require('../../libs/app_const');

const XPATH = {
    // The Archive renders the versions list in its own container, without the 'VersionsWidget' wrapper of Content Studio
    widget: "//div[@data-component='ArchiveVersionsWidget']",
    versionsListItem: "//div[@data-component='VersionsListItem']",
    versionsListItemByHeader: header => `//div[@data-component='VersionsListItem' and descendant::span[contains(.,'${header}')]]`,
};

class ArchivedContentVersionsWidget extends BaseVersionsWidget {

    get extensionView() {
        return XPATH.widget;
    }

    get versionsWidget() {
        return XPATH.widget;
    }

    get versionItems() {
        return XPATH.widget + XPATH.versionsListItem;
    }

    // Version items with the 'Archived' header
    get archivedItems() {
        return XPATH.widget + XPATH.versionsListItemByHeader(appConst.VERSIONS_ITEM_HEADER.ARCHIVED);
    }

    async waitForArchivedItemDisplayed() {
        try {
            return await this.waitForElementDisplayed(this.archivedItems, appConst.mediumTimeout);
        } catch (err) {
            await this.handleError(`Versions Widget - 'Archived' item should be displayed`, 'err_archived_version_item', err);
        }
    }

    // A content can be archived and restored several times, so there can be several 'Archived' items
    async countArchivedItems() {
        let items = await this.findElements(this.archivedItems);
        return items.length;
    }
    // Version items with the 'Restored' header
    get restoredItems() {
        return XPATH.widget + XPATH.versionsListItemByHeader(appConst.VERSIONS_ITEM_HEADER.RESTORED);
    }

    // A content can be archived and restored several times, so there can be several 'Restored' items
    async countRestoredItems() {
        let items = await this.findElements(this.restoredItems);
        return items.length;
    }
}

module.exports = ArchivedContentVersionsWidget;
