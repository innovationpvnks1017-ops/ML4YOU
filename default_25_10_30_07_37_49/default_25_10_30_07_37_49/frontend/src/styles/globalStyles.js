import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f5faff;
    margin: 0;
    padding: 0;
    color: #0a3d62;
  }

  h1, h2, h3, h4, h5, h6 {
    margin-top: 0;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    font-family: inherit;
  }

  /* Animated cards example */
  .animated-card {
    background: linear-gradient(270deg, #74b9ff, #a29bfe, #74b9ff);
    background-size: 600% 600%;
    animation: gradientShift 15s ease infinite;
    border-radius: 12px;
    color: white;
    padding: 1rem;
    box-shadow: 0 8px 15px rgba(0,0,0,0.1);
  }

  @keyframes gradientShift {
    0% {background-position: 0% 50%;}
    50% {background-position: 100% 50%;}
    100% {background-position: 0% 50%;}
  }
`;

export default GlobalStyles;
