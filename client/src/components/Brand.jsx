import React from 'react';

export default function Brand() {
    return <div className="brand">
        <span className="brand-mark" aria-hidden="true">
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none">
                <path d="M12 3C10 6.6 5.5 10.4 5.5 15a6.5 6.5 0 1 0 13 0C18.5 10.4 14 6.6 12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
                <path d="M9 15h2l1.2-2.5 1.3 4 1.1-1.5H16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        </span>
        <span>sweety<span className="brand-dot">.</span><small>GLUCOSE JOURNAL</small></span>
    </div>;
}
