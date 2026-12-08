import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCommand} from '../src/command.mjs';

test('Pages plays common Korean repeat requests without a backend', async () => {
  for (const command of ['잽 두번 보여줘', '잽을 두 번 보여줘', '잽 2번 보여 줘']) {
    assert.deepEqual(await resolveCommand(command), {ids:['jab','jab'], mode:'fallback'});
  }
  assert.deepEqual((await resolveCommand('잽 두 번 후 오른손 훅 보여줘')).ids, ['jab','jab','hook-right']);
});
test('the eight-clip limit also applies after expansion', async () => {
  assert.equal((await resolveCommand('잽 8번')).ids.length,8);
  for(const command of ['잽 8번 후 잽','잽 9번','잽 0번','점프 두번 보여줘'])
    assert.deepEqual((await resolveCommand(command)).ids,[]);
});
