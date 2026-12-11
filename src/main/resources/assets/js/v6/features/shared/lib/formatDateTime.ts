import {formatDate, pad} from '@enonic/ui-utils';

export const formatTime = (date: Date): string =>
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

export const formatDateTime = (date: Date): string => `${formatDate(date)} ${formatTime(date)}`;
