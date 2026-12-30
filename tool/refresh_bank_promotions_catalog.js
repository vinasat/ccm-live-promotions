const fs = require('fs');
const path = require('path');

const catalogPath = 'bank_promotions.json';
const imageDir = 'assets/images';
const rawBaseUrl =
  'https://raw.githubusercontent.com/vinasat/ccm-live-promotions/main/';

const sources = [
  ['BIDV', 'https://bidv.com.vn/vn/ca-nhan/khuyen-mai/khuyen-mai-the/'],
  ['Vietcombank', 'https://www.vietcombank.com.vn/vi-VN/KHCN/Truy-cap-nhanh/KHCN---Danh-sach-uu-dai'],
  ['VietinBank', 'https://www.vietinbank.vn/vn/Khuyen-mai/'],
  ['Agribank', 'https://www.agribank.com.vn/vn/kha-nang-tai-chinh/the/uu-dai-the'],
  ['MB', 'https://card.mbbank.com.vn/uu-dai'],
  ['MBV', 'https://www.mbv.com.vn/uu-dai'],
  ['ACB', 'https://www.acb.com.vn/khuyen-mai'],
  ['VPBank', 'https://www.vpbank.com.vn/uu-dai'],
  ['TPBank', 'https://tpbank.com.vn/uu-dai'],
  ['MSB', 'https://www.msb.com.vn/ve-chung-toi/tin-tuc-va-su-kien/uu-dai/'],
  ['HDBank', 'https://hdbank.com.vn/vi/personal/the'],
  ['SHB', 'https://www.shb.com.vn/khuyen-mai/'],
  ['OCB', 'https://www.ocb.com.vn/vi/uu-dai'],
  ['LienVietPostBank', 'https://lienvietpostbank.com.vn/khuyen-mai'],
  ['VIB', 'https://www.vib.com.vn/vn/promotion/'],
  ['Sacombank', 'https://www.sacombank.com.vn/trang-chu/khuyen-mai/khcn.html'],
  ['UOB', 'https://www.uob.com.vn/personal/promotions/cards/experiences-you-love.page'],
  ['Techcombank', 'https://techcombank.com/khach-hang-ca-nhan/uu-dai'],
  ['SeABank', 'https://seaoffers.seabank.com.vn/'],
  ['Eximbank', 'https://eximbank.com.vn/uu-dai'],
  ['Nam A Bank', 'https://namabank.com.vn/khuyen-mai'],
  ['Bac A Bank', 'https://www.baca-bank.vn/khuyen-mai'],
  ['PVcomBank', 'https://www.pvcombank.com.vn/khuyen-mai/uu-dai-khac'],
  ['Standard Chartered', 'https://www.sc.com/vn/promotion/'],
  ['ABBank', 'https://www.abbank.vn/khuyen-mai'],
  ['Shinhan', 'https://shinhan.com.vn/vi/khuyen-mai/'],
  ['HSBC', 'https://www.hsbc.com.vn/promotion/'],
  ['SCB', 'https://www.scb.com.vn/khuyen-mai'],
];

const logoByBank = {
  BIDV: `${rawBaseUrl}assets/icons/banks/bidv.png`,
  Vietcombank: `${rawBaseUrl}assets/icons/banks/vcb.png`,
  VietinBank: `${rawBaseUrl}assets/icons/banks/vccb.png`,
  Agribank: `${rawBaseUrl}assets/icons/banks/aca.png`,
  MB: `${rawBaseUrl}assets/icons/banks/mb.png`,
  MBV: `${rawBaseUrl}assets/icons/banks/mbv.png`,
  ACB: `${rawBaseUrl}assets/icons/banks/acb.png`,
  VPBank: `${rawBaseUrl}assets/icons/banks/vpb.png`,
  TPBank: `${rawBaseUrl}assets/icons/banks/tpb.png`,
  MSB: `${rawBaseUrl}assets/icons/banks/msb.png`,
  HDBank: `${rawBaseUrl}assets/icons/banks/hdb.png`,
  SHB: `${rawBaseUrl}assets/icons/banks/shb.png`,
  OCB: `${rawBaseUrl}assets/icons/banks/ocb.png`,
  LienVietPostBank: `${rawBaseUrl}assets/icons/banks/lpb.png`,
  VIB: `${rawBaseUrl}assets/icons/banks/vib.png`,
  Sacombank: `${rawBaseUrl}assets/icons/banks/stb.png`,
  UOB: `${rawBaseUrl}assets/icons/banks/uob.png`,
  Techcombank: `${rawBaseUrl}assets/icons/banks/tcb.png`,
  SeABank: `${rawBaseUrl}assets/icons/banks/seab.png`,
  Eximbank: `${rawBaseUrl}assets/icons/banks/eib.png`,
  'Nam A Bank': `${rawBaseUrl}assets/icons/banks/nab.png`,
  'Bac A Bank': `${rawBaseUrl}assets/icons/banks/bac_a.png`,
  PVcomBank: `${rawBaseUrl}assets/icons/banks/pvcb.png`,
  'Standard Chartered': `${rawBaseUrl}assets/icons/banks/scvn.png`,
  ABBank: `${rawBaseUrl}assets/icons/banks/abb.png`,
  Shinhan: `${rawBaseUrl}assets/icons/banks/shbvn.png`,
  HSBC: `${rawBaseUrl}assets/icons/banks/hsbc.png`,
  SCB: `${rawBaseUrl}assets/icons/banks/scb.png`,
};

function slug(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function decodeHtml(value) {
  return String(value || '')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function absoluteUrl(base, value) {
  try {
    return new URL(value, base).toString();
  } catch (_) {
    return value;
  }
}

function isCardPromotion(entry) {
    const combined =
      `${entry.title || ''} ${entry.sourceUrl || ''} ${entry.category || ''}`.toLowerCase();
    const hasCardMarker =
      /(thẻ|credit|card|visa|mastercard|jcb|napas|unionpay|amex|tín dụng|thanh toán)/i.test(
        combined,
      );
    if (
      /(mở tài khoản|vay mua|vay tiêu dùng|vay vốn|tiết kiệm|trái phiếu|chứng khoán|cho vay|khoản vay)/i.test(
        combined,
      ) &&
      !hasCardMarker
    ) {
      return false;
    }
    return hasCardMarker;
}

function cardPromotionSeeds() {
    return [
      {
        id: 'acb-tin-dung-moi-q4-2026',
        bank: 'ACB',
        title: 'Ưu đãi mở thẻ tín dụng ACB quý 4-2026',
        publishDate: '2026-09-07',
        expireDate: '2026-12-31',
        sourceUrl: 'https://acb.com.vn/uu-dai-the/mo-the-tin-dung-moi-tich-luy-x3-diem-acb-rewards',
        imageUrl: '',
      },
      {
        id: 'ocb-the-tin-dung-mua-he-2026',
        bank: 'OCB',
        title: 'Miễn phí thường niên và ưu đãi thẻ tín dụng OCB mùa hè',
        publishDate: '2026-04-23',
        expireDate: '2026-12-31',
        sourceUrl: 'https://www.ocb.com.vn/vi/ca-nhan/the/chuong-trinh-khuyen-mai/mien-phi-thuong-nien-va-loat-uu-dai-mua-he-danh-rieng-cho-chu-the-tin-dung-ocb',
        imageUrl: '',
      },
      {
        id: 'hdbank-mo-the-qua-ve-tay',
        bank: 'HDBank',
        title: 'Mở thẻ tín dụng HDBank - quà về tay',
        publishDate: '2026-09-01',
        expireDate: '2026-12-15',
        sourceUrl: 'https://hdbank.com.vn/vi/personal/promotion/detail/the/mo-the-ngay-qua-ve-tay',
        imageUrl: '',
      },
      {
        id: 'hdbank-jcb-ultimate-2026',
        bank: 'HDBank',
        title: 'Thẻ HDBank JCB Ultimate ưu đãi đến 30%',
        publishDate: '2026-05-31',
        expireDate: '2027-05-31',
        sourceUrl: 'https://hdbank.com.vn/vi/personal/promotion/detail/the/the-hdbank-jcb-ultimate-uu-dai-den-30-vao-thu-7-chu-nhat-hang-tuan',
        imageUrl: '',
      },
      {
        id: 'shb-women-day-2026',
        bank: 'SHB',
        title: 'Ưu đãi chủ thẻ tín dụng SHB nhân ngày Phụ nữ Việt Nam',
        publishDate: '2026-10-07',
        expireDate: '2026-10-31',
        sourceUrl: 'https://www.shb.com.vn/wp-content/uploads/2026/10/The-le-CTKM-2010-1.pdf',
        imageUrl: '',
      },
      {
        id: 'shb-school-2026',
        bank: 'SHB',
        title: 'Cùng con tựu trường - Sắm đủ, ưu đãi thẻ SHB',
        publishDate: '2026-08-05',
        expireDate: '2026-12-31',
        sourceUrl: 'https://www.shb.com.vn/cung-con-tuu-truong-sam-du-uu-dai-day/',
        imageUrl: '',
      },
      {
        id: 'seabank-green-sm-2026',
        bank: 'SeABank',
        title: 'Ưu đãi thẻ tín dụng Visa SeABank tại Green SM',
        publishDate: '2026-04-15',
        expireDate: '2026-08-31',
        sourceUrl: 'https://seaoffers.seabank.com.vn/uu-dai-the-seabank/chuong-trinh-uu-dai-danh-cho-chu-the-tin-dung-visa-seabank-tai-green-sm.html',
        imageUrl: '',
      },
      {
        id: 'eximbank-experience-2026',
        bank: 'Eximbank',
        title: 'Chi tiêu thẻ tín dụng Eximbank Visa rinh voucher',
        publishDate: '2026-08-27',
        expireDate: '2026-12-30',
        sourceUrl: 'https://eximbank.com.vn/uu-dai-ca-nhan/chi-tieu-thoa-thich-rinh-qua-cuc-dinh-cung-the-tin-dung-eximbank-visa',
        imageUrl: '',
      },
      {
        id: 'namabank-jcb-chill-2026',
        bank: 'Nam A Bank',
        title: 'Take A Break, Take A Deal cùng thẻ Nam A Bank JCB',
        publishDate: '2026-06-01',
        expireDate: '2026-12-31',
        sourceUrl: 'https://www.namabank.com.vn/vi-VN/take-a-break-take-a-deal-nam-a-bank-dam-chat-chill-cung-the-nam-a-bank-jcb',
        imageUrl: '',
      },
      {
        id: 'namabank-day-double-2026',
        bank: 'Nam A Bank',
        title: 'Kèo ngày đôi, quẹt thẻ tín dụng Nam A Bank',
        publishDate: '2026-04-04',
        expireDate: '2027-01-01',
        sourceUrl: 'https://www.namabank.com.vn/vi-VN/keo-ngay-doi-quet-la-hoi-cung-the-tin-dung-nam-a-bank',
        imageUrl: '',
      },
      {
        id: 'hsbc-liveplus-q4-2026',
        bank: 'HSBC',
        title: 'Ưu đãi mở thẻ tín dụng HSBC LiveFree, Cash Back và Live+ quý 4',
        publishDate: '2026-10-01',
        expireDate: '2026-12-31',
        sourceUrl: 'https://www.hsbc.com.vn/content/dam/hsbc/hbvn/documents/vi/credit-cards/tcs-welcome-offer-for-applying-hsbc-liveplus-credit-card-vn.pdf',
        imageUrl: '',
      },
    ];
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CCM-Live-Catalog/1.0)',
        Accept: 'text/html,*/*',
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function metaContent(html, property) {
  let match = html.match(
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
      'i',
    ),
  );
  if (!match) {
    match = html.match(
      new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
        'i',
      ),
    );
  }
  return match ? decodeHtml(match[1]) : '';
}

function dateMatches(text) {
  const matches = [];
  const re = /(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/g;
  let match;
  while ((match = re.exec(text))) {
    const day = match[1].padStart(2, '0');
    const month = match[2].padStart(2, '0');
    matches.push(`${match[3]}-${month}-${day}`);
  }
  return matches;
}

function inferDates(html, fallbackPublishDate = '') {
  const text = decodeHtml(html);
  const isoDates = [...text.matchAll(/(\d{4}-\d{2}-\d{2})/g)].map(
    (match) => match[1],
  );
  const slashDates = dateMatches(text);
  const dates = [...new Set([...isoDates, ...slashDates])].sort();
  if (dates.length >= 2) {
    return {
      publishDate: fallbackPublishDate || dates[0],
      expireDate: dates[dates.length - 1],
    };
  }
  if (dates.length === 1) {
    return {
      publishDate: fallbackPublishDate,
      expireDate: dates[0],
    };
  }
  return { publishDate: fallbackPublishDate, expireDate: '' };
}

function parseBidvPromotions(html, baseUrl) {
  const entries = [];
  const re =
    /\{\s*id:\s*['"]([^'"]+)['"][\s\S]*?path:\s*['"]([^'"]+)['"][\s\S]*?avatar:\s*['"]([^'"]+)['"][\s\S]*?category:\s*['"]([^'"]+)['"][\s\S]*?title:\s*['"]([^'"]+)['"][\s\S]*?publish_date:\s*['"]([^'"]+)['"][\s\S]*?expire_date:\s*['"]([^'"]+)['"]\s*\}/gi;
  for (const match of html.matchAll(re)) {
    const [, id, promotionPath, avatar, , title, publishDate, expireDate] =
      match;
    const toIso = (value) => {
      const matchDate = String(value).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (!matchDate) return '';
      return `${matchDate[3]}-${matchDate[2].padStart(2, '0')}-${matchDate[1].padStart(2, '0')}`;
    };
    entries.push({
      id,
      title: decodeHtml(title),
      publishDate: toIso(publishDate),
      expireDate: toIso(expireDate),
      sourceUrl: absoluteUrl(baseUrl, promotionPath),
      imageUrl: absoluteUrl(baseUrl, decodeHtml(avatar).replace(/&amp;/gi, '&')),
    });
  }
  return entries;
}

function parsePvcomBankPromotions(html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const listStart = html.toLowerCase().indexOf('danh sách ưu đãi');
  const listHtml = listStart >= 0 ? html.slice(listStart) : html;
  const re = /<a\b[^>]*href=["']([^"'#]+\/uu-dai-khac\/[^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of listHtml.matchAll(re)) {
    const sourceUrl = absoluteUrl(baseUrl, match[1]);
    const inner = match[2];
    const srcAlt = inner.match(
      /<img\b[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']+)["']/i,
    );
    const altSrc = inner.match(
      /<img\b[^>]*alt=["']([^"']+)["'][^>]*src=["']([^"']+)["']/i,
    );
    let imageUrl = '';
    let title = '';
    if (srcAlt) {
      imageUrl = srcAlt[1] || '';
      title = srcAlt[2] || '';
    } else if (altSrc) {
      title = altSrc[1] || '';
      imageUrl = altSrc[2] || '';
    }
    title = decodeHtml(title || inner);
    if (
      !sourceUrl.includes('/khuyen-mai/uu-dai-khac/') ||
      title.length < 14 ||
      seen.has(sourceUrl)
    ) {
      continue;
    }
    seen.add(sourceUrl);
    entries.push({
      id: `pvcb-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl,
    });
  }

  return [...entries].filter(
    (entry) =>
      entry.title &&
      entry.sourceUrl &&
      entry.sourceUrl.includes('/uu-dai-khac/'),
  );
}

function parseMsbCardPromotions(html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const marker = 'data-subcategory="590"';
  const start = html.indexOf(marker);
  if (start < 0) return entries;
  const nextStart = html.indexOf('data-subcategory=', start + marker.length);
  const section = nextStart >= 0
    ? html.slice(start, nextStart)
    : html.slice(start);
  const re =
    /<a\b[^>]*href=["']([^"'#]+\/uu-dai\/[^"'#]+\/)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of section.matchAll(re)) {
    const sourceUrl = absoluteUrl(baseUrl, match[1]);
    const inner = match[2];
    const titleMatch =
      inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i) ||
      inner.match(/<img\b[^>]*alt=["']([^"']+)["']/i);
    const title = decodeHtml(titleMatch ? titleMatch[1] : inner);
    const imageMatch = inner.match(
      /<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i,
    );
    if (
      title.length < 14 ||
      seen.has(sourceUrl) ||
      !sourceUrl.includes('/uu-dai/')
    ) {
      continue;
    }
    seen.add(sourceUrl);
    entries.push({
      id: `msb-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl: imageMatch
        ? absoluteUrl(baseUrl, imageMatch[1])
        : '',
    });
  }
  return entries;
}

async function parseSacombankCardPromotions() {
  const apiUrl =
    'https://www.sacombank.com.vn/trang-chu/khuyen-mai/khcn/_jcr_content/root/container/container/promotionlisting/promotion-content/promotionfilter_1972.sacom.promotion-filters.json?limit=100&page=1';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const response = await fetch(apiUrl, {
    signal: controller.signal,
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CCM-Live-Catalog/1.0)' },
  });
  clearTimeout(timeout);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = await response.json();
  const promotions =
    payload?.data?.promotionDetails ||
    payload?.promotionDetails ||
    [];
  const entries = [];
  const seen = new Set();
  for (const promotion of promotions) {
    const tags = promotion.tags || [];
    if (!tags.includes('sacombank:khuyen-mai/khcn/the')) continue;
    const title = decodeHtml(promotion.title?.text || promotion.alt || '');
    const link = promotion.link || '';
    if (!title || !link) continue;
    if (
      /(mở tài khoản|tài khoản hộ kinh doanh|vay mua|tiết kiệm|bảo hiểm|kiều hối)/i.test(
        title,
      )
    ) {
      continue;
    }
    const sourceUrl = absoluteUrl(
      'https://www.sacombank.com.vn',
      link,
    );
    if (seen.has(sourceUrl)) continue;
    seen.add(sourceUrl);
    const toIso = (value) => {
      const match = String(value || '').match(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})/,
      );
      return match
        ? `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`
        : '';
    };
    entries.push({
      id: `sac-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: toIso(promotion.displayStartDate),
      expireDate: toIso(promotion.displayEndDate),
      sourceUrl,
      imageUrl: promotion.thumbnail
        ? absoluteUrl(
            'https://www.sacombank.com.vn',
            promotion.thumbnail,
          )
        : '',
    });
  }
  return entries;
}

function parseVietcombankCardPromotions(html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const re =
    /<a\b[^>]*href=["']([^"'#]+KHCN---Danh-sach-uu-dai[^"'#]*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    const sourceUrl = absoluteUrl(baseUrl, match[1]);
    const inner = match[2];
    const titleMatch =
      inner.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i) ||
      inner.match(/<img\b[^>]*alt=["']([^"']+)["']/i);
    const title = decodeHtml(titleMatch ? titleMatch[1] : inner);
    const imageMatch = inner.match(
      /<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i,
    );
    if (
      title.length < 14 ||
      seen.has(sourceUrl) ||
      /Danh-sach-uu-dai\/?$/.test(sourceUrl)
    ) {
      continue;
    }
    seen.add(sourceUrl);
    entries.push({
      id: `vcb-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl: imageMatch
        ? absoluteUrl(baseUrl, imageMatch[1])
        : '',
    });
  }
  return entries;
}

function parseVibCardPromotions(html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const re =
    /<a\b[^>]*href=["']([^"'#]*(?:\/vn\/promotion\/details\/|\/vn\/promotion\/[^"'#]*detail\?)[^"'#]*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    const sourceUrl = absoluteUrl(baseUrl, match[1]);
    const inner = match[2];
    const titleMatch =
      inner.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i) ||
      inner.match(/<img\b[^>]*alt=["']([^"']+)["']/i);
    const title = decodeHtml(titleMatch ? titleMatch[1] : inner);
    const imageMatch = inner.match(
      /<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i,
    );
    if (
      title.length < 14 ||
      seen.has(sourceUrl) ||
      !/(thẻ|card)/i.test(`${title} ${inner}`)
    ) {
      continue;
    }
    seen.add(sourceUrl);
    entries.push({
      id: `vib-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl: imageMatch
        ? absoluteUrl(baseUrl, imageMatch[1])
        : '',
    });
  }
  return entries;
}

function parseTechcombankCreditCardPromotions(html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const re =
    /<a\b[^>]*href=["']([^"'#]+\/khach-hang-ca-nhan\/uu-dai\/[^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    const sourceUrl = absoluteUrl(baseUrl, match[1]);
    const inner = match[2];
    const titleMatch =
      inner.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i) ||
      inner.match(/<img\b[^>]*alt=["']([^"']+)["']/i);
    const title = decodeHtml(titleMatch ? titleMatch[1] : inner);
    const imageMatch = inner.match(
      /<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i,
    );
    if (
      title.length < 14 ||
      seen.has(sourceUrl) ||
      !/(thẻ|visa|credit|trả góp|upoint)/i.test(title)
    ) {
      continue;
    }
    seen.add(sourceUrl);
    entries.push({
      id: `tcb-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl: imageMatch
        ? absoluteUrl(baseUrl, imageMatch[1])
        : '',
    });
  }
  return entries;
}

function parseUobCardPromotions(html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const re =
    /<img\b[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*>[\s\S]{0,1200}?<h[12]\b[^>]*>([\s\S]*?)<\/h[1-2]>/gi;
  for (const match of html.matchAll(re)) {
    const imageUrl = absoluteUrl(baseUrl, match[1]);
    const title = decodeHtml(match[3] || match[2]);
    if (
      title.length < 14 ||
      seen.has(title) ||
      /chương trình đã kết thúc|đổi quà|quay lại|tiếp theo/i.test(title)
    ) {
      continue;
    }
    const headingStart = match.index;
    const following = html.slice(
      headingStart,
      Math.min(html.length, headingStart + 1800),
    );
    const linkMatch = following.match(
      /<a\b[^>]*href=["']([^"'#]+)["']/i,
    );
    if (!linkMatch) continue;
    const sourceUrl = absoluteUrl(baseUrl, linkMatch[1]);
    seen.add(title);
    entries.push({
      id: `uob-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl,
    });
  }
  return entries;
}

function parseGenericPromotions(bank, html, baseUrl) {
  const entries = [];
  const seen = new Set();
  const rejectText =
    /(mở tài khoản|vay (mua|tiêu dùng|vốn)|tiết kiệm|bảo hiểm|trái phiếu|đầu tư|khoản vay|cho vay|mô hình tài chính)/i;
  const cardText =
    /(thẻ|credit|card|visa|mastercard|jcb|napas|unionpay|amex|american express|tín dụng|thanh toán)/i;
  const re = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    const sourceUrl = absoluteUrl(baseUrl, match[1]);
    const inner = match[2];
    const title = decodeHtml(inner);
    const combined = `${title} ${sourceUrl}`;
    if (
      title.length < 14 ||
      seen.has(sourceUrl) ||
      (rejectText.test(combined) && !cardText.test(combined)) ||
      !cardText.test(combined) ||
      !/(ưu đãi|khuyến|giảm|hoàn|tặng|voucher|cashback|deal|promotion)/i.test(
        title,
      )
    ) {
      continue;
    }
    seen.add(sourceUrl);
    const imageMatch = inner.match(
      /<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i,
    );
    entries.push({
      id: `${slug(bank)}-${slug(title)}-${entries.length + 1}`,
      title,
      publishDate: '',
      expireDate: '',
      sourceUrl,
      imageUrl: imageMatch
        ? absoluteUrl(baseUrl, imageMatch[1])
        : '',
    });
  }
  return entries;
}

async function enrichEntry(entry) {
  try {
    const html = await fetchHtml(entry.sourceUrl);
    const ogTitle = metaContent(html, 'og:title');
    const ogImage = metaContent(html, 'og:image');
    const dates = inferDates(html, entry.publishDate);
    return {
      ...entry,
      title: ogTitle || entry.title,
      publishDate: dates.publishDate || entry.publishDate,
      expireDate: dates.expireDate || entry.expireDate,
      imageUrl: ogImage
        ? absoluteUrl(entry.sourceUrl, ogImage)
        : entry.imageUrl,
    };
  } catch (_) {
    return entry;
  }
}

async function downloadImage(id, imageUrl) {
  if (!imageUrl) return '';
  fs.mkdirSync(imageDir, { recursive: true });
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const response = await fetch(imageUrl, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CCM-Live-Catalog/1.0)' },
    });
    clearTimeout(timeout);
    if (!response.ok) return '';
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length < 1000) return '';
    const type = response.headers.get('content-type') || '';
    const ext = type.includes('png')
      ? '.png'
      : type.includes('webp')
        ? '.webp'
        : '.jpg';
    const file = path.join(imageDir, `${slug(id)}${ext}`).replace(/\\/g, '/');
    fs.writeFileSync(file, bytes);
    return `${rawBaseUrl}${file.replace(/\\/g, '/')}`;
  } catch (_) {
    return '';
  }
}

async function main() {
  const catalogBuffer = fs.readFileSync(catalogPath);
  let catalogText;
  if (catalogBuffer.length >= 2 &&
      catalogBuffer[0] === 0xff &&
      catalogBuffer[1] === 0xfe) {
    catalogText = catalogBuffer.toString('utf16le');
  } else if (catalogBuffer.length >= 2 &&
      catalogBuffer[0] === 0xfe &&
      catalogBuffer[1] === 0xff) {
    catalogText = catalogBuffer.swap16().toString('utf16le');
  } else {
    catalogText = catalogBuffer.toString('utf8');
  }
  const catalog = JSON.parse(
    catalogText.replace(/^\uFEFF/, '').replace(/\0/g, ''),
  );
  const now = new Date();
  const today = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
  const discovered = [];
  const sourceHashes = {};

  const sourceResults = [];
  for (const [bank, sourceUrl] of sources) {
    try {
      const html = await fetchHtml(sourceUrl);
      const entries =
        bank === 'BIDV'
          ? parseBidvPromotions(html, sourceUrl)
          : bank === 'PVcomBank'
            ? parsePvcomBankPromotions(html, sourceUrl)
            : bank === 'MSB'
              ? parseMsbCardPromotions(html, sourceUrl)
              : bank === 'Sacombank'
                ? await parseSacombankCardPromotions()
                : bank === 'Vietcombank'
                  ? parseVietcombankCardPromotions(html, sourceUrl)
                  : bank === 'VIB'
                    ? parseVibCardPromotions(html, sourceUrl)
                    : bank === 'Techcombank'
                      ? parseTechcombankCreditCardPromotions(html, sourceUrl)
                      : bank === 'UOB'
                        ? parseUobCardPromotions(html, sourceUrl)
                        : parseGenericPromotions(bank, html, sourceUrl);
      const cardOnlyEntries = entries
        .filter(isCardPromotion)
        .slice(0, 5);
      const enrichedEntries = await Promise.all(
        cardOnlyEntries.map(enrichEntry),
      );
      sourceResults.push({
        bank,
        entries: enrichedEntries,
        hash: require('crypto')
          .createHash('sha256')
          .update(html)
          .digest('hex')
          .slice(0, 16),
      });
    } catch (_) {
      sourceResults.push({ bank, entries: [], hash: '' });
    }
  }

  for (const result of sourceResults) {
    sourceHashes[result.bank] = result.hash;
    discovered.push(
      ...result.entries.map((entry) => ({
        ...entry,
        bank: entry.bank || result.bank,
      })),
    );
  }

  const seedEntries = await Promise.all(
    cardPromotionSeeds().map(enrichEntry),
  );
  discovered.push(...seedEntries.filter(isCardPromotion));

  if (discovered.length === 0) {
    console.log(
      JSON.stringify(
        {
          changed: false,
          total: (catalog.promotions || []).length,
          reason: 'No verified promotion entries discovered',
        },
        null,
        2,
      ),
    );
    return;
  }

  const mergedById = new Map();

  const refreshableEntries = discovered.filter(
    (entry) =>
      (!entry.publishDate && !entry.expireDate) ||
      ((!entry.publishDate || entry.publishDate <= today) &&
        (!entry.expireDate || entry.expireDate >= today)),
  );
  for (let start = 0; start < refreshableEntries.length; start += 6) {
    const batch = refreshableEntries.slice(start, start + 6);
    await Promise.all(
      batch.map(async (entry) => {
        const bank = entry.bank || '';
        let imageUrl = entry.imageUrl || logoByBank[bank] || '';
        if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
          const localImage = await downloadImage(entry.id, imageUrl);
          if (localImage) imageUrl = localImage;
        }
        if (imageUrl.startsWith('/')) {
          try {
            imageUrl = new URL(imageUrl, entry.sourceUrl).toString();
          } catch (_) {}
        }
        mergedById.set(entry.id, {
          id: entry.id,
          bank,
          title: entry.title,
          publishDate: entry.publishDate,
          expireDate: entry.expireDate,
          sourceUrl: entry.sourceUrl,
          imageUrl,
          category: 'Thẻ',
          cardNames: entry.cardNames || [`Thẻ ${bank}`],
          status: 'active',
        });
      }),
    );
  }

  const active = [...mergedById.values()].filter((promotion) =>
    (!promotion.publishDate && !promotion.expireDate) ||
    ((!promotion.publishDate || promotion.publishDate <= today) &&
      (!promotion.expireDate || promotion.expireDate >= today)),
  );
  const grouped = new Map();
  for (const promotion of active) {
    if (!grouped.has(promotion.bank)) grouped.set(promotion.bank, []);
    const list = grouped.get(promotion.bank);
    if (list.length < 5) list.push(promotion);
  }
  for (const bank of [...new Set(sources.map(([name]) => name))]) {
    if (!grouped.has(bank)) grouped.set(bank, []);
  }
  for (const promotion of catalog.promotions || []) {
    if (!promotion.bank || promotion.status === 'expired') continue;
    if (promotion.expireDate && promotion.expireDate < today) continue;
    if (!grouped.has(promotion.bank)) grouped.set(promotion.bank, []);
    const list = grouped.get(promotion.bank);
    if (!list.some((entry) => entry.id === promotion.id) && list.length < 5) {
      list.push(promotion);
    }
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => {
      const dateA = a.publishDate || '';
      const dateB = b.publishDate || '';
      return dateB.localeCompare(dateA);
    });
  }
  const normalized = [...grouped.values()]
    .flat()
    .filter((promotion) => promotion.bank)
    .sort((a, b) =>
    a.bank.localeCompare(b.bank, 'vi') ||
    b.publishDate.localeCompare(a.publishDate),
  );

  catalog.promotions = normalized;
  catalog.remoteCatalogUrl =
    'https://raw.githubusercontent.com/vinasat/ccm-live-promotions/main/bank_promotions.json';
  catalog.sourceHashes = sourceHashes;
  catalog.updatedAt = new Date().toISOString();
  catalog.version = (catalog.version || 0) + 1;
  fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');

  const counts = {};
  for (const promotion of normalized) {
    counts[promotion.bank] = (counts[promotion.bank] || 0) + 1;
  }
  console.log(JSON.stringify({ total: normalized.length, counts }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
