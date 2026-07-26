const { chromium } = require('C:/Users/raiha/AppData/Local/Temp/node_modules/playwright');

const SHOTS = 'C:/Users/raiha/AppData/Local/Temp';

(async () => {
  // GPU flags so WebGL actually initializes in the headless shell
  const browser = await chromium.launch({
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });

  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);

  // --- Login screen ---
  console.log('LOGIN VISIBLE:', await page.locator('text=Welcome back').isVisible());
  await page.screenshot({ path: `${SHOTS}/01-login.png` });

  await page.fill('input[type=email]', 'raihanrimon853@gmail.com');
  await page.fill('input[type=password]', 'wrongpass');
  await page.click('button[type=submit]');
  await page.waitForTimeout(1500);
  console.log('BAD PASSWORD REJECTED:', await page.locator('text=/Incorrect email or password/').isVisible());

  await page.fill('input[type=password]', '2002');
  await page.click('button[type=submit]');
  await page.waitForTimeout(8000);

  console.log('H1:', (await page.locator('h1').innerText()).replace(/\n/g, ' '));
  console.log('LIVE BADGE:', await page.locator('text=/Live · syncing|Connecting/').first().innerText());
  console.log('CANVAS:', await page.locator('canvas').count());
  console.log('JOB CARDS:', await page.locator('article').count());
  console.log('SHOWING:', await page.locator('text=/Showing .* of .* applications/').first().innerText());

  const painted = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    if (!c) return 'no canvas';
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'no webgl';
    const px = new Uint8Array(4 * c.width * c.height);
    gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let lit = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] || px[i + 1] || px[i + 2]) lit++;
    return `${c.width}x${c.height}, lit ${lit}`;
  });
  console.log('WEBGL:', painted);
  await page.screenshot({ path: `${SHOTS}/02-dashboard.png` });

  // --- Monthly view ---
  await page.click('button:has-text("By month")');
  await page.waitForTimeout(1800);
  console.log('MONTH GROUPS:', await page.locator('button[aria-expanded]').count());
  console.log('MONTH SAMPLE:', (await page.locator('button[aria-expanded]').first().innerText()).replace(/\n/g, ' | '));
  await page.screenshot({ path: `${SHOTS}/03-months.png` });

  // --- Employer interest view ---
  await page.click('button:has-text("Interest")');
  await page.waitForTimeout(1800);
  const body = await page.locator('body').innerText();
  console.log('INTEREST TILES: viewed=', (body.match(/Viewed your profile\s*(\d+)/) || [])[1],
              ' shortlisted=', (body.match(/Shortlisted you\s*(\d+)/) || [])[1]);
  console.log('SHORTLIST BADGES:', await page.locator('text=Shortlisted').count());
  await page.screenshot({ path: `${SHOTS}/04-interest.png` });

  // --- Search + filter ---
  await page.click('button:has-text("Cards")');
  await page.waitForTimeout(800);
  await page.fill('input[placeholder*="Search"]', 'developer');
  await page.waitForTimeout(1200);
  console.log('AFTER SEARCH:', await page.locator('text=/Showing .* of .*/').first().innerText());
  await page.fill('input[placeholder*="Search"]', '');
  await page.waitForTimeout(600);

  await page.locator('button:has-text("Interview")').first().click();
  await page.waitForTimeout(1200);
  console.log('AFTER INTERVIEW FILTER:', await page.locator('text=/Showing .* of .*/').first().innerText());
  await page.locator('button:has-text("Total")').first().click();
  await page.waitForTimeout(800);

  // --- Responsiveness ---
  for (const [label, w, h] of [['MOBILE', 390, 844], ['TABLET', 820, 1180], ['SMALL', 320, 720]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(1800);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    console.log(`${label} (${w}px) H-OVERFLOW:`, overflow);

    if (label === 'MOBILE') {
      await page.screenshot({ path: `${SHOTS}/05-mobile.png` });
      for (const [tab, shot] of [['By month', '06-mobile-months'], ['Interest', '07-mobile-interest']]) {
        await page.click(`button:has-text("${tab}")`);
        await page.waitForTimeout(1500);
        const o = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        console.log(`MOBILE ${tab} H-OVERFLOW:`, o);
        await page.screenshot({ path: `${SHOTS}/${shot}.png` });
      }
      await page.click('button:has-text("Cards")');
      await page.waitForTimeout(800);
    }
  }

  // --- Sign out persistence ---
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1200);
  await page.click('button:has-text("Sign out")');
  await page.waitForTimeout(1800);
  console.log('BACK TO LOGIN:', await page.locator('text=Welcome back').isVisible());

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  console.log('STILL LOGGED OUT AFTER RELOAD:', await page.locator('text=Welcome back').isVisible());

  console.log('CONSOLE ERRORS:', errors.length ? errors.slice(0, 8) : 'none');
  await browser.close();
})();
