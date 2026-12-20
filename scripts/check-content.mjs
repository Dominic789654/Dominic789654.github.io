#!/usr/bin/env node
// Offline regression checks for curated homepage content. No network or publication.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

async function loadModule(path) {
  const js = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}
const { selectedPublications, preprints, fullPublications, TOPIC_OF, tracks, trackOf, venueOf } = await loadModule('src/components/publicationData.ts');
const { publicationCategory, summarizePublications } = await loadModule('src/components/publicationStats.ts');
const { indexBibliography } = await loadModule('src/components/bibliography.ts');
const bib = read('public/publications.bib');
const paper = (id) => fullPublications.find((entry) => entry.id === id);

test('publication tracks do not inflate main-conference counts', () => {
  const cases = {
    'ICLR 2026': 'Main conferences',
    'ICLR 2025 Blog Track': 'Blog tracks',
    'NeurIPS 2025 Multi-Turn Interactions in Large Language Models Workshop': 'Workshops',
    'FinNLP 2026 (EMNLP Workshop), Poster': 'Workshops',
    'ALVR 2026 Workshop': 'Workshops',
    'EMNLP 2026 Main, Poster': 'Main conferences',
    'ACL 2026 Findings': 'Findings',
    'EMNLP Findings 2024': 'Findings',
    'Technical Report, 2026 (arXiv)': 'Technical reports',
    'ACM Transactions on Intelligent Systems and Technology, 2025': 'Journals',
    'arXiv preprint': 'Preprints',
    'New unclassified venue': 'Other',
  };
  for (const [venue, category] of Object.entries(cases)) assert.equal(publicationCategory(venue), category, venue);
});

test('stats count the full list once, excluding the earlier Macaron Preview', () => {
  const stats = summarizePublications(fullPublications);
  assert.equal(stats.reduce((total, group) => total + group.count, 0), fullPublications.length - 1);
  assert.equal(stats.find((group) => group.category === 'Technical reports').count, 1);
  const main = new Map(stats.find((group) => group.category === 'Main conferences').venues);
  assert.equal(main.get('ICLR'), 3);
  assert.equal(main.get('NeurIPS'), 5);
  assert.equal(stats.some((group) => group.category === 'Other'), false);
});

test('list IDs are unique, preprints are synchronized, and all grouped entries have a topic', () => {
  for (const list of [selectedPublications, preprints, fullPublications]) {
    assert.equal(new Set(list.map((entry) => entry.id)).size, list.length);
  }
  for (const entry of preprints) assert.deepEqual(entry, paper(entry.id));
  for (const entry of [...preprints, ...fullPublications]) assert.ok(TOPIC_OF[entry.id], `${entry.id}: ${entry.title}`);
});

test('selected papers remain accepted first/co-first authored work', () => {
  for (const entry of selectedPublications) {
    const before = entry.authors.split('Xiang Liu')[0];
    assert.ok(before === '' || (entry.authors.includes('Xiang Liu*') && before.split(', ').filter(Boolean).every((author) => author.endsWith('*'))), entry.title);
    assert.ok(!['Preprints', 'Technical reports', 'Other'].includes(publicationCategory(entry.venue)), entry.title);
  }
});

test('CAFES, Probing Values, and the full Macaron report match verified sources', () => {
  const cafes = fullPublications.find((entry) => entry.title.startsWith('CAFES:'));
  assert.equal(cafes.venue, 'ALVR 2026 Workshop');
  assert.ok(cafes.authors.includes('Huiyu Zhou'));
  assert.equal(cafes.links.paper, 'https://aclanthology.org/2026.alvr-main.10/');
  assert.equal(preprints.some((entry) => entry.id === cafes.id), false);
  assert.equal(paper(50).venue, 'ACL 2026 Findings');
  assert.equal(paper(50).links.paper, 'https://aclanthology.org/2026.findings-acl.1715/');
  assert.equal(paper(49).links.paper, 'https://arxiv.org/abs/2608.09819');
  assert.equal(paper(45).isPreview, true);
  for (const identifier of ['2026.alvr-main.10', '2026.findings-acl.1715', '2608.09819']) assert.ok(bib.includes(identifier));
  assert.ok(bib.includes('Huiyu'));
});

test('NestedKV, CondenseVLM, and EVOQUANT preserve their main/workshop distinctions', () => {
  for (const id of [46, 47]) assert.equal(paper(id).venue, 'EMNLP 2026 Main, Poster');
  assert.equal(paper(48).venue, 'FinNLP 2026 (EMNLP Workshop), Poster');
});

test('KnowContext is a single ICLR 2027 collaboration with the accepted forum and author order', () => {
  const item = paper(52);
  assert.equal(item.shortName, 'KnowContext');
  assert.equal(item.title, 'Enhancing Knowledge Injection with Surrounding Backgrounds in Continual Training LLMs');
  assert.equal(item.venue, 'ICLR 2027');
  assert.equal(publicationCategory(item.venue), 'Main conferences');
  assert.equal(trackOf(item).slug, 'training');
  assert.equal(item.authors, 'Zichen Tang, Zhenheng Tang, Yifan Hou, Peijie Dong, Xiang Liu, Shaohuai Shi, Xiaowen Chu, Bo Li');
  assert.equal(item.links.paper, 'https://openreview.net/forum?id=mgffGRI0Yj');
  assert.equal(fullPublications.filter(p => p.title === item.title || p.links.paper === item.links.paper).length, 1);
  assert.ok(!selectedPublications.includes(item) && !preprints.includes(item));
  const entry = indexBibliography(bib, fullPublications).get(item.id);
  assert.equal(entry.year, 2027);
  assert.match(entry.bib, /^@inproceedings\{tang2027knowcontext,/);
  assert.ok(entry.bib.includes(item.links.paper));
  assert.ok(entry.bib.includes(item.authors.split(', ').join(' and ')));
  const news = read('src/components/News.tsx');
  assert.match(news, /date: "Dec 2026"[\s\S]*?knowContext\.shortName[\s\S]*?knowContext\.venue/);
});

test('SPU stays a locked co-first preprint and is not selected', () => {
  const spu = paper(51);
  assert.equal(spu.title, 'Science Prediction Universe');
  assert.equal(spu.venue, 'arXiv preprint');
  assert.equal(spu.authors, 'Zengji Tu*, Xiang Liu*, Jiarui Sun, Ruoyu Wu, Zhihui Qi, Chengda Wu, Yutao Zhou, Bo Yang, Ziyan Zhang, Jialong Wu, Liang Chen, Kuan Li, et al.');
  assert.deepEqual(preprints[0], spu);
  assert.equal(fullPublications[0], spu);
  assert.equal(selectedPublications.some((entry) => entry.id === 51), false);
  assert.equal(TOPIC_OF[51], 'Evaluation & Benchmarks');
  assert.deepEqual(spu.links, {
    paper: 'https://arxiv.org/abs/2611.15049',
    code: 'https://github.com/UniPat-AI/SPU',
    project: 'https://spu.unipat.ai',
    dataset: 'https://huggingface.co/datasets/UnipatAI/SPU',
    blog: 'https://unipat.ai/blog/SciencePredictionUniverse',
    x: 'https://x.com/Dominicliu12/status/2121113245989933177',
  });
  assert.equal((bib.match(/@misc\{spu2026,/g) || []).length, 1);
  assert.equal((bib.match(/eprint\s*=\s*\{2611\.15049\}/g) || []).length, 1);
  assert.match(bib, /% LOCK[^\n]*\n@misc\{spu2026,/);
  assert.ok(bib.includes('primaryClass  = {cs.AI}'));
  assert.ok(bib.includes('Yaokai Fu'));
  assert.ok(bib.includes('note          = {Project page: https://spu.unipat.ai}'));
  const copy = ['News', 'About', 'Header', 'FeaturedPapers', 'Research', 'Experience', 'Publications']
    .map((name) => read(`src/components/${name}.tsx`))
    .join('\n');
  assert.match(copy, /Science Prediction Universe \(SPU\) is now on arXiv/);
  assert.doesNotMatch(copy, /0\.486|0\.525|task-adjusted/);
});

test('one AGI vision remains, experience uses years, and dated news is newest-first', () => {
  const copy = ['Header', 'About', 'Research'].map((name) => read(`src/components/${name}.tsx`)).join('\n');
  assert.equal((copy.match(/accelerating the arrival of AGI/g) ?? []).length, 1);
  const experience = read('src/components/Experience.tsx');
  for (const match of experience.matchAll(/period: "([^"]+)"/g)) assert.match(match[1], /^\d{4}(?:–(?:\d{4}|Present))?$/);
  assert.match(experience, /organization:\s*"UniPat AI"[^}]*"Research Intern\. Co-first author/);
  assert.doesNotMatch(copy + experience + read('src/components/News.tsx'), /Algorithm\s+Research\s+Intern/i);
  const news = read('src/components/News.tsx');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const dates = [...news.matchAll(/date: "([A-Za-z]{3}) (\d{4})"/g)].map(([, month, year]) => Number(year) * 12 + months.indexOf(month));
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a));
});

console.log('Verified publication summary:', JSON.stringify(summarizePublications(fullPublications)));

test('bilingual blog preserves routes, shared-prefill thesis and execution boundaries', () => {
  for (const suffix of ['', '.zh']) {
    const page = read(`public/blog/serving-diffadapt-via-decision-apis${suffix}.html`);
    assert.match(page, /Free Lunch/);
    assert.match(page, /noncausal_full_attention/);
    assert.match(page, /id="evaluation"/);
    assert.equal((page.match(/<h1>/g) || []).length, 1);
    assert.equal((page.match(/<figure /g) || []).length, 3);
    const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const match of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), `Missing anchor ${match[1]}`);
    for (const match of page.matchAll(/(?:src|href)="\.\/([^"?#]+)(?:\?[^"#]*)?"/g)) {
      assert.ok(fs.existsSync(new URL(`../public/blog/${match[1]}`, import.meta.url)), `Missing local asset ${match[1]}`);
    }
    for (const match of page.matchAll(/<img\b[^>]*>/g)) {
      assert.match(match[0], /alt="[^"]+"/);
      assert.match(match[0], /width="\d+"/);
      assert.match(match[0], /height="\d+"/);
    }
  }
  const english = read('public/blog/serving-diffadapt-via-decision-apis.html');
  assert.match(english, /complete request needed to make the decision/);
  assert.match(english, /Hold the readout mode, decision rule, and prompt tokenization fixed/);
  assert.match(english, /not an already-implemented atomic route/);
  assert.match(english, /cold and warm caches/);
  assert.doesNotMatch(english, /22\.4%|user message, etc/);
});

const citationJs = ts.transpileModule(read('src/contexts/citationUtils.ts'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { parseSnapshot, sampleAge, SCHOLAR_ID } = await import(`data:text/javascript;base64,${Buffer.from(citationJs).toString('base64')}`);

test('Scholar dates roll over at midnight in Shanghai and reject invalid dates', () => {
  assert.equal(sampleAge('2026-10-22', Date.parse('2026-10-24T15:59:59Z')), 2);
  assert.equal(sampleAge('2026-10-22', Date.parse('2026-10-24T16:00:00Z')), 3);
  assert.ok(Number.isNaN(sampleAge('2026-02-30')));
});

test('Scholar rejects malformed snapshots and keeps the highest count for duplicate titles', () => {
  const record = { author_id: SCHOLAR_ID, date: '2024-01-01', total_citations: 15, h_index: 2,
    papers: [{ title: 'Paper', citations: 12 }, { title: 'Paper', citations: 3 }] };
  const sample = parseSnapshot(record);
  assert.equal(sample.paperCitations.get('paper'), 12);
  assert.equal(sample.date, record.date);
  for (const patch of [{ date: '2099-12-01' }, { date: 'April 1' }, { author_id: 'other' },
    { papers: [] }, { total_citations: -1 }, { h_index: 0 }, { h_index: 25 }, { papers: [null, null] }]) {
    assert.equal(parseSnapshot({ ...record, ...patch }), null);
  }
});

test('SPU uses the project hero, the official banner and a separate original figure', () => {
  const feature = read('src/components/FeaturedPapers.tsx');
  assert.match(feature, /id="spu"/);
  assert.match(feature, /spu-hero\.webp/);
  assert.match(feature, /spu-banner\.webp/);
  assert.match(feature, /selected\.figure/);
  assert.match(read('src/components/About.tsx'), /href="#spu"/);
  for (const name of ['spu-hero.webp', 'spu-banner.webp', 'spu.png']) {
    assert.ok(fs.statSync(new URL(`../src/assets/images/papers/${name}`, import.meta.url)).size > 0);
  }
});

test('the map, venue filters and bibliography use the same unique paper IDs', () => {
  const index = indexBibliography(bib, fullPublications);
  const papers = fullPublications.filter(p => !p.isPreview);
  assert.equal(index.size, papers.length);
  assert.equal(new Set([...index.values()].map(r => r.bib)).size, papers.length);
  for (const p of papers) {
    const entry = index.get(p.id);
    assert.ok(entry, p.title);
    assert.ok(entry.year >= 2023 && entry.year < 2100);
    assert.ok(tracks.includes(trackOf(p)));
    assert.ok(venueOf(p));
    assert.ok(bib.includes(entry.bib));
  }
  assert.ok(!index.has(45));
  assert.match(index.get(51).bib, /^@misc\{spu2026,/);
  assert.match(index.get(43).bib, /^@inproceedings\{lei2026deltamem,/);
  assert.equal(venueOf(paper(48)), 'FinNLP');
  assert.equal(trackOf(paper(51)).slug, 'science');
  for (const p of [...selectedPublications, ...preprints]) assert.equal(p, paper(p.id));
});

test('production homepage mounts directly at root, embeds sanitized landscapes, and preserves repo assets', () => {
  const app = read('src/App.tsx');
  assert.doesNotMatch(app, /#lab\//);
  assert.match(read('index.html'), /<title>Xiang Liu/);
  assert.doesNotMatch(read('index.html'), /Motion Lab/);
  assert.doesNotMatch(read('src/components/Footer.tsx'), /Motion Lab|#lab\//);
  for (const name of ['Experiments', 'Signature', 'Effects']) {
    const src = read(`src/lab/${name}.tsx`).replace(/<em>刘翔<\/em>/g, '');
    assert.doesNotMatch(src, /[\u4e00-\u9fff]/, `Unexpected Chinese UI text in src/lab/${name}.tsx`);
  }
  const interests = read('src/components/Interests.tsx');
  assert.doesNotMatch(interests, /life-pictures|localPreview/);
  for (const photo of [
    'brooklyn-sunset.webp',
    'la-jolla.webp',
    'erhai.webp',
    'pigeon-point.webp',
    'summer-ridges.webp',
    'bear-mountain.webp',
  ]) {
    assert.ok(interests.includes(photo), `Missing import for ${photo}`);
    const bytes = fs.readFileSync(new URL(`../src/assets/images/photos/${photo}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', photo);
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ', photo);
    assert.equal(bytes.readUInt32LE(16) + 20, bytes.length, `${photo} must be single-chunk VP8 with no metadata`);
  }
  assert.ok(fs.existsSync(new URL('../public/talks/interview-pitch.html', import.meta.url)));
});
