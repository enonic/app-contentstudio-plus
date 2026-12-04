export function withParams(url: string, params: Record<string, string | number>): string {
    const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
    return `${url}?${query.toString()}`;
}
