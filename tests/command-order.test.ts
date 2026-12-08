import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCommand} from '../src/command.mjs';
test('explicit clip names override a model that reverses the sequence', async()=>{
  const result=await resolveCommand('왼손 잽 후 오른손 훅',async()=>({ids:['hook-right','jab']}));
  assert.deepEqual(result,{ids:['jab','hook-right'],mode:'fallback'});
});
