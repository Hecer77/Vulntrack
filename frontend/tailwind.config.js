/** @type {import('tailwindcss').Config} */
export default {
  content: [
      ".index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        soc:{
          bg:'#060B10',
          card:'#0D161F',
          cardDark:'#080E14',
          border:'#162330',
          borderHover:'#23394D',
          cyan:'#00F2FE',
          cyanGlow:'rgba(0,242,254,0.15)',
          emerald:'#005999',
          rose:'#FF3366',
          amber:'#FFB800'
        }
      },
      fontFamily:{
        mono:['JetBrains Mono'],


      }
    },
  },
  plugins: [],
}

