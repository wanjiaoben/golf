import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = new URL('../', import.meta.url);
const source = fs.readFileSync(new URL('assets/ui-language-resolver.js', root), 'utf8');
const {resolveUiLanguage:resolve, normalizeUiLanguage:normalize} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const data = JSON.parse(fs.readFileSync(new URL('content/first-stage.json', root),'utf8'));
const routes = ['', 'courses/', 'short-course/', 'practice/', 'shops/', 'lessons/'];
test('existing shared resolver remains unchanged', () => {
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'), 'af8302397a6bbccee845d1755e3a63a19524095c2b4ddd3de31132de70508e28');
});
test('language priority, mapping, six-language extension and storage failure', () => {
 const storage = {getItem:()=> 'zh-TW'};
 assert.equal(resolve({storage,url:'https://example.com/?lang=ja',languages:['en'],allowSix:true}),'zh-tw');
 assert.equal(resolve({storage:null,url:'https://example.com/?ui=ja',languages:['zh'],allowSix:true}),'ja');
 for (const tag of ['zh-TW','ZH-hant-HK','zh-HK','zh-MO-x']) assert.equal(normalize(tag),'zh-tw');
 for (const tag of ['zh','ZH-CN-x','zh-Hans','zh-SG']) assert.equal(normalize(tag),'zh');
 for (const tag of ['ja','ko','th','fr','de','en-US']) assert.equal(normalize(tag),'en');
 for (const tag of ['ja','ko','th']) assert.equal(normalize(tag,{allowSix:true}),tag);
 assert.equal(resolve({storage:null,url:'https://example.com/',languages:['fr','zh']}),'en');
 assert.equal(resolve({storage:{getItem(){throw Error('denied')}},url:'https://example.com/?lang=ko',languages:['en'],allowSix:true}),'ko');
});
test('seven European languages follow the same priority and leave the first six as before', async () => {
 const golf = fs.readFileSync(new URL('assets/golf-languages.js', root), 'utf8').replace('./ui-language-resolver.js', 'data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
 const {resolveGolfLanguage:pick, setGolfLanguage:save, GOLF_LANGUAGES} = await import('data:text/javascript;base64,' + Buffer.from(golf).toString('base64'));
 assert.deepEqual([...GOLF_LANGUAGES].sort(), [...data.locales].sort());
 const url='https://example.com/';
 for (const [tag,want] of [['de-AT','de'],['fr-CA','fr'],['es-419','es'],['it','it'],['pt-BR','pt'],['nl-BE','nl'],['da-DK','da'],['zh-TW','zh-tw'],['zh-CN','zh'],['ja-JP','ja'],['ko-KR','ko'],['th','th'],['en-GB','en'],['sv','en']]) assert.equal(pick({storage:null,url,languages:[tag]}),want,tag);
 assert.equal(pick({storage:{getItem:()=>'fr'},url:url+'?lang=ja',languages:['en']}),'fr');
 assert.equal(pick({storage:{getItem:()=>'ja'},url:url+'?lang=fr',languages:['de']}),'ja');
 assert.equal(pick({storage:null,url:url+'?ui=da',languages:['zh']}),'da');
 assert.equal(pick({storage:null,url:url+'?lang=ko',languages:['de']}),'ko');
 assert.equal(pick({storage:{getItem(){throw Error('denied')}},url,languages:['nl']}),'nl');
 const kept={}; const storage={setItem:(k,v)=>{kept[k]=v}};
 assert.equal(save('de',{storage}),'de'); assert.equal(kept.bjt_ui_lang,'de');
 assert.equal(save('zh-tw',{storage}),'zh-tw'); assert.equal(kept.bjt_ui_lang,'zh-tw');
});
test('one resolver, no direct browser-language reads elsewhere', () => {
 const js = fs.readFileSync(new URL('assets/site.js',root),'utf8');
 assert.match(js,/import.*golf-languages/);
 assert.match(fs.readFileSync(new URL('assets/golf-languages.js',root),'utf8'),/import.*ui-language-resolver/);
 assert.doesNotMatch(js,/navigator\.languages?|getItem\(/);
 for (const r of routes) assert.doesNotMatch(fs.readFileSync(new URL(r+'index.html',root),'utf8'),/navigator\.languages?|localStorage/);
});
test('all thirteen locales are complete; no placeholder, fake purchase or WeChat links; all local references exist', () => {
 assert.equal(data.sourceLocale,'zh');
 for (const [key,values] of Object.entries(data.strings)) for (const l of data.locales) assert.ok(values[l]?.trim(),`${key}:${l}`);
 for (const r of routes) {
  const html=fs.readFileSync(new URL(r+'index.html',root),'utf8');
  assert.doesNotMatch(html,/placeholder|weixin:|wechat|Amazon|Buy PDF|Get the Guide|Coral Links|<img\b/i);
  assert.match(html,/href="https:\/\/wa.me\/817089523968"/);
  assert.match(html,/href="mailto:info@nice.okinawa"/);
  assert.match(html,/reserve.accordiagolf.com\/golfCourse\/okinawa\/palmhills\/detail/);
  assert.match(html,/www.belle-co.com\/belbeach\//);
  for(const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
   if (/^(https?:|mailto:)/.test(match[1])) continue;
   assert.ok(fs.existsSync(new URL(r+match[1],root)),`${r} ${match[1]}`);
  }
  for(const match of html.matchAll(/<[^>]+data-en="[^>]+>/g)) for(const attr of ['zh','zhtw','en','ja','ko','th','de','fr','es','it','pt','nl','da']) assert.match(match[0],new RegExp('data-'+attr+'="[^"]+"'));
 }
});
test('the service block is on the home page only, between preparation and contact, without prices', () => {
 const keys=['servicesTitle','serviceBooking','servicePlayAlong','serviceCoach','servicesContact'];
 const home=fs.readFileSync(new URL('index.html',root),'utf8');
 assert.ok(home.indexOf('id="services"')>home.indexOf('id="courses"') && home.indexOf('id="services"')<home.indexOf('id="contact"'));
 for(const k of keys){assert.ok(home.includes(data.strings[k].en.replaceAll("'",'&#x27;')),k); for(const l of data.locales) assert.doesNotMatch(data.strings[k][l],/[¥$€]|\d/,`${k}:${l}`);}
 for(const r of routes.slice(1)) assert.doesNotMatch(fs.readFileSync(new URL(r+'index.html',root),'utf8'),/id="services"/);
});
test('Muse-1224-GOLF2 through-play article: thirteen languages, four official sources, contact only, linked from home', () => {
 const html=fs.readFileSync(new URL('through-play/index.html',root),'utf8');
 for (const k of ['tpTitle','tp1','tp10','tpSourcesHead','tpSource1','tpSource4','tpNote']) for (const l of data.locales) assert.ok(data.strings[k]?.[l]?.trim(),`${k}:${l}`);
 for (const u of ['accordiagolf.com/special/throughplay/','hoshinoresorts.com/en/hotels/risonarekohamajima/sp/golf/','shigira.com/en/golf','accordiagolf.com/en/grand/southernlinks/information.php']) assert.ok(html.includes(u),u);
 assert.match(html,/href="https:\/\/wa.me\/817089523968"/);
 assert.match(html,/href="mailto:info@nice.okinawa"/);
 assert.doesNotMatch(html,/[¥￥]|\bJPY\b|円|weixin:|wechat|placeholder/i);
 assert.match(fs.readFileSync(new URL('index.html',root),'utf8'),/href="through-play\/index.html"/);
});
