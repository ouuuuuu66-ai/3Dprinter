import { defineConfig } from 'vite';
const base=process.env.GITHUB_PAGES==='true'?'/3Dprinter/notification-center-p3/':'/';
export default defineConfig({base,build:{outDir:'site',emptyOutDir:true},plugins:[{
 name:'prototype-pages-assets',enforce:'pre',
 transform(code,id){if(base==='/'||id.includes('node_modules')||!id.replaceAll('\\','/').includes('/src/')||!/\.[jt]sx?$/.test(id))return;
 return code.replaceAll('"/assets/','"'+base+'assets/').replaceAll("'/assets/","'"+base+'assets/');}
}]});
