import {EyeOff} from 'lucide-react';
import type {ReactElement} from 'react';

const ARCHIVE_PREVIEW_MESSAGE_NAME = 'ArchivePreviewMessage';

export type ArchivePreviewMessageProps = {
    messages: string[];
    showIcon?: boolean;
};

export const ArchivePreviewMessage = ({messages, showIcon = false}: ArchivePreviewMessageProps): ReactElement => (
    <div
        data-component={ARCHIVE_PREVIEW_MESSAGE_NAME}
        className="flex flex-col gap-2.5 size-full items-center justify-center text-center text-xl bg-surface-primary"
    >
        {showIcon && (
            <div className="text-main size-6 shrink-0 m-2.75">
                <EyeOff strokeWidth={1.5} aria-hidden />
            </div>
        )}
        <div className="w-full">
            {messages.map((message) => (
                <span key={message} className="block text-subtle font-normal leading-normal">{message}</span>
            ))}
        </div>
    </div>
);

ArchivePreviewMessage.displayName = ARCHIVE_PREVIEW_MESSAGE_NAME;
