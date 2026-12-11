// The site's colours, copied from site/src/index.css (:root and .dark). Change them there and here together.
// React Native does not read oklch(), so the four colours the site gives that way are converted to hex.

const light = {
  background: '#ECEEF0',
  foreground: '#11161D',
  card: '#FFFFFF',
  cardForeground: '#11161D',
  popover: '#FFFFFF',
  popoverForeground: '#11161D',
  primary: '#11161D',
  primaryForeground: '#FFFFFF',
  secondary: '#DDE1E6',
  secondaryForeground: '#11161D',
  muted: '#DDE1E6',
  mutedForeground: '#56606E',
  accent: '#DDE1E6',
  accentForeground: '#11161D',
  destructive: '#E7000B', // oklch(0.577 0.245 27.325)
  border: '#D3D8DE',
  input: '#D3D8DE',
  ring: '#56606E',

  // A sign plate, which gives a reading. The wall changes with the theme; the plates barely do.
  plate: '#11161D',
  plateForeground: '#FFFFFF',
  plateQuiet: '#B9C0CA',
  plateTick: '#9AA3AF',
  plateRule: '#2A313B',
  now: '#FFFFFF',
  ink: '#11161D',

  // Crowd levels, relaxed to crowded: indexed by a place's CrowdLevel.rank, or by a train's Band.
  level0: '#2FD08C',
  level1: '#F0CD38',
  level2: '#FF9438',
  level3: '#FF4D5E',
  heat: '#1B3370', // oklch(0.34 0.11 265)
}

export type Palette = typeof light

const dark: Palette = {
  ...light,
  background: '#0B0E13',
  foreground: '#F2F4F7',
  card: '#12171E',
  cardForeground: '#F2F4F7',
  popover: '#12171E',
  popoverForeground: '#F2F4F7',
  primary: '#F2F4F7',
  primaryForeground: '#11161D',
  secondary: '#1C232D',
  secondaryForeground: '#F2F4F7',
  muted: '#1C232D',
  mutedForeground: '#9AA3AF',
  accent: '#232B36',
  accentForeground: '#F2F4F7',
  destructive: '#FF6467', // oklch(0.704 0.191 22.216)
  border: '#2A323D',
  input: '#2A323D',
  ring: '#9AA3AF',
  plate: '#1C232D',
  plateRule: '#36404D',
  heat: '#F7C243', // oklch(0.84 0.15 85)
}

export const COLORS: Record<'light' | 'dark', Palette> = { light, dark }

/** The four level colours in order, for anything indexed by rank or band. */
export const levelColors = (palette: Palette) => [palette.level0, palette.level1, palette.level2, palette.level3]
