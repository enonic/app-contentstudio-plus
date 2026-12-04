import {LegacyElement} from '../../../../../shared/LegacyElement';
import {ArchivePreviewPanel} from './ArchivePreviewPanel';

export class ArchivePreviewElement extends LegacyElement<typeof ArchivePreviewPanel> {
    constructor() {
        super({}, ArchivePreviewPanel);
    }
}
