import {
  buildQuiz,
  checkAssembly,
  checkTyping,
  normalizeKorean,
  type QuizQuestion,
} from '@/services/quiz-generator';
import type { LessonDetail, Word } from '@/services/lessons';

const allWords: Word[] = [
  { id: 'w1', hangul: '안녕', roman: 'annyeong', meaning_en: 'hi', audio_url: null, topik_level: 1, category: 'greeting' },
  { id: 'w2', hangul: '감사', roman: 'gamsa', meaning_en: 'thanks', audio_url: null, topik_level: 1, category: 'greeting' },
  { id: 'w3', hangul: '미안', roman: 'mian', meaning_en: 'sorry', audio_url: null, topik_level: 1, category: 'greeting' },
  { id: 'w4', hangul: '좋다', roman: 'jota', meaning_en: 'good', audio_url: null, topik_level: 1, category: 'adj' },
];

const mockLesson: LessonDetail = {
  id: 'l1',
  title: 'Test',
  description: null,
  display_order: 1,
  is_premium: false,
  theme: 'test',
  words: allWords.slice(0, 3),
  sentences: [
    {
      id: 's1',
      hangul: '안녕하세요',
      formality: 'haeyo',
      audio_url: null,
      translation_en: 'Hello',
      word_ids: ['w1'],
      topik_level: 1,
    },
    {
      id: 's2',
      hangul: '고마워 친구',
      formality: 'banmal',
      audio_url: null,
      translation_en: 'Thanks friend',
      word_ids: ['w2'],
      topik_level: 1,
    },
  ],
};

describe('Quiz generator', () => {
  describe('normalizeKorean', () => {
    it('strips whitespace', () => {
      expect(normalizeKorean('  안녕  하세요  ')).toBe('안녕하세요');
    });
  });

  describe('checkTyping', () => {
    it('accepts correct answer ignoring whitespace', () => {
      expect(checkTyping('안녕 하세요', '안녕하세요')).toBe(true);
    });
    it('rejects wrong answer', () => {
      expect(checkTyping('미안', '안녕')).toBe(false);
    });
  });

  describe('checkAssembly', () => {
    it('accepts correct token order', () => {
      expect(checkAssembly(['안녕', '친구'], '안녕 친구')).toBe(true);
    });
    it('rejects wrong token order', () => {
      expect(checkAssembly(['친구', '안녕'], '안녕 친구')).toBe(false);
    });
  });

  describe('buildQuiz', () => {
    it('returns questions of allowed types only', () => {
      const q = buildQuiz(mockLesson, allWords, ['multi-choice', 'typing']);
      q.forEach((item: QuizQuestion) => {
        expect(['multi-choice', 'typing']).toContain(item.type);
      });
    });

    it('respects maxQuestions cap', () => {
      const q = buildQuiz(mockLesson, allWords, ['multi-choice', 'typing'], 2);
      expect(q.length).toBeLessThanOrEqual(2);
    });

    it('multi-choice includes 4 choices with correctAnswer present', () => {
      const q = buildQuiz(mockLesson, allWords, ['multi-choice'], 10);
      for (const item of q) {
        if (item.type === 'multi-choice') {
          expect(item.choices.length).toBe(4);
          expect(item.choices).toContain(item.correctAnswer);
        }
      }
    });

    it('assembly tokens reconstruct to the correct answer when ordered properly', () => {
      const q = buildQuiz(mockLesson, allWords, ['assembly'], 10);
      for (const item of q) {
        if (item.type === 'assembly') {
          // Tokens should sum (by any permutation) to same chars
          const combined = [...item.tokens].sort().join('');
          const expected = item.correctAnswer.split(/\s+/).sort().join('');
          expect(combined).toBe(expected);
        }
      }
    });

    it('cloze blanked sentence contains ____ placeholder', () => {
      const q = buildQuiz(mockLesson, allWords, ['cloze'], 10);
      for (const item of q) {
        if (item.type === 'cloze') {
          expect(item.sentenceWithBlank).toContain('____');
          expect(item.choices).toContain(item.correctAnswer);
        }
      }
    });
  });
});
