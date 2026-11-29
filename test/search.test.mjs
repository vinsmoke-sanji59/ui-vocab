// 检索行为回归测试：npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, search, findById } from '../lib/vocab.mjs';

const data = loadData();
const top = (q, opts) => search(data, q, opts)[0]?.term.id;

test('中文口语 → 术语', () => {
  assert.equal(top('磨砂玻璃'), 'glassmorphism');
  assert.equal(top('毛玻璃'), 'glassmorphism');
  assert.equal(top('瀑布流'), 'masonry');
  assert.equal(top('吸顶导航'), 'sticky-header');
  assert.equal(top('数字对齐'), 'tabular-nums');
});

test('口语/错词 → 正确归口', () => {
  assert.equal(top('popup'), 'modal-dialog');
  assert.equal(top('弹框'), 'modal-dialog');
  assert.equal(top('那个从下面滑上来的'), 'sheet');
});

test('英文与多词查询', () => {
  assert.equal(top('glass'), 'glassmorphism');
  assert.equal(top('glass tailwind'), 'glassmorphism'); // 带修饰词退化为 OR
  assert.equal(top('ease-out'), 'ease-out-enter');
});

test('没命中时返回空而不是瞎猜', () => {
  assert.equal(search(data, '量子纠缠布局').length, 0);
});

test('结果按分数排序且带类别', () => {
  const r = search(data, '渐隐');
  assert.ok(r.length >= 1);
  assert.ok(r[0].score >= r[r.length - 1].score);
  assert.ok(data.categories[r[0].term.category]);
});

test('数据完整性：每条都有落地信息或明确豁免', () => {
  for (const t of data.terms) {
    assert.ok(t.id && t.canonical && t.oneLine, `${t.id} 缺字段`);
    assert.ok(data.categories[t.category], `${t.id} 分类非法`);
    assert.ok(findById(data, t.id), `${t.id} 查不回来`);
  }
});
