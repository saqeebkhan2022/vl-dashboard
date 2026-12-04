import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({plugins:[tailwindcss()],esbuild:{jsx:'automatic'},server:{host:'localhost',port:3001}});
