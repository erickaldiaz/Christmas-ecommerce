export type AppTheme = {
  color: {
    ink: string
    muted: string
    paper: string
    promo: string
    line: string
    red: string
    redDark: string
    cream: string
    pine: string
    gold: string
    white: string
    danger: string
  }
  font: {
    display: string
    body: string
  }
  layout: {
    content: string
  }
}

export const theme: AppTheme = {
  color: {
    ink: '#2a2a2a',
    muted: '#8a8a8a',
    paper: '#ffffff',
    promo: '#e6e6e6',
    line: '#ececec',
    red: '#c8102e',
    redDark: '#9d0d24',
    cream: '#f7f1ea',
    pine: '#1f5c40',
    gold: '#c4a574',
    white: '#ffffff',
    danger: '#9d0d24',
  },
  font: {
    display: '"Great Vibes", cursive',
    body: '"Outfit", sans-serif',
  },
  layout: {
    content: '1120px',
  },
}
