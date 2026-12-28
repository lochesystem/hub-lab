const paths = {
  play: 'M3 2h5v3h5v3h4v4h-4v3H8v3H3z',
  gear: 'M8 0h4v3h3V2h3v4h-2v2h4v4h-4v2h2v4h-3v-1h-3v3H8v-3H5v1H2v-4h2v-2H0V8h4V6H2V2h3v1h3zm0 7v1H7v4h1v1h4v-1h1V8h-1V7z',
  pad: 'M3 4h14v2h2v5h1v6h-4v-2h-2v-2H6v2H4v2H0v-6h1V6h2zm1 3v2H2v1h2v2h2v-2h2V9H6V7zm9 3v2h2v-2zm2-3v2h2V7z',
  info: 'M5 0h10v2h3v3h2v10h-2v3h-3v2H5v-2H2v-3H0V5h2V2h3zm4 4v3h2V4zm-1 5v2h1v3H8v2h5v-2h-2V9z',
  back: 'M8 2h3v4H8v2h11v4H8v2h3v4H8v-2H5v-2H3v-2H1V8h2V6h2V4h3z',
  lab: 'M6 0h8v2h-1v5l6 9v3H1v-3l6-9V2H6zm3 2v6l-2 3h6l-2-3V2z',
  book: 'M0 2h8v2h4V2h8v15h-7v2H7v-2H0zM3 5v9h5V5zm9 0v9h5V5z',
  restart: 'M4 3h3V1h8v2h3v3H9V5H6v2H4v6h3v2h6v-2h2v-3h4v5h-3v3H6v-2H3v-2H1V6h3z',
  home: 'M0 9h2V7h2V5h3V3h2V1h2v2h2v2h3v2h2v2h2v2h-3v8h-5v-6H8v6H3v-8H0z',
};
export const icon = (k) =>
  k
    ? '<svg class="ico" viewBox="0 0 20 20" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="' +
      paths[k] +
      '"/></svg>'
    : '';
const map = {
  H: ['1100011', '1100011', '1100011', '1111111', '1100011', '1100011', '1100011'],
  U: ['1100011', '1100011', '1100011', '1100011', '1100011', '1100011', '0111110'],
  B: ['1111110', '1100011', '1100011', '1111110', '1100011', '1100011', '1111110'],
  L: ['1100000', '1100000', '1100000', '1100000', '1100000', '1100000', '1111111'],
  A: ['0111110', '1100011', '1100011', '1111111', '1100011', '1100011', '1100011'],
};
export function logo() {
  let out = '<svg class="logo" aria-label="Hub Lab" viewBox="0 0 49 7" shape-rendering="crispEdges">';
  [...'HUBLAB'].forEach((ch, i) =>
    map[ch].forEach((row, y) =>
      [...row].forEach((bit, x) => {
        if (bit === '1')
          out +=
            '<rect width="1" height="1" x="' +
            (x + i * 8 + (i > 2 ? 2 : 0)) +
            '" y="' +
            y +
            '" fill="' +
            (i < 3 ? '#fff3d6' : '#ff9549') +
            '"/>';
      })
    )
  );
  return out + '</svg>';
}
