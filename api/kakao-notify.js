// 예일유치원 입학 상담 신청 → 원장님 카카오톡 '나와의 채팅' 알림
// Vercel Serverless Function: POST /api/kakao-notify
//
// 필요한 환경변수 (Vercel > Settings > Environment Variables)
//   KAKAO_REST_API_KEY    : 카카오 개발자센터 REST API 키
//   KAKAO_CLIENT_SECRET   : 클라이언트 시크릿(카카오 로그인 코드)
//   KAKAO_REFRESH_TOKEN   : 원장님 계정 리프레시 토큰
// 값은 원장님 볼트에 들어 있습니다. 이 파일에는 절대 값을 적지 않습니다.
//
// 요청 본문(JSON): { child, birth, contact, area, entry, entryTime, leaveTime, question, honeypot }
// 응답: { ok: true, sent: 메시지 건수 } / { ok: false, error: ... }

const TOKEN_URL = 'https://kauth.kakao.com/oauth/token';
const SEND_URL = 'https://kapi.kakao.com/v2/api/talk/memo/default/send';
const HOME = 'https://yeil2026.vercel.app';
const ALLOWED = ['https://yeil2026.vercel.app', 'https://yeil2026.github.io', 'http://localhost:8765'];

// 카카오 텍스트 템플릿은 200자까지입니다. 여유를 두고 195자로 나눕니다.
const MAX = 195;
// '[10/10] ' 접두어 자리
const PREFIX = 12;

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

// 비어 있는 선택 항목은 '미입력'으로 표시합니다.
function value(v) {
  const s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  return s || '미입력';
}

function lines(d) {
  return [
    '아이 이름: ' + value(d.child),
    '아이 생년월일: ' + value(d.birth),
    '보호자 연락처: ' + value(d.contact),
    '거주 지역: ' + value(d.area),
    '희망 입학 시기: ' + value(d.entry),
    '희망 등원 시간: ' + value(d.entryTime),
    '희망 하원 시간: ' + value(d.leaveTime),
    '문의사항: ' + value(d.question),
  ];
}

// 한 줄이 너무 길면 단어 경계에서 잘라 이어 붙입니다.
function wrapLine(line, width) {
  const out = [];
  let s = String(line);
  while (s.length > width) {
    let cut = s.lastIndexOf(' ', width);
    if (cut < Math.floor(width * 0.6)) cut = width;
    out.push(s.slice(0, cut).trim());
    s = s.slice(cut).trim();
  }
  if (s) out.push(s);
  return out;
}

// 200자 제한에 맞춰 여러 건으로 나눕니다. (2건 이상이면 [1/2] 표시)
function buildMessages(d) {
  const pieces = [];
  ['🌱 새 입학 상담 신청'].concat(lines(d)).forEach(l => {
    wrapLine(l, MAX - PREFIX).forEach(p => pieces.push(p));
  });
  const chunks = [];
  let cur = [], len = 0;
  pieces.forEach(p => {
    const add = (len ? 1 : 0) + p.length;
    if (len + add > MAX - PREFIX && cur.length) { chunks.push(cur.join('\n')); cur = []; len = 0; }
    cur.push(p);
    len += (len ? 1 : 0) + p.length;
  });
  if (cur.length) chunks.push(cur.join('\n'));
  if (chunks.length <= 1) return chunks;
  return chunks.map((c, i) => '[' + (i + 1) + '/' + chunks.length + '] ' + c);
}

function template(text) {
  return {
    object_type: 'text',
    text,
    link: { web_url: HOME + '/#admission/3', mobile_web_url: HOME + '/#admission/3' },
    button_title: '입학 안내 열기',
  };
}

async function sendOne(token, text) {
  const r = await fetch(SEND_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
    },
    body: new URLSearchParams({ template_object: JSON.stringify(template(text)) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.result_code !== 0) {
    const err = new Error('kakao_send_failed');
    err.status = r.status;
    err.result = j;
    throw err;
  }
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

  const messages = buildMessages(data);
  try {
    const token = await getAccessToken();
    for (let i = 0; i < messages.length; i++) {
      try {
        await sendOne(token, messages[i]);
      } catch (e) {
        return res.status(502).json({
          ok: false,
          error: 'kakao_send_failed',
          part: i + 1,
          total: messages.length,
          status: e.status || 0,
          result: e.result || null,
        });
      }
    }
    return res.status(200).json({ ok: true, sent: messages.length });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String((e && e.message) || e) });
  }
};

// 검증용(테스트)에서 메시지 나눔을 확인할 수 있게 내보냅니다. 알림 발송과는 무관합니다.
module.exports.buildMessages = buildMessages;
