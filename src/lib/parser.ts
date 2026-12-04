import type { Source } from '../types';

/**
 * Parses the streamed response which has format:
 * <ANSWER>...answer text...</ANSWER>
 * <FOLLOW_UPS><question>...</question>...</FOLLOW_UPS>
 * <SOURCES>{"title":"...","url":"..."}...</SOURCES>
 */
export function parseStreamedResponse(raw: string): {
  answer: string;
  followUps: string[];
  sources: Source[];
} {
  let answer = raw;
  const followUps: string[] = [];
  const sources: Source[] = [];

  // Extract answer from <ANSWER> tags
  const answerMatch = raw.match(/<ANSWER>([\s\S]*?)<\/ANSWER>/);
  if (answerMatch) {
    answer = answerMatch[1].trim();
  } else {
    // If no ANSWER tags yet, strip everything after <SOURCES> or <FOLLOW_UPS>
    const sourcesIdx = raw.indexOf('\n<SOURCES>');
    const followIdx = raw.indexOf('<FOLLOW_UPS>');
    const cutIdx = Math.min(
      sourcesIdx >= 0 ? sourcesIdx : Infinity,
      followIdx >= 0 ? followIdx : Infinity
    );
    if (cutIdx < Infinity) {
      answer = raw.substring(0, cutIdx).trim();
    }
    // Also strip <ANSWER> opening tag if present without closing
    answer = answer.replace(/<ANSWER>/g, '').trim();
  }

  // Extract follow-up questions
  const followUpsMatch = raw.match(/<FOLLOW_UPS>([\s\S]*?)<\/FOLLOW_UPS>/);
  if (followUpsMatch) {
    const questionsRegex = /<question>([\s\S]*?)<\/question>/g;
    let match;
    while ((match = questionsRegex.exec(followUpsMatch[1])) !== null) {
      const q = match[1].trim();
      if (q) followUps.push(q);
    }
  }

  // Extract sources
  const sourcesMatch = raw.match(/<SOURCES>([\s\S]*?)<\/SOURCES>/);
  if (sourcesMatch) {
    const sourceLines = sourcesMatch[1].trim().split('\n');
    for (const line of sourceLines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        // Each line could contain one or more JSON objects concatenated
        // Try to parse each separately
        const jsonMatches = trimmed.match(/\{[^}]+\}/g);
        if (jsonMatches) {
          for (const jsonStr of jsonMatches) {
            const parsed = JSON.parse(jsonStr);
            if (parsed.title && parsed.url) {
              // Deduplicate
              if (!sources.find(s => s.url === parsed.url)) {
                sources.push({ title: parsed.title, url: parsed.url });
              }
            }
          }
        }
      } catch {
        // Skip unparseable lines
      }
    }
  }

  return { answer, followUps, sources };
}

/**
 * Parses stored message content that includes embedded sources
 */
export function parseStoredMessage(content: string): {
  answer: string;
  followUps: string[];
  sources: Source[];
} {
  return parseStreamedResponse(content);
}

/**
 * Extracts a favicon URL from a website URL
 */
export function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return '';
  }
}

/**
 * Extracts the domain name from a URL
 */
export function getDomainName(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace('www.', '');
  } catch {
    return url;
  }
}