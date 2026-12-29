import React from 'react';
import { formatDate, slotLabel } from '../constants';

export default function ReadingTable({ readings, onEdit, onDelete, busy }) {
    if (!readings.length) return <div className="empty">No readings yet. Add a glucose reading to get started.</div>;
    return <div className="table-wrap">
        <table>
            <thead><tr><th scope="col">Date</th><th scope="col">Time slot</th><th scope="col">Glucose (mg/dl)</th>{onEdit && <th scope="col">Actions</th>}</tr></thead>
            <tbody>{readings.map(reading => <tr key={reading.id}>
                <td>{formatDate(reading.date)}</td><td>{slotLabel(reading.slot)}</td><td className="glucose">{reading.value}</td>
                {onEdit && <td><div className="table-actions"><button className="button secondary small" disabled={busy} onClick={() => onEdit(reading)}>Edit</button><button className="button danger small" disabled={busy} onClick={() => onDelete(reading)}>Delete</button></div></td>}
            </tr>)}</tbody>
        </table>
    </div>;
}
