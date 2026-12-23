// Zero-dependency RSS/Atom Fetcher & Daily Editorial Archiver
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { NEWSPAPER_SOURCES, CURRENT_AFFAIRS_SOURCES } = require('./sources');
const { analyzeEditorialLocally } = require('./study-engine');

const DATA_ROOT = path.join(__dirname, '..', 'docs', 'data');
const ARCHIVE_DIR = path.join(DATA_ROOT, 'archive');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getTodayDateString() {
  // Local YYYY-MM-DD
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .trim();
}

function stripHtml(html = '') {
  return decodeHtmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractTag(block, tagName) {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? decodeHtmlEntities(match[1]) : '';
}

function extractLink(block) {
  const normal = extractTag(block, 'link');
  if (normal && /^https?:\/\//i.test(normal.trim())) return normal.trim();
  const atomMatch = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
  return atomMatch ? decodeHtmlEntities(atomMatch[1]) : '';
}

function parseRssXml(xml) {
  const items = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];

  for (const block of itemMatches) {
    const rawTitle = stripHtml(extractTag(block, 'title'));
    const title = rawTitle.replace(/\s+-\s+[^-]{2,45}$/, '').trim() || rawTitle;
    const link = extractLink(block);
    const pubDateRaw = extractTag(block, 'pubDate') || extractTag(block, 'published') || extractTag(block, 'updated') || extractTag(block, 'dc:date');
    const author = stripHtml(extractTag(block, 'dc:creator') || extractTag(block, 'author') || '');
    const contentEncoded = extractTag(block, 'content:encoded') || extractTag(block, 'content');
    const description = extractTag(block, 'description') || extractTag(block, 'summary');
    const rawBody = contentEncoded.length > description.length ? contentEncoded : description;
    const cleanText = stripHtml(rawBody);

    if (!title || !link || !/^https?:\/\//i.test(link)) continue;

    const safeTitle = title.slice(0, 240);
    const safeExcerpt = cleanText.slice(0, 320);

    let isoDate = getTodayDateString();
    if (pubDateRaw) {
      const parsed = new Date(pubDateRaw);
      if (!Number.isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, '0');
        const d = String(parsed.getDate()).padStart(2, '0');
        isoDate = `${y}-${m}-${d}`;
      }
    }

    const paragraphs = cleanText
      .split(/\n+/)
      .map(p => p.trim().slice(0, 2200))
      .filter(p => p.length > 35)
      .slice(0, 12);

    items.push({
      title: safeTitle,
      link,
      pubDate: pubDateRaw || new Date().toISOString(),
      date: isoDate,
      author: (author || 'Editorial Desk').slice(0, 120),
      excerpt: safeExcerpt,
      paragraphs: paragraphs.length > 0 ? paragraphs : [safeExcerpt || safeTitle]
    });
  }
  return items;
}

function makeArticleId(sourceId, link, title) {
  return `${sourceId}-${crypto.createHash('md5').update(link || title).digest('hex').slice(0, 10)}`;
}

function loadDayArchive(dateStr) {
  ensureDir(ARCHIVE_DIR);
  const filePath = path.join(ARCHIVE_DIR, `${dateStr}.json`);
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function saveDayArchive(dateStr, articles) {
  ensureDir(ARCHIVE_DIR);
  const filePath = path.join(ARCHIVE_DIR, `${dateStr}.json`);
  fs.writeFileSync(filePath, JSON.stringify(articles, null, 2), 'utf8');
}

function listAvailableDates() {
  ensureDir(ARCHIVE_DIR);
  return fs.readdirSync(ARCHIVE_DIR)
    .filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map(f => f.replace('.json', ''))
    .sort((a, b) => b.localeCompare(a));
}

async function fetchSingleSource(source, limitPerSource = 4) {
  let xml = '';
  let usedUrl = '';
  let lastError = null;

  for (const url of source.rssUrls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'BCS-Editorial-Study-Hub/1.0 (Personal RSS Reader)',
          'Accept': 'application/rss+xml, application/xml, text/xml, */*'
        }
      });
      clearTimeout(timer);
      if (res.ok) {
        const text = await res.text();
        if (text.includes('<item') || text.includes('<entry')) {
          xml = text;
          usedUrl = url;
          break;
        }
      }
    } catch (err) {
      lastError = err.message;
    }
  }

  if (!xml) {
    return { sourceId: source.id, name: source.name, ok: false, count: 0, error: lastError || 'Feed unavailable' };
  }

  let parsedItems = parseRssXml(xml);

  // If the feed is a main feed, prioritize editorial/opinion/policy items
  if (source.filterKeywords && source.filterKeywords.length > 0) {
    const filtered = parsedItems.filter(item => {
      const hay = `${item.title} ${item.link} ${item.excerpt}`.toLowerCase();
      return source.filterKeywords.some(kw => hay.includes(kw.toLowerCase()));
    });
    if (filtered.length >= 2) {
      parsedItems = filtered;
    }
  }

  const picked = parsedItems.slice(0, limitPerSource);
  const today = getTodayDateString();
  const savedIds = [];

  // Group into today's archive so user sees freshly synced items cleanly by date
  const byDate = new Map();
  for (const item of picked) {
    const targetDate = item.date || today;
    if (!byDate.has(targetDate)) byDate.set(targetDate, loadDayArchive(targetDate));
    const existingList = byDate.get(targetDate);
    const id = makeArticleId(source.id, item.link, item.title);

    if (existingList.some(a => a.id === id || a.sourceUrl === item.link)) continue;

    const analysis = analyzeEditorialLocally({
      title: item.title,
      paragraphs: item.paragraphs,
      language: source.language,
      region: source.region,
      newspaper: source.name
    });

    const articleObj = {
      id,
      date: targetDate,
      newspaperId: source.id,
      newspaper: source.name,
      shortName: source.shortName,
      region: source.region,
      language: source.language,
      section: source.section,
      accent: source.accent,
      paywall: source.paywall,
      title: item.title,
      author: item.author,
      publishedAt: item.pubDate,
      sourceUrl: item.link,
      readingMinutes: Math.max(2, Math.ceil(item.paragraphs.join(' ').split(/\s+/).length / 180)),
      isLiveFetched: true,
      isDeepAiAnalyzed: false,
      paragraphs: item.paragraphs.map(en => ({
        original: en,
        bn: source.language === 'bn' ? en : ''
      })),
      ...analysis
    };

    existingList.unshift(articleObj);
    savedIds.push(id);
  }

  for (const [d, list] of byDate.entries()) {
    saveDayArchive(d, list);
  }

  return {
    sourceId: source.id,
    name: source.name,
    ok: true,
    usedUrl,
    added: savedIds.length,
    found: picked.length
  };
}

async function syncAllLiveSources(selectedIds = null) {
  const targets = selectedIds && selectedIds.length > 0
    ? NEWSPAPER_SOURCES.filter(s => selectedIds.includes(s.id))
    : NEWSPAPER_SOURCES;

  const results = await Promise.all(targets.map(src => fetchSingleSource(src, 3)));
  const totalAdded = results.reduce((sum, r) => sum + (r.added || 0), 0);
  const succeeded = results.filter(r => r.ok).length;

  return {
    syncedAt: new Date().toISOString(),
    totalSources: targets.length,
    succeeded,
    totalAdded,
    results
  };
}

async function syncCurrentAffairsLive(limitPerFeed = 8) {
  const collected = [];
  const seen = new Set();

  for (const feed of CURRENT_AFFAIRS_SOURCES) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(feed.rssUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'BCS-Editorial-Study-Hub/1.0',
          'Accept': 'application/rss+xml, application/xml, text/xml, */*'
        }
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const xml = await res.text();
      const parsed = parseRssXml(xml).slice(0, limitPerFeed);

      for (const item of parsed) {
        const key = item.title.toLowerCase().slice(0, 60);
        if (seen.has(key)) continue;
        seen.add(key);

        const analysis = analyzeEditorialLocally({
          title: item.title,
          paragraphs: [item.excerpt || item.title],
          language: feed.language,
          region: feed.scope,
          newspaper: feed.name
        });

        collected.push({
          id: makeArticleId(feed.id, item.link, item.title),
          scope: feed.scope,
          feedName: feed.name,
          language: feed.language,
          date: item.date || getTodayDateString(),
          title: item.title,
          summary: item.excerpt && item.excerpt !== item.title ? item.excerpt : item.title,
          sourceUrl: item.link,
          bcsTags: analysis.bcsTags
        });
      }
    } catch {
      // skip unavailable feed
    }
  }

  return {
    updatedAt: new Date().toISOString(),
    count: collected.length,
    items: collected
  };
}

module.exports = {
  DATA_ROOT,
  ARCHIVE_DIR,
  getTodayDateString,
  loadDayArchive,
  saveDayArchive,
  listAvailableDates,
  syncAllLiveSources,
  syncCurrentAffairsLive
};
