import {LegacyElement} from '../../../../../shared/LegacyElement';
import {ArchiveTreeList, type ArchiveTreeListProps} from './ArchiveTreeList';

export class ArchiveTreeListElement extends LegacyElement<typeof ArchiveTreeList, ArchiveTreeListProps> {
    constructor() {
        super({}, ArchiveTreeList);
    }
}
