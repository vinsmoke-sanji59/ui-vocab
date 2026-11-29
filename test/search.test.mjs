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

test('拼音检索：全拼 / 音节前缀 / 首字母 / 多音字', () => {
  assert.equal(top('mosha'), 'glassmorphism');
  assert.equal(top('moshaboli'), 'glassmorphism');
  assert.equal(top('msbl'), 'glassmorphism');
  assert.equal(top('boli'), 'glassmorphism');
  assert.equal(top('xidingdaohang'), 'sticky-header');
  assert.equal(top('saoguang'), 'shimmer');
  assert.equal(top('tanchuang'), 'modal-dialog'); // 弹 dan|tan 多音字
});

test('拼音不制造噪音：短拉丁查询只认词首', () => {
  const ids = search(data, 'gg').map((r) => r.term.id);
  assert.ok(!ids.includes('stagger'), 'gg 不该命中 stagger（词中匹配）');
  assert.ok(search(data, 'tab')[0].term.id === 'tabs', 'tab 应优先命中 tabs');
});

test('框架映射：结构合法且可查', () => {
  const withEquiv = data.terms.filter((t) => t.equiv);
  assert.ok(withEquiv.length >= 25, `只有 ${withEquiv.length} 条带 equiv`);
  for (const t of withEquiv) {
    for (const [k, v] of Object.entries(t.equiv)) {
      assert.ok(['native', 'shadcn', 'antd', 'element'].includes(k), `${t.id}: 未知框架 ${k}`);
      assert.ok(v === null || (typeof v === 'string' && v.length), `${t.id}.${k} 值非法`);
    }
  }
  assert.equal(findById(data, 'modal-dialog').equiv.antd, 'Modal');
});

test('整句描述：默认空手（不错配），--fuzzy 才给候选', () => {
  assert.equal(search(data, '那个卡片鼠标移上去有一圈光跟着走').length, 0);
  const fuzzy = search(data, '卡片上有点颗粒感', { fuzzy: true });
  assert.equal(fuzzy[0]?.term.id, 'noise-texture');
});

test('整句里完整包含别名时可以直接命中', () => {
  assert.equal(top('我要一个从右边滑出来的编辑面板'), 'drawer');
});

test('整句 fuzzy 覆盖率抽样（不低于 80%）', () => {
  const cases = [
    ['列表滚到底部提示还能继续滚', 'scroll-shadow'],
    ['标题上面那行很小的字', 'eyebrow'],
    ['数字要等宽不然表格会抖', 'tabular-nums'],
    ['文字超过两行就加省略号', 'line-clamp'],
    ['加载的时候先显示灰色占位块', 'skeleton'],
    ['背景有一团一团的彩色光', 'aurora-glow'],
    ['按钮不能点的时候要灰掉', 'disabled'],
    ['左边列表右边详情各自滚动', 'split-view'],
    ['卡片能横着滑一张一张停住', 'scroll-snap-carousel'],
    ['数据还没有的时候显示个提示', 'empty-state'],
    ['鼠标移上去出现纯文字说明', 'tooltip'],
    ['底部升起半屏选操作的面板', 'sheet'],
    ['让元素突破容器宽度顶到屏幕边', 'full-bleed'],
  ];
  const hits = cases.filter(([q, exp]) => search(data, q, { fuzzy: true, limit: 3 }).some((r) => r.term.id === exp)).length;
  assert.ok(hits / cases.length >= 0.8, `整句 top3 命中 ${hits}/${cases.length}`);
});
