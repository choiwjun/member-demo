// 데모 시연 리허설 + 스크린샷 (Playwright) — 신 디자인(SiteShell) 라우팅 대응.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const BE = 'http://localhost:4000';
const FE = process.env.FE || 'http://localhost:5173';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'features', 'membership-demo', 'screenshots');
mkdirSync(OUT, { recursive: true });

const j = async (r) => r.json();
const post = (p, body, headers = {}) =>
  fetch(BE + p, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body || {}) }).then(j);
const SADMIN = { 'x-admin-role': 'superadmin' };

async function setupClimaxState() {
  try { await post('/admin/demo/reset', {}, SADMIN); } catch {}
  const k = (await post('/auth/social/kakao', {})).data;
  const H = { authorization: 'Bearer ' + k.token };
  await post('/members/me/children', { name: '둘째', birthDate: '2023-05-01' }, H);
  await post('/members/me/children', { name: '셋째', birthDate: '2024-09-01' }, H);
  return k.token;
}

// [route, name, desc, mobile, opts{ noAuth, clicks:[text], wait }]
const shots = [
  ['/membership', '01-home-tier', '멤버십 홈 + 티어 + SSO 상단바', false],
  ['/membership', '01b-godomall-sso', '자사몰 전환(SSO 증명)', false, { clicks: ['자사몰'] }],
  ['/membership/login', '02-login', '소셜 로그인', false, { noAuth: true }],
  ['/membership/mypage', '03-mypage', '마이페이지 + 다자녀', false],
  ['/membership/coupons', '04-coupons', '쿠폰함', false],
  ['/membership/content', '05-community', '커뮤니티', false],
  ['/membership/content/library', '06-library', '라이브러리', false],
  ['/membership/content/news', '07-news', '뉴스', false],
  ['/membership/content/events', '08-events', '이벤트', false],
  ['/admin', '09-admin-dashboard', '어드민 대시보드', false],
  ['/admin/api-logs', '10-admin-apilogs', 'API 모니터링 + Retry', false],
  ['/admin/signup-queue', '11-admin-ocr', 'OCR 큐(자동/수동)', false],
  ['/admin/members', '12-admin-members', '회원/등급/활동', false],
  ['/admin/grade-history', '13-admin-grades', '등급 이력', false],
  ['/admin/contents', '16-admin-contents', '콘텐츠 관리(CMS)', false],
  ['/admin/events', '17-admin-events', '이벤트·서베이 관리', false],
  ['/membership', '14-mobile-home', '모바일 홈', true],
  ['/membership/content', '15-mobile-community', '모바일 커뮤니티', true],
];

const run = async () => {
  const token = await setupClimaxState();
  console.log('[setup] climax state ready, token len', token.length);

  const browser = await chromium.launch();
  const results = [];
  for (const [route, name, desc, mobile, opts = {}] of shots) {
    const ctx = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 },
      deviceScaleFactor: 2,
    });
    if (!opts.noAuth) {
      await ctx.addInitScript(([t]) => {
        try { localStorage.setItem('demo_sso_token', t); localStorage.setItem('demo_admin_role', 'superadmin'); } catch (e) {}
      }, [token]);
    }
    const page = await ctx.newPage();
    const file = join(OUT, `${name}.png`);
    try {
      await page.goto(FE + route, { waitUntil: 'networkidle', timeout: 20000 });
      await page.waitForTimeout(700);
      for (const text of (opts.clicks || [])) {
        try { await page.getByRole('button', { name: text }).first().click({ timeout: 4000 }); await page.waitForTimeout(600); }
        catch { try { await page.locator(`button:has-text("${text}")`).first().click({ timeout: 3000 }); await page.waitForTimeout(600); } catch {} }
      }
      await page.waitForTimeout(300);
      await page.screenshot({ path: file, fullPage: !mobile });
      console.log(`  OK ${name}  (${desc})`);
      results.push({ name, ok: true });
    } catch (e) {
      try { await page.screenshot({ path: file }); } catch {}
      console.log(`  WARN ${name}  — ${e.message.split('\n')[0]}`);
      results.push({ name, ok: false, err: e.message.split('\n')[0] });
    }
    await ctx.close();
  }
  await browser.close();
  const ok = results.filter((r) => r.ok).length;
  console.log(`\n[done] ${ok}/${results.length} screenshots -> ${OUT}`);
};

run().catch((e) => { console.error('FATAL', e); process.exit(1); });
