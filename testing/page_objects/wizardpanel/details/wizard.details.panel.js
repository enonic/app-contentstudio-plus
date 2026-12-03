/**
 * Created on 30/07/2018.
 */
const BaseContextWindowPanel = require('../../details_panel/base.context.window.panel');
const {BUTTONS, TREE_GRID, DROPDOWN} = require('../../../libs/elements');
const appConst = require('../../../libs/app_const');

const xpath = {
    container: `//div[contains(@id,'ContentWizardPanel')]//div[@data-component='ContextPanelView']`,
    widgetItem: `//div[contains(@id,'ExtensionContentItemView')]`
};

class WizardDetailsPanel extends BaseContextWindowPanel {

    get widgetSelectorDropdown() {
        return xpath.container + DROPDOWN.WIDGET_COMBOBOX;
    }

    get widgetSelectorDropdownHandle() {
        return xpath.container + DROPDOWN.WIDGET_COMBOBOX + BUTTONS.buttonAriaLabel('Toggle');
    }

    async isContentInvalid() {
        let selector = xpath.container + xpath.widgetItem + TREE_GRID.CONTENT_LABEL_BLOCK;
        let attr = await this.getAttribute(selector, 'class');
        return await attr.includes('invalid');
    }

    async waitForDetailsPanelLoaded() {
        try {
            await this.getBrowser().waitUntil(async () => {
                let el = await this.findElement(xpath.container);
                let width = await this.getBrowser().getElementCSSValue(el.elementId, 'width');
                return getPanelWidth(width) > 150;
            }, {timeout: appConst.mediumTimeout, timeoutMsg: "Details Panel was not loaded in " + appConst.mediumTimeout});
        } catch (err) {
            await this.handleError('Details Panel was not loaded', 'err_details_panel_load', err);
        }
    }

    isDetailsPanelLoaded() {
        return this.getBrowser().waitUntil(() => {
            return this.findElement(xpath.container).then(el => {
                return this.getBrowser().getElementCSSValue(el.elementId, 'width');
            }).then(width => {
                console.log('width: ' + width);
                return getPanelWidth(width) > 0;
            });
        }, {timeout: appConst.shortTimeout}).catch(err => {
            console.log('Wizard details panel is not loaded' + err);
            return false;
        });
    }

    async openVersionHistory() {
        try {
            return await super.openVersionHistory();
        } catch (err) {
            //Workaround for issue with the empty selector:
            await this.saveScreenshot(appConst.generateRandomName("err_versions"));
            await this.refresh();
            await this.pause(4000);
            await super.openVersionHistory();
        }
    }

    async openDependencies() {
        try {
            return await super.openDependencies();
        } catch (err) {
            //Workaround for issue with the empty selector:
            await this.saveScreenshot(appConst.generateRandomName('err_dependencies'));
            await this.refresh();
            await this.pause(4000);
            await super.openDependencies();
        }
    }
}

function getPanelWidth(width) {
    return width.substring(0, width.indexOf('px'));
}

module.exports = WizardDetailsPanel;
