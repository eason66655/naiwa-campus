const paths = {
  parcel: 'M2 7 12 2l10 5v11l-10 5-10-5zM2 7l10 5 10-5M12 12v11M7 4.5l10 5v4',
  drop: 'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2ZM9 15q0 3 3 3',
  clinic: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
  basket: 'M2 10h20l-3 11H5ZM6 10l4-7m8 7-4-7M9 14v3m6-3v3',
  bike: 'M6.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m15 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M2 13q2-4 8-2v5h3l4-6m2 7L16 5h-3M4 8h5',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  map: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
  sound: 'M3 9v6h4l5 4V5L7 9zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9v6h4l5 4V5L7 9zM16 10l6 6m0-6-6 6',
  expand: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  flag: 'M5 22V3m0 1c6-5 8 5 15 0v10c-7 5-9-5-15 0',
  pin: 'M12 22s8-7 8-12a8 8 0 0 0-16 0c0 5 8 12 8 12zM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  compass: 'M12 2 21 21 12 16 3 21Z',
  talk: 'M5 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4zM7 11h.2M12 11h.2M17 11h.2',
  school: 'M1 9 12 3 23 9 12 15ZM5 12v5q7 5 14 0v-5M22 10v7',
  meal: 'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-6 3-4 11h4',
  spark: 'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9ZM20 2v4M18 4h4',
  star: 'm12 2 3 6.5 7 .9-5.2 5 .9 7.1L12 18l-6.2 3.5 1-7.1-5-5 7.1-.9z',
  home: 'M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10',
  run: 'M13 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 11l3-4 5 1 3 4h4M13 8l-3 6 5 2 2 5M10 14l-3 5H3',
  pause: 'M8 5v14M16 5v14',
  close: 'M6 6l12 12M18 6 6 18',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  check: 'M4 12l5 5L20 6',
  sunset: 'M2 18h20M4 21h16M7 15a5 5 0 0 1 10 0M12 2v5m-2-2 2 2 2-2M3 8l2 2m14 0 2-2M2 15h2m16 0h2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  rain: 'M7 16H5a4 4 0 0 1 0-8 7 7 0 0 1 13 1 4 4 0 0 1 0 7M11 14l-2 5m6-5-2 6m5-1-1 3',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
  door: 'M4 21V4h13v17M2 21h20M13 12h.1',
}
export function icon(name, size = 18) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (name === 'pause' ? 4 : 2) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
