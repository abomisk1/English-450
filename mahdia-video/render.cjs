// الاستخدام: node render.js <outDir> [fps=30] [worker=0] [workers=1] [times...]
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const [out, fps='30', w='0', nw='1', ...times] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await pg.goto('file://' + path.join(__dirname, 'index.html'));
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(async () => { for (const wt of [400,700,900]) { await document.fonts.load(`${wt} 40px Cairo`, 'مشروع 123'); } });
  if (times.length) {
    for (const t of times) { await pg.evaluate(t => render(t), +t); await pg.screenshot({ path: `${out}/t${t}.png` }); }
  } else {
    const N = 48 * +fps;
    for (let i = +w; i < N; i += +nw) {
      await pg.evaluate(t => render(t), i / +fps);
      await pg.screenshot({ path: `${out}/f${String(i).padStart(5,'0')}.png` });
    }
  }
  await b.close();
})();
