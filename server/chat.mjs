import {aliases,resolveCommand} from '../src/command.mjs';

export function provider(env, request=fetch) {
  if(!env.FACTCHAT_API_KEY || !env.LLM_CHAT_URL || !env.LLM_MODEL) return undefined;
  return async input => {
    const url = new URL(env.LLM_CHAT_URL);
    if(url.protocol !== 'https:') throw Error('HTTPS endpoint required');
    const response = await request(url, {
      method:'POST', signal:AbortSignal.timeout(8000), redirect:'error',
      headers:{Authorization:'Bearer '+env.FACTCHAT_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:env.LLM_MODEL, messages:[
        {role:'system',content:'Select existing animation clips only. Return JSON {"ids":[...]} in requested order, with repetitions, maximum 8. If any clip or side is unclear or unsupported, return {"ids":[]}. Catalog: '+JSON.stringify(aliases)},
        {role:'user',content:input}
      ]})
    });
    if(!response.ok) throw Error('Provider unavailable');
    return JSON.parse((await response.json()).choices[0].message.content);
  };
}
export function chatHandler(env) {
  const infer = provider(env);
  let active = 0;
  return async (req,res) => {
    res.setHeader('Content-Type','application/json');
    res.setHeader('Cache-Control','no-store');
    if(req.method !== 'POST') {res.writeHead(405).end('{}'); return;}
    if(req.headers['content-type']?.split(';')[0] !== 'application/json') {res.writeHead(415).end('{}'); return;}
    if(active >= 4) {res.writeHead(429).end('{}'); return;}
    active++;
    try {
      const chunks = [];
      let bytes = 0;
      for await(const chunk of req) {
        bytes += chunk.length;
        if(bytes > 2048) {res.writeHead(413).end('{}'); return;}
        chunks.push(chunk);
      }
      const {text} = JSON.parse(Buffer.concat(chunks).toString());
      if(typeof text !== 'string' || !text.trim() || text.length > 200) {res.writeHead(400).end('{}'); return;}
      res.end(JSON.stringify(await resolveCommand(text,infer)));
    } catch {res.writeHead(400).end('{}');}
    finally {active--;}
  };
}
