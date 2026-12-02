// Identidade do filme da hero da julIA. Cores medidas nos prints do app.
import '@fontsource/dm-sans/300.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';

export const brand = {
  name: 'julIA',
  // Fundo e superfícies do app
  bg: '#0B231D',
  bgDeep: '#071A15',
  card: '#10302A',
  inner: '#123A31',
  chip: '#1D453C',
  line: 'rgba(127, 224, 186, 0.16)',
  lineSoft: 'rgba(244, 247, 245, 0.08)',
  // Acentos
  mint: '#7FE0BA',
  mintDeep: '#35C08B',
  emerald: '#41B487',
  gold: '#B8A488',
  goldLight: '#D9C8AA',
  // Texto
  txt: '#F4F7F5',
  txt2: '#A9C5B9',
  txt3: '#6F9084',
  ink: '#0B231D',
  // Cena clara (virada)
  cream: '#F3EFE7',
  creamMint: '#DDF3E6',
  fonts: {
    display: '"DM Sans", system-ui, sans-serif',
    mono: '"IBM Plex Mono", monospace',
    serif: '"Cormorant Garamond", serif',
  },
  // Margens de composição em 1920x1080
  safe: {side: 120, top: 84, bottom: 84},
};

// O vídeo só começa a renderizar quando estas fontes estiverem prontas.
export const FONT_LOADS = [
  '300 100px "DM Sans"',
  '400 100px "DM Sans"',
  '500 100px "DM Sans"',
  '600 100px "DM Sans"',
  '700 100px "DM Sans"',
  '400 30px "IBM Plex Mono"',
  '500 30px "IBM Plex Mono"',
  'italic 400 100px "Cormorant Garamond"',
  'italic 500 100px "Cormorant Garamond"',
];
