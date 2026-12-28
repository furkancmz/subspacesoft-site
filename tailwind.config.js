/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: ['./src/**/*.html'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
                display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                obsidian: { 950: '#050507', 900: '#0B0C10', 850: '#111319', 800: '#161922', 700: '#222633' },
                crisp: { 50: '#FAFAFC', 100: '#F2F3F7' },
            },
        },
    },
};
