import { defineConfig, loadEnv } from 'vite';
import {chatHandler} from './server/chat.mjs';
export default defineConfig(({mode})=>({
  base:'./',
  plugins:[{name:'motion-chat',configureServer(server){
    server.middlewares.use('/api/motion', chatHandler({...loadEnv(mode,process.cwd(),''),...process.env}));
  }}]
}));
