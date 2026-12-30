import { useEffect, useState } from 'react';
import { request } from '../api';

// Fetch only the resource used by the active view. A response from a
// cancelled date, page or view can never replace the current result.
export default function useJournalData(path, token, revision, onExpired) {
    const key = path + '#' + revision;
    const [result, setResult] = useState({ key: '', data: null, error: '' });

    useEffect(() => {
        const controller = new AbortController();
        request(path, { token, signal: controller.signal })
            .then(data => {
                if (!controller.signal.aborted) setResult({ key, data, error: '' });
            })
            .catch(error => {
                if (controller.signal.aborted) return;
                if (error.status === 401) {
                    onExpired('Your session expired. Please sign in again.');
                } else {
                    setResult({ key, data: null, error: error.message });
                }
            });
        return () => controller.abort();
    }, [path, token, key, onExpired]);

    const current = result.key === key;
    return {
        data: current ? result.data : null,
        error: current ? result.error : '',
        loading: !current
    };
}
