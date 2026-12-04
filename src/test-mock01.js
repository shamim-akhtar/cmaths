// Headless check for the Mock Test 1 page: offline load, maths, every answer check, every extra and three widths.
// Usage: node test-mock01.js <built file> [screenshot folder]
const { chromium } = require('playwright');
const path = require('path');
const file = process.argv[2], shots = process.argv[3];
let fails = 0, passes = 0;
function ok(c, msg) { if (c) passes++; else { fails++; console.log('FAIL', msg); } }

(async () => {
  const browser = await chromium.launch();
  for (const w of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await page.goto('file://' + path.resolve(file));
    await page.waitForFunction(() => window.MathJax && MathJax.startup && MathJax.startup.promise);
    await page.evaluate(() => MathJax.startup.promise);
    await page.click('#oneBtn');
    await page.click('#openAll');
    await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
    await page.waitForTimeout(1500);
    ok(errs.length === 0, w + ' errors: ' + errs.join(' | '));
    ok(await page.locator('mjx-merror').count() === 0, w + ' MathJax errors');
    const open = await page.evaluate(() => [...document.querySelectorAll('.solbody')].every(b => !b.hidden));
    ok(open, w + ' solutions open');

    if (w === 1440) {
      // right answers
      const right = {
        0: ['16', '-12', '-11'], 1: ['-5', '9', '3'], 2: ['10.7'],
        3: ['3', '2', '-4'], 4: ['5.39'], 5: ['-9'],
        6: ['2', '-4'],
        7: ['2', '-3', '3'], 8: ['3', '1', '2'], 9: ['59.1'], 10: ['0.802', '0.267', '0.535'],
        11: ['-2', '-7', '11', '6'], 12: ['-3', '-3', '-5', '23', '12', '-2'],
        13: ['-2', '3'], 14: ['1/2', '-1/2', '-1/3', '0.667'],
        15: ['5'], 16: ['-4/5', '-3/5', '1', '7/5', '0.8', '-1', '1', '1', '-1'], 17: ['2', '-1', '3'],
        18: ['380'], 19: ['100']
      };
      const n = await page.locator('.ck').count();
      ok(n === 20, 'number of checks ' + n);
      for (let i = 0; i < n; i++) {
        const ck = page.locator('.ck').nth(i), ins = ck.locator('input.ci');
        const vals = right[i];
        ok(await ins.count() === vals.length, 'check ' + i + ' boxes');
        for (let k = 0; k < vals.length; k++) await ins.nth(k).fill(vals[k]);
        await ck.locator('.ckbtn').click();
        const t = await ck.locator('.vfb').textContent();
        ok(t === 'Correct.', 'check ' + i + ' right answer gives ' + t);
        await ins.nth(0).fill('999');
        await ck.locator('.ckbtn').click();
        ok((await ck.locator('.vfb').textContent()).startsWith('Not yet'), 'check ' + i + ' wrong answer');
      }
      // extras
      await page.fill('#q1p', '3'); await page.locator('#q1p').dispatchEvent('input');
      await page.fill('#q1q', '-2'); await page.locator('#q1q').dispatchEvent('input');
      ok((await page.textContent('#q1out')).includes('This is part (a)'), 'q1 explorer');
      await page.fill('#q2k', '-9'); await page.locator('#q2k').dispatchEvent('input');
      ok((await page.textContent('#q2out')).includes('collinear when k = −9'), 'q2 explorer');
      await page.fill('#q3t', '2'); await page.locator('#q3t').dispatchEvent('input');
      ok((await page.textContent('#q3out')).includes('orthogonal.'), 'q3 explorer');
      ok((await page.textContent('#q4out')).includes('59.1°'), 'q4 explorer');
      await page.locator('#q5AB button.cb').nth(3).click();
      ok((await page.textContent('#q5out')).includes('= 23'), 'q5 explorer');
      await page.fill('#q6x', '3'); await page.locator('#q6x').dispatchEvent('input');
      ok((await page.textContent('#q6out')).includes('no inverse'), 'q6 explorer det 0');
      await page.fill('#q6x', '4'); await page.locator('#q6x').dispatchEvent('input');
      ok((await page.textContent('#q6out')).includes('1/2'), 'q6 explorer inverse');
      await page.locator('#q7A button.cb').nth(1).click();
      ok((await page.textContent('#q7out')).includes('cofactor is 7'), 'q7 single cofactor');
      await page.click('#q7all'); await page.click('#q7adj'); await page.click('#q7inv');
      ok((await page.textContent('#q7out2')).includes('x = 2, y = −1, z = 3'), 'q7 solve');
      ok((await page.textContent('#q8out')).includes('$380') && (await page.textContent('#q8out')).includes('$100'), 'q8 explorer');
      ok(errs.length === 0, 'errors after interaction: ' + errs.join(' | '));
    }
    // overflow
    const wide = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('section.station').forEach(s => { if (s.scrollWidth > s.clientWidth + 2) out.push(s.id + ' ' + s.scrollWidth + '>' + s.clientWidth); });
      if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push('page ' + document.documentElement.scrollWidth);
      return out;
    });
    ok(wide.length === 0, w + ' overflow ' + wide.join(', '));
    if (shots) {
      await page.screenshot({ path: shots + '/all-' + w + '.png', fullPage: true });
    }
    await page.close();
  }
  if (shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto('file://' + path.resolve(file));
    await page.evaluate(() => MathJax.startup.promise);
    await page.waitForTimeout(800);
    await page.screenshot({ path: shots + '/p1.png' });
    for (const s of [2, 8]) {
      await page.click('.clock a[href="#s' + s + '"]');
      await page.waitForTimeout(500);
      await page.locator('#s' + s + ' .soltog').click();
      await page.evaluate(s => document.querySelectorAll('#s' + s + ' details').forEach(d => d.open = true), s);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: shots + '/s' + s + '.png', fullPage: true });
    }
    await page.close();
  }
  await browser.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
