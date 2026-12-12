import type { QaEntryRow } from "@/db/schema";
import { normalizeQuestion } from "./normalize";

const STOP_WORDS = new Set([
  "и",
  "в",
  "во",
  "на",
  "с",
  "со",
  "по",
  "у",
  "к",
  "ко",
  "о",
  "об",
  "от",
  "до",
  "для",
  "за",
  "из",
  "при",
  "ли",
  "а",
  "но",
  "не",
  "да",
  "нет",
  "вы",
  "вас",
  "вам",
  "ваш",
  "ваша",
  "ваше",
  "ваши",
  "подскажите",
  "пожалуйста",
  "здравствуйте",
  "привет",
  "можно",
  "есть",
  "будет",
  "или",
  "это",
  "мне",
  "мой",
  "моя",
  "мое",
  "скажите",
  "уточните",
  "делаете",
  "работаете",
  "добрый",
  "день",
  "вечер",
  "утро",
  "какой",
  "какая",
  "какие",
  "какое",
  "нужно",
  "надо",
  "хочу",
  "ли",
  "бы",
  "же",
  "то",
  "как",
  "что",
]);

export function stemWord(word: string): string {
  if (word.length <= 4) return word;
  return word.replace(
    /(иями|ями|ами|ого|ему|ыми|ими|овать|евать|ировать|ать|ять|ить|еть|уть|ость|ение|ание|ием|ией|ой|ей|ом|ем|ам|ям|ах|ях|ов|ев|ий|ый|ая|яя|ое|ее|ие|ые|у|ю|е|а|я|и|ы)$/u,
    ""
  );
}

function getMeaningfulTokens(text: string): string[] {
  const normalized = normalizeQuestion(text);
  if (!normalized) return [];

  const unique = new Set<string>();
  for (const token of normalized.split(" ")) {
    if (token.length < 2) continue;
    if (STOP_WORDS.has(token)) continue;
    unique.add(stemWord(token));
  }
  return Array.from(unique);
}

export function extractKeywords(question: string): string {
  const normalized = normalizeQuestion(question);
  if (!normalized) return "";

  const keywords: string[] = [];
  for (const token of normalized.split(" ")) {
    if (token.length < 3 || STOP_WORDS.has(token)) continue;
    if (!keywords.includes(token)) {
      keywords.push(token);
    }
    if (keywords.length >= 6) break;
  }
  return keywords.join(", ");
}

function splitKeywordPhrases(rawKeywords: string): string[] {
  if (!rawKeywords.trim()) return [];
  return rawKeywords
    .split(",")
    .map((part) => normalizeQuestion(part))
    .filter((part) => part.length >= 2);
}

export function findBestQaMatch(
  question: string,
  entries: QaEntryRow[]
): QaEntryRow | null {
  const activeEntries = entries.filter((entry) => entry.isActive);
  if (activeEntries.length === 0) return null;

  const normalizedQuery = normalizeQuestion(question);
  if (!normalizedQuery) return null;

  const sortedEntries = [...activeEntries].sort((a, b) => {
    if (a.source !== b.source) {
      return a.source === "admin" ? -1 : 1;
    }
    return b.hits - a.hits;
  });

  const exactMatch = sortedEntries.find(
    (entry) => normalizeQuestion(entry.question) === normalizedQuery
  );
  if (exactMatch) return exactMatch;

  if (normalizedQuery.length >= 10) {
    for (const entry of sortedEntries) {
      const normEntry = normalizeQuestion(entry.question);
      if (!normEntry) continue;
      if (
        normEntry.includes(normalizedQuery) ||
        normalizedQuery.includes(normEntry)
      ) {
        const minLen = Math.min(normEntry.length, normalizedQuery.length);
        const maxLen = Math.max(normEntry.length, normalizedQuery.length);
        if (maxLen > 0 && minLen / maxLen >= 0.65) {
          return entry;
        }
      }
    }
  }

  const queryTokens = getMeaningfulTokens(question);
  if (queryTokens.length === 0) return null;

  let bestCandidate: { entry: QaEntryRow; score: number } | null = null;

  for (const entry of sortedEntries) {
    const entryQuestionTokens = new Set(getMeaningfulTokens(entry.question));
    const keywordPhrases = splitKeywordPhrases(entry.keywords);
    const entryKeywordTokens = new Set<string>();
    for (const phrase of keywordPhrases) {
      for (const t of getMeaningfulTokens(phrase)) {
        entryKeywordTokens.add(t);
      }
    }

    let matchedCount = 0;
    for (const qt of queryTokens) {
      if (entryQuestionTokens.has(qt) || entryKeywordTokens.has(qt)) {
        matchedCount += 1;
      }
    }

    let phraseBoost = 0;
    for (const phrase of keywordPhrases) {
      if (phrase.length >= 4 && normalizedQuery.includes(phrase)) {
        phraseBoost = Math.max(phraseBoost, 0.25);
      }
    }

    const queryCoverage = matchedCount / queryTokens.length;
    const score = Math.min(1, queryCoverage + phraseBoost);

    const enoughMatches =
      matchedCount >= 2 ||
      (queryTokens.length === 1 && matchedCount === 1) ||
      (matchedCount === 1 && phraseBoost > 0);

    if (score >= 0.62 && enoughMatches) {
      if (!bestCandidate || score > bestCandidate.score) {
        bestCandidate = { entry, score };
      }
    }
  }

  return bestCandidate?.entry ?? null;
}
