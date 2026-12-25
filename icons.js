const paths = {
 laundry:'M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM6.5 5.5h.01M10 5.5h.01M15 5.5h2.5M17 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM7.2 14q2.4-2 4.8 0t4.8 0',
 pin:'M20 10c0 5-6 10-8 12C10 20 4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 mail:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM3 6l9 7 9-7',
 phone:'M6.5 2.5c1-.2 1.6.1 2 .9l1.6 4c.3.8 0 1.4-.7 2l-1.6 1.3a14 14 0 0 0 5.7 5.6l1.2-1.5c.6-.7 1.3-1 2.1-.7l3.9 1.6q1.2.5.9 2c-.3 2.7-2 4.1-4.7 3.8C9.6 20.7 3.1 14.3 2.5 7c-.2-2.6 1.4-4.2 4-4.5Z',
 calendar:'M6 4h12q3 0 3 3v11q0 3-3 3H6q-3 0-3-3V7q0-3 3-3ZM7.5 2v4M16.5 2v4M3 9h18M7.5 13h3M7.5 17h6',
 people:'M13.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2.5 20a7.5 6 0 0 1 15 0M16.8 4.3a3.3 3.3 0 0 1 0 6.2M18.5 14.5q3 1.4 3 5.5',
 bed:'M2 19v-7q0-2 2-2h16q2 0 2 2v7M2 17h20M4 10V6q0-2 2-2h12q2 0 2 2v4M7 10V8h4v2M13 10V8h4v2',
 expand:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',
 area:'M8 3H4Q3 3 3 4v4M16 3h4q1 0 1 1v4M3 16v4q0 1 1 1h4M21 16v4q0 1-1 1h-4M7 17 17 7M7 13v4h4M13 7h4v4',
 up:'M5 11l7-7 7 7M12 4v16',
 plane:'M21.3 2.7c-1-1-2.7-.5-3.8.6l-5 5L4 6 2 8l7 4-4.1 5.1-2.1-.4-1 1L5 19l1.3 3.2 1-1-.4-2.1L12 15l4 7 2-2-2.3-8.5 5-5c1.1-1.1 1.6-2.8.6-3.8Z',
 down:'m6 9 6 6 6-6', search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5M12 7.8v.4',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',
 gallery:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 5 5 3-3 5 5M17 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
 sun:'M12 1v22M1 12h22M4 4l16 16M20 4 4 20',
 parking:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.5 17.5v-11h3.8a3.5 3.5 0 0 1 0 7H9.5',
 bell:'M2 19h20M4 16h16a8 8 0 0 0-16 0ZM10 5h4M12 5v3M7.4 13Q8 11.6 10 11',
 pot:'M4 9h16v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM4 12H1M20 12h3M5 6h14M10 6V3h4v3',
 wifi:'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6.4 6.4 0 0 1 8 0M12 20h.01',
 bag:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M3 12q9 3 18 0M12 13v2',
 car:'M3 18V12L6 6q.4-1 2-1h8q1.6 0 2 1l3 6v6H3ZM3 11h18M6 14.5h2M16 14.5h2M5 18v2M19 18v2M2 9h2M20 9h2',
 check:'m4 12 5 5L20 6', close:'M6 6l12 12M6 18 18 6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 menu:'M3 6h18M3 12h18M3 18h18',
 steam:'M3 13h18l-2 6a2 2 0 0 1-2 1.5H7A2 2 0 0 1 5 19ZM7 10C4 7 10 6 7 3M12 10c-3-3 3-4 0-7M17 10c-3-3 3-4 0-7',
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16M15 5v16',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1'
};
function icon(key) {
 return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[key]+'"/></svg>';
}
document.querySelectorAll('[data-i]').forEach(node=>node.innerHTML=icon(node.dataset.i));
