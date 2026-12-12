import { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body,
  #root {
    min-height: 100%;
  }

  body {
    margin: 0;
    color: ${({ theme }) => theme.color.ink};
    background: ${({ theme }) => theme.color.paper};
    font-family: ${({ theme }) => theme.font.body};
    font-weight: 400;
  }

  button,
  input {
    font: inherit;
  }

  button {
    cursor: pointer;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  h1,
  h2,
  p {
    margin: 0;
  }
`
