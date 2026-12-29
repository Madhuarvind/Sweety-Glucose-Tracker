export const slots = [
    { key: 'morning', label: 'Morning (fasting)', short: 'Morning', time: 'Before breakfast' },
    { key: 'breakfast', label: 'After breakfast', short: 'Breakfast', time: 'After breakfast' },
    { key: 'lunch', label: 'After lunch', short: 'Lunch', time: 'After lunch' },
    { key: 'dinner', label: 'After dinner', short: 'Dinner', time: 'After dinner' }
];

export const slotLabel = key => slots.find(slot => slot.key === key)?.label || key;
export function formatDate(date) {
    if (!date) return '—';
    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
    }).format(new Date(date + 'T00:00:00Z'));
}
