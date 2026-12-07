export type PreviewMode = {
    key: string;
    name: string;
    title: string;
    description: string;
    iconUrl: string;
    url: string;
    /** The mode takes part in the automatic mode. */
    auto: boolean;
};

export type PreviewView =
    | {kind: 'empty'}
    | {kind: 'frame'; url: string; mediaType: string; requestId: number}
    | {kind: 'message'; messages: string[]};

export type PreviewData = {
    messages?: string[];
    redirect?: string;
};
