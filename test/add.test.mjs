// 登记流程的校验逻辑（不落盘）
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDraft, slugify } from '../bin/add.mjs';
import { loadData } from '../lib/vocab.mjs';

const data = loadData();
const base = {
  category: 'effect',
  canonical: 'Zebra striping',
  zh: '斑马纹',
  oneLine: '表格隔行用不同底色。',
  aliases: '一行深一行浅, alternating rows',
  css: 'tbody tr:nth-child(even) { background: rgb(0 0 0 / 0.03); }',
  tailwind: '[&>tbody>tr:nth-child(even)]:bg-black/3',
  notFor: '行数很少时反而更乱。',
};

test('slugify 生成合法 id', () => {
  assert.equal(slugify('Masked fade (edge fade)'), 'masked-fade'); // 括号里的别名不进 id
  assert.equal(slugify('Focus ring (`:focus-visible`)'), 'focus-ring');
  assert.equal(slugify('斑马纹'), '');
});

test('合法草稿通过', () => {
  const { term, errors } = validateDraft({ ...base, id: 'zebra-striping' }, data);
  assert.deepEqual(errors, []);
  assert.equal(term.aliases.length, 2);
  assert.equal(term.zh, '斑马纹');
});

test('重复 id / 非法分类 / 缺必填会被拦', () => {
  const { errors } = validateDraft({ ...base, id: 'glassmorphism' }, data);
  assert.ok(errors.some((e) => e.includes('已存在')));
  assert.ok(validateDraft({ ...base, id: 'x-1', category: 'nope' }, data).errors.some((e) => e.includes('分类非法')));
  assert.ok(validateDraft({ id: 'x-2', category: 'effect' }, data).errors.length >= 2);
});

test('悬空 confusedWith 报错，别名冲突只警告', () => {
  const r1 = validateDraft({ ...base, id: 'zebra-1', confusedWith: [{ id: 'nope', note: 'x' }] }, data);
  assert.ok(r1.errors.some((e) => e.includes('不存在')));
  const r2 = validateDraft({ ...base, id: 'zebra-2', aliases: '磨砂玻璃' }, data);
  assert.ok(r2.warnings.some((w) => w.includes('已属于')));
  assert.deepEqual(r2.errors, []);
});
