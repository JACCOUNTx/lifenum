#!/usr/bin/env node
/**
 * Regenerates the four App Store screenshots for the 1.2.0 styling release.
 *
 *   npm run build
 *   npm run preview -- --port 4173 --strictPort
 *   node scripts/store-screenshots.mjs
 *
 * Three iPhone 6.7" (1290x2796) and one iPad 13" (2048x2732), captured from the
 * built app with mocked API responses. Wardrobe photos are generated flat-lay
 * illustrations; overwrite store/ios-screenshots/*.png with real garment photos
 * and re-run whenever you have them.
 */
import { chromium } from 'playwright';

const BASE = 'http://localhost:4173/';
const OUT = 'store/ios-screenshots';

const remoteConfig = {
  version: 1,
  notice: { enabled: false, text: {}, link: null },
  features: {},
  texts: {},
  links: { privacy: null, terms: null, support: null },
  updatedAt: null,
};

const user = {
  id: 'demo',
  email: 'appreview@marlleegroup.com',
  name: '小林',
  birthDate: '1990-01-01',
  role: 'member',
  membership: { active: true, status: 'active', currentPeriodEnd: 4102444800 },
};

const json = (body) => ({
  status: 200,
  contentType: 'application/json; charset=utf-8',
  body: JSON.stringify(body),
});

async function stub(context, wardrobe, journal) {
  await context.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/me') return route.fulfill(json({ user }));
    if (path === '/api/app-config') return route.fulfill(json(remoteConfig));
    if (path === '/api/config')
      return route.fulfill(json({ priceCents: 8800, currency: 'HKD', stripeConfigured: false }));
    if (path === '/api/daily') return route.fulfill(json({ entry: null }));
    return route.fulfill(json({ ok: true }));
  });
  await context.addInitScript(
    ({ wardrobe: items, journal: entries }) => {
      localStorage.setItem(
        'lifenum.profile',
        JSON.stringify({ name: '小林', birthDate: '1990-01-01' }),
      );
      localStorage.setItem('lifenum.locale', '"zh-TW"');
      localStorage.setItem('lifenum.wardrobe', JSON.stringify(items));
      localStorage.setItem('lifenum.journal', JSON.stringify(entries));
      localStorage.setItem(
        'lifenum.weather-manual',
        JSON.stringify({ tempC: 16, condition: 'drizzle' }),
      );
      localStorage.setItem('lifenum.occasion', '"meeting"');
    },
    { wardrobe, journal },
  );
}

/** Flat-lay garment illustrations drawn on canvas, returned as JPEG data URLs. */
async function buildWardrobe(page) {
  return page.evaluate(() => {
    const make = (draw, fill, shade) => {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      const bg = ctx.createLinearGradient(0, 0, 360, 360);
      bg.addColorStop(0, '#f4efe4');
      bg.addColorStop(1, '#e9e2d5');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 360, 360);
      ctx.save();
      ctx.translate(180, 190);
      ctx.fillStyle = fill;
      ctx.strokeStyle = shade;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      draw(ctx);
      ctx.restore();
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = '#000';
      for (let i = 0; i < 900; i += 1) {
        ctx.fillRect(Math.random() * 360, Math.random() * 360, 2, 2);
      }
      ctx.globalAlpha = 1;
      return canvas.toDataURL('image/jpeg', 0.82);
    };

    const tee = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(-70, -80);
      ctx.lineTo(-20, -95);
      ctx.quadraticCurveTo(0, -70, 20, -95);
      ctx.lineTo(70, -80);
      ctx.lineTo(100, -20);
      ctx.lineTo(70, -5);
      ctx.lineTo(62, 95);
      ctx.lineTo(-62, 95);
      ctx.lineTo(-70, -5);
      ctx.lineTo(-100, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-20, -95);
      ctx.quadraticCurveTo(0, -70, 20, -95);
      ctx.stroke();
    };

    const trousers = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(-60, -100);
      ctx.lineTo(60, -100);
      ctx.lineTo(48, 110);
      ctx.lineTo(8, 110);
      ctx.lineTo(0, -20);
      ctx.lineTo(-8, 110);
      ctx.lineTo(-48, 110);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-60, -100);
      ctx.lineTo(60, -100);
      ctx.stroke();
    };

    const coat = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(-55, -95);
      ctx.lineTo(-15, -112);
      ctx.lineTo(0, -95);
      ctx.lineTo(15, -112);
      ctx.lineTo(55, -95);
      ctx.lineTo(85, 115);
      ctx.lineTo(-85, 115);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-15, -112);
      ctx.lineTo(0, -60);
      ctx.lineTo(15, -112);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(0, 115);
      ctx.stroke();
    };

    const shoe = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(-90, 30);
      ctx.quadraticCurveTo(-90, -10, -30, -10);
      ctx.quadraticCurveTo(10, -10, 40, 25);
      ctx.quadraticCurveTo(80, 40, 90, 55);
      ctx.lineTo(90, 70);
      ctx.lineTo(-90, 70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    const scarf = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(-70, -60);
      ctx.quadraticCurveTo(0, -95, 70, -60);
      ctx.quadraticCurveTo(35, -10, 60, 80);
      ctx.quadraticCurveTo(0, 55, -60, 80);
      ctx.quadraticCurveTo(-35, -10, -70, -60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    return {
      top: make(tee, '#e8dcc3', '#c3b28c'),
      top2: make(tee, '#efe9df', '#c9c2b6'),
      bottom: make(trousers, '#6f4a2f', '#543522'),
      bottom2: make(trousers, '#22385c', '#16263f'),
      outer: make(coat, '#b98a52', '#8d6335'),
      shoes: make(shoe, '#1d2126', '#0e1013'),
      accessory: make(scarf, '#d9c08a', '#a98f57'),
    };
  });
}

function wardrobeItems(images) {
  const base = Date.now();
  return [
    { id: 'w-top-1', category: 'top', element: 'earth', colorKey: 'beige', colorHex: '#e8dcc3', photo: images.top },
    { id: 'w-top-2', category: 'top', element: 'metal', colorKey: 'pearl', colorHex: '#efe9df', photo: images.top2 },
    { id: 'w-bottom-1', category: 'bottom', element: 'earth', colorKey: 'cocoa', colorHex: '#6f4a2f', photo: images.bottom },
    { id: 'w-bottom-2', category: 'bottom', element: 'water', colorKey: 'navy', colorHex: '#22385c', photo: images.bottom2 },
    { id: 'w-outer-1', category: 'outer', element: 'earth', colorKey: 'camel', colorHex: '#b98a52', photo: images.outer },
    { id: 'w-shoes-1', category: 'shoes', element: 'water', colorKey: 'ink', colorHex: '#1d2126', photo: images.shoes },
    { id: 'w-acc-1', category: 'accessory', element: 'metal', colorKey: 'champagne', colorHex: '#d9c08a', photo: images.accessory },
  ].map((item, index) => ({ ...item, createdAt: base - index * 1000 }));
}

function journalEntry(images) {
  return [
    {
      id: 'ootd-1',
      date: new Date().toLocaleDateString('en-CA'),
      colors: ['beige', 'cocoa', 'champagne'],
      mood: 4,
      note: '',
      createdAt: Date.now(),
      photo: images.outer,
      wardrobeIds: ['w-top-1', 'w-bottom-1', 'w-acc-1'],
      context: '商務會議 · 16°C 微雨',
    },
  ];
}

async function shoot(browser, { width, height, scale, tab, scrollTo, file, images }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    locale: 'zh-TW',
    timezoneId: 'Asia/Hong_Kong',
  });
  await stub(context, wardrobeItems(images), journalEntry(images));
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  if (tab) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    await page.waitForTimeout(700);
  }
  if (scrollTo) {
    await page.locator(scrollTo).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `${OUT}/${file}` });
  console.log('saved', file);
  await context.close();
}

const probe = await chromium.launch({ channel: 'msedge' });
const blank = await probe.newPage();
const images = await buildWardrobe(blank);
await probe.close();

const browser = await chromium.launch({ channel: 'msedge' });
await shoot(browser, { width: 430, height: 932, scale: 3, tab: null, file: 'iphone-1.png', images });
await shoot(browser, { width: 430, height: 932, scale: 3, tab: '衣櫥', file: 'iphone-2.png', images });
await shoot(browser, {
  width: 430,
  height: 932,
  scale: 3,
  tab: null,
  scrollTo: '.wardrobe-today',
  file: 'iphone-3.png',
  images,
});
await shoot(browser, { width: 1024, height: 1366, scale: 2, tab: null, file: 'ipad-1.png', images });
await browser.close();
