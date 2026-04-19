import type { LessonDetail, Sentence, Word } from './lessons';

export type QuizType = 'multi-choice' | 'typing' | 'assembly' | 'cloze';

interface BaseQuestion {
  id: string;
  type: QuizType;
  prompt: string;
  correctAnswer: string;
}

export interface MultiChoiceQuestion extends BaseQuestion {
  type: 'multi-choice';
  choices: string[];
}

export interface TypingQuestion extends BaseQuestion {
  type: 'typing';
}

export interface AssemblyQuestion extends BaseQuestion {
  type: 'assembly';
  tokens: string[];
  promptSubtitle: string;
}

export interface ClozeQuestion extends BaseQuestion {
  type: 'cloze';
  sentenceWithBlank: string;
  choices: string[];
  promptSubtitle: string;
}

export type QuizQuestion =
  | MultiChoiceQuestion
  | TypingQuestion
  | AssemblyQuestion
  | ClozeQuestion;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors<T>(pool: T[], exclude: T, count: number, key: (x: T) => string): T[] {
  const filtered = pool.filter((x) => key(x) !== key(exclude));
  return shuffle(filtered).slice(0, count);
}

export function generateMultiChoice(lesson: LessonDetail, allWords: Word[]): MultiChoiceQuestion[] {
  return lesson.words.map((w) => {
    const distractors = pickDistractors(allWords, w, 3, (x) => x.id);
    const choices = shuffle([w.meaning_en, ...distractors.map((d) => d.meaning_en)]);
    return {
      id: `mc-${w.id}`,
      type: 'multi-choice',
      prompt: w.hangul,
      correctAnswer: w.meaning_en,
      choices,
    };
  });
}

export function generateTyping(lesson: LessonDetail): TypingQuestion[] {
  return lesson.words.map((w) => ({
    id: `typ-${w.id}`,
    type: 'typing',
    prompt: w.meaning_en,
    correctAnswer: w.hangul,
  }));
}

function splitSentence(hangul: string): string[] {
  return hangul
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function generateAssembly(lesson: LessonDetail): AssemblyQuestion[] {
  return lesson.sentences
    .filter((s) => splitSentence(s.hangul).length >= 2)
    .map((s) => {
      const tokens = splitSentence(s.hangul);
      return {
        id: `asm-${s.id}`,
        type: 'assembly',
        prompt: s.translation_en,
        promptSubtitle: 'Tap the words in order',
        correctAnswer: s.hangul,
        tokens: shuffle(tokens),
      };
    });
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 한글 단어 경계 체크: 공백/문장부호/시작·끝 기준 (ERR-005 — 부분문자열 오매칭 방지)
function hangulWordRegex(word: string) {
  return new RegExp(`(^|[\\s])${escapeRegex(word)}([\\s.,!?~]|$)`);
}

export function generateCloze(lesson: LessonDetail, allWords: Word[]): ClozeQuestion[] {
  const out: ClozeQuestion[] = [];
  for (const s of lesson.sentences) {
    if (s.word_ids.length === 0) continue;
    const targetId = s.word_ids[0];
    const targetWord = lesson.words.find((w) => w.id === targetId) ?? allWords.find((w) => w.id === targetId);
    if (!targetWord) continue;
    const wordRe = hangulWordRegex(targetWord.hangul);
    if (!wordRe.test(s.hangul)) continue;

    const blanked = s.hangul.replace(
      new RegExp(`(^|[\\s])(${escapeRegex(targetWord.hangul)})([\\s.,!?~]|$)`),
      (_m, pre, _w, post) => `${pre}____${post}`,
    );
    const distractors = pickDistractors(allWords, targetWord, 3, (x) => x.id);
    const choices = shuffle([targetWord.hangul, ...distractors.map((d) => d.hangul)]);

    out.push({
      id: `clo-${s.id}`,
      type: 'cloze',
      prompt: s.translation_en,
      promptSubtitle: 'Pick the missing word',
      correctAnswer: targetWord.hangul,
      sentenceWithBlank: blanked,
      choices,
    });
  }
  return out;
}

export function buildQuiz(
  lesson: LessonDetail,
  allWords: Word[],
  types: QuizType[] = ['multi-choice', 'typing', 'assembly', 'cloze'],
  maxQuestions = 12,
): QuizQuestion[] {
  const all: QuizQuestion[] = [];
  if (types.includes('multi-choice')) all.push(...generateMultiChoice(lesson, allWords));
  if (types.includes('typing')) all.push(...generateTyping(lesson));
  if (types.includes('assembly')) all.push(...generateAssembly(lesson));
  if (types.includes('cloze')) all.push(...generateCloze(lesson, allWords));
  return shuffle(all).slice(0, maxQuestions);
}

export function normalizeKorean(text: string): string {
  return text.replace(/\s+/g, '').trim();
}

export function checkAssembly(tokens: string[], correctAnswer: string): boolean {
  return normalizeKorean(tokens.join(' ')) === normalizeKorean(correctAnswer);
}

export function checkTyping(input: string, correctAnswer: string): boolean {
  return normalizeKorean(input) === normalizeKorean(correctAnswer);
}
