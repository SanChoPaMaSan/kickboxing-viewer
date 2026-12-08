import test from 'node:test';
import assert from 'node:assert/strict';
import { techniques } from '../src/motion';
import { resolveCommand, aliases } from '../src/command.mjs';

test('catalog matches available animation clips', () => {
  assert.deepEqual(Object.keys(aliases).sort(), techniques.map(t=>t.id).sort());
});
test('offline parser preserves side, order and duplicate clips', async () => {
  assert.deepEqual(await resolveCommand('왼손 잽 후 오른손 훅 다음 잽'), {ids:['jab','hook-right','jab'],mode:'fallback'});
});
test('valid model result supports natural language', async () => {
  assert.deepEqual(await resolveCommand('잽을 두 번 보여줘', async()=>({ids:['jab','jab']})), {ids:['jab','jab'],mode:'llm'});
});
test('unknown ids, invalid JSON shape and network errors fall back atomically', async () => {
  for(const infer of [async()=>({ids:['cross','unknown']}),async()=>null,async()=>{throw Error();}])
    assert.deepEqual(await resolveCommand('잽',infer),{ids:['jab'],mode:'fallback'});
});
test('ambiguous or unsupported offline input never plays a partial sequence', async () => {
  for(const input of ['훅','잽 후 점프','', '잽'.repeat(201), Array(9).fill('잽').join(' 후 ')])
    assert.deepEqual((await resolveCommand(input)).ids,[]);
});
