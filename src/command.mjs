export const aliases = {
  jab:['왼손잽','잽'], cross:['오른손스트레이트','스트레이트','크로스'],
  'hook-left':['왼손훅','왼훅'], 'hook-right':['오른손훅','오른훅'],
  'upper-left':['왼손어퍼컷'], 'upper-right':['오른손어퍼컷'],
  'middle-left':['왼발미들킥'], 'middle-right':['오른발미들킥'],
  'low-left':['왼발로우킥'], 'low-right':['오른발로우킥']
};
export function validIds(ids) {
  return Array.isArray(ids) && ids.length > 0 && ids.length <= 8 &&
    ids.every(id => typeof id === 'string' && Object.hasOwn(aliases,id));
}
export async function resolveCommand(input, infer) {
  const empty = {ids:[], mode:'fallback'};
  if(typeof input !== 'string' || !input.trim() || input.length > 200) return empty;
  const parts = input.trim().split(/그리고|다음|이어서|후|→|->|,/);
  const ids = parts.map(part => {
    const name = part.replace(/\s+/g,'').toLowerCase();
    return Object.keys(aliases).find(id => id === name || aliases[id].includes(name));
  });
  if(parts.length > 8) return empty;
  if(parts.length > 1 && ids.some(Boolean) && ids.some(id=>!id)) return empty;
  if(infer) {
    try {
      const candidate = await infer(input);
      if(validIds(candidate?.ids) && (!validIds(ids) || ids.join(',') === candidate.ids.join(',')))
        return {ids:candidate.ids, mode:'llm'};
    } catch { /* A failed provider still permits exact clip selection. */ }
  }
  return validIds(ids) ? {ids, mode:'fallback'} : empty;
}
