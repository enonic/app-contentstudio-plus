/**
 * Created on 05/08/2020.
 */
const appConst = require('../../../libs/app_const');
const BaseLayersWidget = require('../../details_panel/base.layers.widget')

const xpath = {
    widget: "//div[@data-component='ContentBrowseWidget']//div[contains(@id,'LayersExtensionItemView')]",
    widgetItemView: "//div[@data-component='ContentBrowseWidget']//div[contains(@id,'LayersExtensionItemView')]",
};

class BrowseLayersWidget extends BaseLayersWidget {

    get layersWidget() {
        return xpath.widget;
    }

    get widgetItemView() {
        return xpath.widgetItemView;
    }
}

module.exports = BrowseLayersWidget;


