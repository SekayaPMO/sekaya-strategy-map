// Builds index.html from src/ + data/strategy.json + site.config.json.  Usage: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const js = rd('src/app.js'), css = rd('src/app.css');
const HEAD = '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>خريطة استراتيجية سقاية</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">\n';
if (/<\/script/i.test(js) || js.includes('<!--')) throw new Error('src/app.js must not contain </script or <!--');
if (!js.includes(HEAD.replace(/\n/g, '\\n'))) throw new Error('HEAD in build.mjs differs from the one in src/app.js');
const doc = JSON.parse(rd('data/strategy.json'));
const cfg = JSON.parse(rd('site.config.json'));
const enc = v => JSON.stringify(v).replace(/</g, '\\u003c');
const html = '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n' + HEAD +
  '<meta name="description" content="خريطة استراتيجية سقاية: الأهداف والمؤشرات والمبادرات، مع اقتراح التعديلات واعتمادها">\n' +
  '<style id="css">' + css + '</style>\n</head>\n<body>\n<div id="app"></div>\n' +
  '<script type="application/json" id="cfg">' + enc({ api: cfg.api || '' }) + '</script>\n' +
  '<script type="application/json" id="data">' + enc(doc) + '</script>\n' +
  '<script id="js">' + js + '</script>\n</body>\n</html>\n';
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
fs.writeFileSync(path.join(ROOT, 'data/version.json'), JSON.stringify({ rev: doc.rev || 0 }) + '\n');
console.log(`index.html: ${Buffer.byteLength(html)} bytes · النسخة ${doc.rev || 0}`);
