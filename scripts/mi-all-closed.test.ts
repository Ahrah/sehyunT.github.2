/** 세연님 12/19 결정: 모든 면접 타임 마감. 모든 타임이 '마감'이고 일반 신청·대기 신청을 모두 받지 않습니다. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  EMPTY_FORM,
  allSlots,
  areAllSlotsClosed,
  isSlotBookingClosed,
  publicSlots,
  setExtraSlots,
  summarize,
  type MiForm,
} from '../src/lib/mockInterview';
import { mockSubmit } from '../src/lib/mockInterviewApi';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const code = fs.readFileSync(path.join(__dirname, '../apps-script/mock-interview/Code.gs'), 'utf-8');
const sandbox: { module: { exports: Record<string, any> }; console: Console } = { module: { exports: {} }, console };
vm.runInNewContext(code, sandbox);
const gs = sandbox.module.exports;
const T = (s: string) => Date.parse(`${s}+09:00`);

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
};

assert.equal(areAllSlotsClosed(), true, '기본값은 전체 마감');
assert.equal(gs.MI.ALL_CLOSED, true, 'Apps Script 도 전체 마감');
setExtraSlots(['2026-12-26 15:00']);
gs.MI.EXTRA_SLOTS = ['2026-12-26 15:00'];

// 12/19 처럼 아직 24시간 전 마감이 오지 않은 시각에도 모든 타임이 마감
const now = T('2026-12-19T09:00:00');
const slots = publicSlots(summarize([], now));
assert.equal(slots.length, 13);
assert.ok(slots.every((s) => s.closed), '모든 타임이 마감');
const gsSlots = JSON.parse(JSON.stringify(gs.mi_publicSlots(gs.mi_summarize([], now))));
assert.deepEqual(gsSlots, slots, 'GS·TS 공개 타임 일치');
assert.ok(gsSlots.every((s: any) => s.closed), 'GS 도 모든 타임이 마감');
for (const s of allSlots()) assert.equal(isSlotBookingClosed(s.date, s.time, T('2026-11-10T10:00:00')), true);

const good: MiForm = {
  ...EMPTY_FORM,
  studentName: '홍길동',
  school: '○○외고',
  track: '일반전형',
  phone: '010-1234-5678',
  consentPrivacy: true,
  consentVideo: true,
  consentPhoto: true,
};
for (const [date, time] of [['2026-12-20', '16:00'], ['2026-12-20', '17:00'], ['2026-12-20', '18:00'], ['2026-12-19', '16:00'], ['2026-12-12', '16:00']] as const) {
  const res = mockSubmit({ ...good, slots: [{ date, time }] }, now);
  assert.equal(res.ok, false, `${date} ${time} 신청은 받지 않음`);
  assert.match(res.ok ? '' : res.error, /신청이 마감되었습니다/);
}
assert.equal(store.size, 0, '마감된 신청은 저장하지 않음');

console.log('✅ all slots closed (12/19) tests passed');
