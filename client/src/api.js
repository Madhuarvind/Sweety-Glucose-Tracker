export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

export async function request(path, { token, method = 'GET', body, signal } = {}) {
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response;
    try {
        response = await fetch('/api' + path, {
            method, headers, signal,
            ...(body !== undefined ? { body: JSON.stringify(body) } : {})
        });
    } catch (error) {
        if (error.name === 'AbortError') throw error;
        throw new ApiError('Could not connect to Sweety. Check your connection and try again.', 0);
    }
    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new ApiError(data?.message || 'Something went wrong. Please try again.', response.status);
    if (!data) throw new ApiError('The server returned an unexpected response.', 0);
    return data;
}
