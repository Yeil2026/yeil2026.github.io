// 예일유치원 입학 상담 신청 → 원장님 카카오톡 '나와의 채팅' 알림
// Vercel Serverless Function: POST /api/kakao-notify
//
// 필요한 환경변수 (Vercel > Settings > Environment Variables)
//   KAKAO_REST_API_KEY    : 카카오 개발자센터 REST API 키
//   KAKAO_CLIENT_SECRET   : 클라이언트 시크릿(카카오 로그인 코드)
//   KAKAO_REFRESH_TOKEN   : 원장님 계정 리프레시 토큰
// 값은 원장님 볼트에 들어 있습니다. 이 파일에는 절대 값을 적지 않습니다.
//
// 요청 본문(JSON): { child, contact, question, honeypot }

const TOKEN_URL = 'https://kauth.kakao.com/oauth/token';
const SEND_URL = 'https://kapi.kakao.com/v2/api/talk/memo/default/send';
const HOME = 'https://yeil2026.vercel.app';
const ALLOWED = ['https://yeil2026.vercel.app', 'https://yeil2026.github.io', 'http://localhost:8765'];

let cached = { token: '', exp: 0 };

async function getAccessToken() {
  const now = Date.now();
  if (cached.token && now < cached.exp - 60000) return cached.token;
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: process.env.KAKAO_REST_API_KEY,
    client_secret: process.env.KAKAO_CLIENT_SECRET,
    refresh_token: process.env.KAKAO_REFRESH_TOKEN,
  });
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) {
    throw new Error('token refresh failed: ' + r.status + ' ' + (j.error || '') + ' ' + (j.error_description || ''));
  }
  cached = { token: j.access_token, exp: now + (j.expires_in || 21599) * 1000 };
  return cached.token;
}

// 카카오 텍스트 템플릿 본문은 최대 200자입니다.
const clip = (s, n) => {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
};

function template({ child, contact, question }) {
  return {
    object_type: 'text',
    text:
      '🌱 새 입학 상담 신청\n' +
      '아이: ' + clip(child, 20) + '\n' +
      '연락처: ' + clip(contact, 20) + '\n' +
      '문의: ' + clip(question, 110),
    link: { web_url: HOME + '/#admission/3', mobile_web_url: HOME + '/#admission/3' },
    button_title: '입학 안내 열기',
  };
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

  let data = req.body;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (_) { data = {}; }
  }
  data = data || {};

  // 스팸 봇 차단용 허니팟: 값이 있으면 조용히 성공으로 응답합니다.
  if (data.honeypot) return res.status(200).json({ ok: true, skipped: true });
  if (!data.child || !data.contact) return res.status(400).json({ ok: false, error: 'missing_fields' });

  try {
    const token = await getAccessToken();
    const r = await fetch(SEND_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
      body: new URLSearchParams({ template_object: JSON.stringify(template(data)) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.result_code !== 0) {
      return res.status(502).json({ ok: false, error: 'kakao_send_failed', status: r.status, result: j });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
