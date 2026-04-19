import { getDb } from './db';

export interface SeedWord {
  id: string;
  hangul: string;
  roman: string;
  meaning_en: string;
  topik_level: number;
  category: string;
}

export interface SeedSentence {
  id: string;
  hangul: string;
  formality: 'banmal' | 'haeyo' | 'hapsyo';
  translation_en: string;
  word_ids: string[];
  topik_level: number;
}

export interface SeedLesson {
  id: string;
  title: string;
  description: string;
  display_order: number;
  is_premium: boolean;
  theme: string;
  word_ids: string[];
  sentence_ids: string[];
}

export const SEED_WORDS: SeedWord[] = [
  // Lesson 1 · Greetings
  { id: 'w-annyeong', hangul: '안녕', roman: 'annyeong', meaning_en: 'hi / hello', topik_level: 1, category: 'greeting' },
  { id: 'w-gamsa', hangul: '감사', roman: 'gamsa', meaning_en: 'thanks', topik_level: 1, category: 'greeting' },
  { id: 'w-mianhae', hangul: '미안', roman: 'mian', meaning_en: 'sorry', topik_level: 1, category: 'greeting' },
  { id: 'w-jota', hangul: '좋다', roman: 'jota', meaning_en: 'to be good', topik_level: 1, category: 'adjective' },
  { id: 'w-silta', hangul: '싫다', roman: 'silta', meaning_en: 'to dislike', topik_level: 1, category: 'adjective' },

  // Lesson 2 · People
  { id: 'w-na', hangul: '나', roman: 'na', meaning_en: 'I (casual)', topik_level: 1, category: 'pronoun' },
  { id: 'w-neo', hangul: '너', roman: 'neo', meaning_en: 'you (casual)', topik_level: 1, category: 'pronoun' },
  { id: 'w-chingu', hangul: '친구', roman: 'chingu', meaning_en: 'friend', topik_level: 1, category: 'people' },
  { id: 'w-seonsaengnim', hangul: '선생님', roman: 'seonsaengnim', meaning_en: 'teacher', topik_level: 1, category: 'people' },
  { id: 'w-gajok', hangul: '가족', roman: 'gajok', meaning_en: 'family', topik_level: 1, category: 'people' },

  // Lesson 3 · Food
  { id: 'w-bap', hangul: '밥', roman: 'bap', meaning_en: 'rice / meal', topik_level: 1, category: 'food' },
  { id: 'w-mul', hangul: '물', roman: 'mul', meaning_en: 'water', topik_level: 1, category: 'food' },
  { id: 'w-keopi', hangul: '커피', roman: 'keopi', meaning_en: 'coffee', topik_level: 1, category: 'food' },
  { id: 'w-sagwa', hangul: '사과', roman: 'sagwa', meaning_en: 'apple', topik_level: 1, category: 'food' },
  { id: 'w-ppang', hangul: '빵', roman: 'ppang', meaning_en: 'bread', topik_level: 1, category: 'food' },

  // Lesson 4 · Actions
  { id: 'w-gada', hangul: '가다', roman: 'gada', meaning_en: 'to go', topik_level: 1, category: 'verb' },
  { id: 'w-oda', hangul: '오다', roman: 'oda', meaning_en: 'to come', topik_level: 1, category: 'verb' },
  { id: 'w-meokda', hangul: '먹다', roman: 'meokda', meaning_en: 'to eat', topik_level: 1, category: 'verb' },
  { id: 'w-masida', hangul: '마시다', roman: 'masida', meaning_en: 'to drink', topik_level: 1, category: 'verb' },
  { id: 'w-jada', hangul: '자다', roman: 'jada', meaning_en: 'to sleep', topik_level: 1, category: 'verb' },

  // Lesson 5 · Sino-Korean numbers
  { id: 'w-il', hangul: '일', roman: 'il', meaning_en: 'one (Sino)', topik_level: 1, category: 'number' },
  { id: 'w-i2', hangul: '이', roman: 'i', meaning_en: 'two (Sino)', topik_level: 1, category: 'number' },
  { id: 'w-sam', hangul: '삼', roman: 'sam', meaning_en: 'three (Sino)', topik_level: 1, category: 'number' },
  { id: 'w-sip', hangul: '십', roman: 'sip', meaning_en: 'ten (Sino)', topik_level: 1, category: 'number' },
  { id: 'w-won', hangul: '원', roman: 'won', meaning_en: 'won (currency)', topik_level: 1, category: 'number' },

  // Lesson 6 · Native numbers
  { id: 'w-hana', hangul: '하나', roman: 'hana', meaning_en: 'one (native)', topik_level: 1, category: 'number' },
  { id: 'w-dul', hangul: '둘', roman: 'dul', meaning_en: 'two (native)', topik_level: 1, category: 'number' },
  { id: 'w-set', hangul: '셋', roman: 'set', meaning_en: 'three (native)', topik_level: 1, category: 'number' },
  { id: 'w-yeol', hangul: '열', roman: 'yeol', meaning_en: 'ten (native)', topik_level: 1, category: 'number' },
  { id: 'w-myeong', hangul: '명', roman: 'myeong', meaning_en: 'person (counter)', topik_level: 1, category: 'counter' },

  // Lesson 7 · Days of the week
  { id: 'w-woryoil', hangul: '월요일', roman: 'woryoil', meaning_en: 'Monday', topik_level: 1, category: 'time' },
  { id: 'w-hwayoil', hangul: '화요일', roman: 'hwayoil', meaning_en: 'Tuesday', topik_level: 1, category: 'time' },
  { id: 'w-suyoil', hangul: '수요일', roman: 'suyoil', meaning_en: 'Wednesday', topik_level: 1, category: 'time' },
  { id: 'w-geumyoil', hangul: '금요일', roman: 'geumyoil', meaning_en: 'Friday', topik_level: 1, category: 'time' },
  { id: 'w-juma', hangul: '주말', roman: 'jumal', meaning_en: 'weekend', topik_level: 1, category: 'time' },

  // Lesson 8 · Time of day
  { id: 'w-achim', hangul: '아침', roman: 'achim', meaning_en: 'morning', topik_level: 1, category: 'time' },
  { id: 'w-jeomsim', hangul: '점심', roman: 'jeomsim', meaning_en: 'lunch / noon', topik_level: 1, category: 'time' },
  { id: 'w-jeonyeok', hangul: '저녁', roman: 'jeonyeok', meaning_en: 'evening / dinner', topik_level: 1, category: 'time' },
  { id: 'w-bam', hangul: '밤', roman: 'bam', meaning_en: 'night', topik_level: 1, category: 'time' },
  { id: 'w-sigan', hangul: '시간', roman: 'sigan', meaning_en: 'hour / time', topik_level: 1, category: 'time' },

  // Lesson 9 · Extended family
  { id: 'w-eomma', hangul: '엄마', roman: 'eomma', meaning_en: 'mom', topik_level: 1, category: 'people' },
  { id: 'w-appa', hangul: '아빠', roman: 'appa', meaning_en: 'dad', topik_level: 1, category: 'people' },
  { id: 'w-hyeong', hangul: '형', roman: 'hyeong', meaning_en: 'older brother (for male)', topik_level: 1, category: 'people' },
  { id: 'w-nuna', hangul: '누나', roman: 'nuna', meaning_en: 'older sister (for male)', topik_level: 1, category: 'people' },
  { id: 'w-dongsaeng', hangul: '동생', roman: 'dongsaeng', meaning_en: 'younger sibling', topik_level: 1, category: 'people' },

  // Lesson 10 · Body parts
  { id: 'w-meori', hangul: '머리', roman: 'meori', meaning_en: 'head / hair', topik_level: 1, category: 'body' },
  { id: 'w-nun', hangul: '눈', roman: 'nun', meaning_en: 'eye', topik_level: 1, category: 'body' },
  { id: 'w-ip', hangul: '입', roman: 'ip', meaning_en: 'mouth', topik_level: 1, category: 'body' },
  { id: 'w-son', hangul: '손', roman: 'son', meaning_en: 'hand', topik_level: 1, category: 'body' },
  { id: 'w-bal', hangul: '발', roman: 'bal', meaning_en: 'foot', topik_level: 1, category: 'body' },

  // Lesson 11 · Colors
  { id: 'w-hayan', hangul: '하얀색', roman: 'hayansaek', meaning_en: 'white', topik_level: 1, category: 'color' },
  { id: 'w-kkaman', hangul: '까만색', roman: 'kkamansaek', meaning_en: 'black', topik_level: 1, category: 'color' },
  { id: 'w-ppalgan', hangul: '빨간색', roman: 'ppalgansaek', meaning_en: 'red', topik_level: 1, category: 'color' },
  { id: 'w-paran', hangul: '파란색', roman: 'paransaek', meaning_en: 'blue', topik_level: 1, category: 'color' },
  { id: 'w-noran', hangul: '노란색', roman: 'noransaek', meaning_en: 'yellow', topik_level: 1, category: 'color' },

  // Lesson 12 · Clothing
  { id: 'w-ot', hangul: '옷', roman: 'ot', meaning_en: 'clothes', topik_level: 1, category: 'clothing' },
  { id: 'w-sinbal', hangul: '신발', roman: 'sinbal', meaning_en: 'shoes', topik_level: 1, category: 'clothing' },
  { id: 'w-moja', hangul: '모자', roman: 'moja', meaning_en: 'hat', topik_level: 1, category: 'clothing' },
  { id: 'w-baji', hangul: '바지', roman: 'baji', meaning_en: 'pants', topik_level: 1, category: 'clothing' },
  { id: 'w-chima', hangul: '치마', roman: 'chima', meaning_en: 'skirt', topik_level: 1, category: 'clothing' },

  // Lesson 13 · Weather
  { id: 'w-nalssi', hangul: '날씨', roman: 'nalssi', meaning_en: 'weather', topik_level: 1, category: 'weather' },
  { id: 'w-bi', hangul: '비', roman: 'bi', meaning_en: 'rain', topik_level: 1, category: 'weather' },
  { id: 'w-gureum', hangul: '구름', roman: 'gureum', meaning_en: 'cloud', topik_level: 1, category: 'weather' },
  { id: 'w-baram', hangul: '바람', roman: 'baram', meaning_en: 'wind', topik_level: 1, category: 'weather' },
  { id: 'w-deopda', hangul: '덥다', roman: 'deopda', meaning_en: 'to be hot', topik_level: 1, category: 'weather' },

  // Lesson 14 · Seasons
  { id: 'w-bom', hangul: '봄', roman: 'bom', meaning_en: 'spring', topik_level: 1, category: 'season' },
  { id: 'w-yeoreum', hangul: '여름', roman: 'yeoreum', meaning_en: 'summer', topik_level: 1, category: 'season' },
  { id: 'w-gaeul', hangul: '가을', roman: 'gaeul', meaning_en: 'autumn', topik_level: 1, category: 'season' },
  { id: 'w-gyeoul', hangul: '겨울', roman: 'gyeoul', meaning_en: 'winter', topik_level: 1, category: 'season' },
  { id: 'w-chupda', hangul: '춥다', roman: 'chupda', meaning_en: 'to be cold', topik_level: 1, category: 'weather' },

  // Lesson 15 · Shopping
  { id: 'w-don', hangul: '돈', roman: 'don', meaning_en: 'money', topik_level: 1, category: 'shopping' },
  { id: 'w-gage', hangul: '가게', roman: 'gage', meaning_en: 'shop / store', topik_level: 1, category: 'shopping' },
  { id: 'w-sada', hangul: '사다', roman: 'sada', meaning_en: 'to buy', topik_level: 1, category: 'verb' },
  { id: 'w-palda', hangul: '팔다', roman: 'palda', meaning_en: 'to sell', topik_level: 1, category: 'verb' },
  { id: 'w-eolma', hangul: '얼마', roman: 'eolma', meaning_en: 'how much', topik_level: 1, category: 'shopping' },

  // Lesson 16 · Restaurant
  { id: 'w-siksa', hangul: '식사', roman: 'siksa', meaning_en: 'meal', topik_level: 1, category: 'food' },
  { id: 'w-sikdang', hangul: '식당', roman: 'sikdang', meaning_en: 'restaurant', topik_level: 1, category: 'place' },
  { id: 'w-menyu', hangul: '메뉴', roman: 'menyu', meaning_en: 'menu', topik_level: 1, category: 'food' },
  { id: 'w-juseyo', hangul: '주세요', roman: 'juseyo', meaning_en: 'please give me', topik_level: 1, category: 'phrase' },
  { id: 'w-masitda', hangul: '맛있다', roman: 'masitda', meaning_en: 'to be tasty', topik_level: 1, category: 'adjective' },

  // Lesson 17 · Directions
  { id: 'w-eodi', hangul: '어디', roman: 'eodi', meaning_en: 'where', topik_level: 1, category: 'question' },
  { id: 'w-yeogi', hangul: '여기', roman: 'yeogi', meaning_en: 'here', topik_level: 1, category: 'location' },
  { id: 'w-geogi', hangul: '거기', roman: 'geogi', meaning_en: 'there', topik_level: 1, category: 'location' },
  { id: 'w-oreunjjok', hangul: '오른쪽', roman: 'oreunjjok', meaning_en: 'right side', topik_level: 1, category: 'location' },
  { id: 'w-oenjjok', hangul: '왼쪽', roman: 'oenjjok', meaning_en: 'left side', topik_level: 1, category: 'location' },

  // Lesson 18 · Transportation
  { id: 'w-beoseu', hangul: '버스', roman: 'beoseu', meaning_en: 'bus', topik_level: 1, category: 'transport' },
  { id: 'w-jihacheol', hangul: '지하철', roman: 'jihacheol', meaning_en: 'subway', topik_level: 1, category: 'transport' },
  { id: 'w-taeksi', hangul: '택시', roman: 'taeksi', meaning_en: 'taxi', topik_level: 1, category: 'transport' },
  { id: 'w-cha', hangul: '차', roman: 'cha', meaning_en: 'car', topik_level: 1, category: 'transport' },
  { id: 'w-gireogi', hangul: '기차', roman: 'gicha', meaning_en: 'train', topik_level: 1, category: 'transport' },

  // Lesson 19 · Feelings
  { id: 'w-gippeuda', hangul: '기쁘다', roman: 'gippeuda', meaning_en: 'to be happy', topik_level: 1, category: 'emotion' },
  { id: 'w-seulpeuda', hangul: '슬프다', roman: 'seulpeuda', meaning_en: 'to be sad', topik_level: 1, category: 'emotion' },
  { id: 'w-hwanada', hangul: '화나다', roman: 'hwanada', meaning_en: 'to be angry', topik_level: 1, category: 'emotion' },
  { id: 'w-pigonhada', hangul: '피곤하다', roman: 'pigonhada', meaning_en: 'to be tired', topik_level: 1, category: 'emotion' },
  { id: 'w-simsimhada', hangul: '심심하다', roman: 'simsimhada', meaning_en: 'to be bored', topik_level: 1, category: 'emotion' },

  // Lesson 20 · Hobbies
  { id: 'w-eumak', hangul: '음악', roman: 'eumak', meaning_en: 'music', topik_level: 1, category: 'hobby' },
  { id: 'w-yeonghwa', hangul: '영화', roman: 'yeonghwa', meaning_en: 'movie', topik_level: 1, category: 'hobby' },
  { id: 'w-chaek', hangul: '책', roman: 'chaek', meaning_en: 'book', topik_level: 1, category: 'hobby' },
  { id: 'w-undong', hangul: '운동', roman: 'undong', meaning_en: 'exercise', topik_level: 1, category: 'hobby' },
  { id: 'w-yeohaeng', hangul: '여행', roman: 'yeohaeng', meaning_en: 'travel', topik_level: 1, category: 'hobby' },

  // Lesson 21 · Adjectives (premium)
  { id: 'w-keuda', hangul: '크다', roman: 'keuda', meaning_en: 'to be big', topik_level: 1, category: 'adjective' },
  { id: 'w-jakda', hangul: '작다', roman: 'jakda', meaning_en: 'to be small', topik_level: 1, category: 'adjective' },
  { id: 'w-ppareuda', hangul: '빠르다', roman: 'ppareuda', meaning_en: 'to be fast', topik_level: 1, category: 'adjective' },
  { id: 'w-neurida', hangul: '느리다', roman: 'neurida', meaning_en: 'to be slow', topik_level: 1, category: 'adjective' },
  { id: 'w-yeppeuda', hangul: '예쁘다', roman: 'yeppeuda', meaning_en: 'to be pretty', topik_level: 1, category: 'adjective' },

  // Lesson 22 · Locations (premium)
  { id: 'w-jip', hangul: '집', roman: 'jip', meaning_en: 'house / home', topik_level: 1, category: 'place' },
  { id: 'w-hakgyo', hangul: '학교', roman: 'hakgyo', meaning_en: 'school', topik_level: 1, category: 'place' },
  { id: 'w-hoesa', hangul: '회사', roman: 'hoesa', meaning_en: 'company / work', topik_level: 1, category: 'place' },
  { id: 'w-gongwon', hangul: '공원', roman: 'gongwon', meaning_en: 'park', topik_level: 1, category: 'place' },
  { id: 'w-byeongwon', hangul: '병원', roman: 'byeongwon', meaning_en: 'hospital', topik_level: 1, category: 'place' },

  // Lesson 23 · Home items (premium)
  { id: 'w-bang', hangul: '방', roman: 'bang', meaning_en: 'room', topik_level: 1, category: 'home' },
  { id: 'w-chimdae', hangul: '침대', roman: 'chimdae', meaning_en: 'bed', topik_level: 1, category: 'home' },
  { id: 'w-chaeksang', hangul: '책상', roman: 'chaeksang', meaning_en: 'desk', topik_level: 1, category: 'home' },
  { id: 'w-uija', hangul: '의자', roman: 'uija', meaning_en: 'chair', topik_level: 1, category: 'home' },
  { id: 'w-mun', hangul: '문', roman: 'mun', meaning_en: 'door', topik_level: 1, category: 'home' },

  // Lesson 24 · School (premium)
  { id: 'w-haksaeng', hangul: '학생', roman: 'haksaeng', meaning_en: 'student', topik_level: 1, category: 'school' },
  { id: 'w-gyosil', hangul: '교실', roman: 'gyosil', meaning_en: 'classroom', topik_level: 1, category: 'school' },
  { id: 'w-sukjae', hangul: '숙제', roman: 'sukjae', meaning_en: 'homework', topik_level: 1, category: 'school' },
  { id: 'w-sihom', hangul: '시험', roman: 'siheom', meaning_en: 'exam', topik_level: 1, category: 'school' },
  { id: 'w-baewuda', hangul: '배우다', roman: 'baeuda', meaning_en: 'to learn', topik_level: 1, category: 'verb' },

  // Lesson 25 · More verbs (premium)
  { id: 'w-boda', hangul: '보다', roman: 'boda', meaning_en: 'to see / watch', topik_level: 1, category: 'verb' },
  { id: 'w-deutda', hangul: '듣다', roman: 'deutda', meaning_en: 'to listen', topik_level: 1, category: 'verb' },
  { id: 'w-malhada', hangul: '말하다', roman: 'malhada', meaning_en: 'to speak', topik_level: 1, category: 'verb' },
  { id: 'w-ilgda', hangul: '읽다', roman: 'ikda', meaning_en: 'to read', topik_level: 1, category: 'verb' },
  { id: 'w-sseuda', hangul: '쓰다', roman: 'sseuda', meaning_en: 'to write', topik_level: 1, category: 'verb' },

  // Lesson 26 · Questions (premium)
  { id: 'w-mueot', hangul: '무엇', roman: 'mueot', meaning_en: 'what', topik_level: 1, category: 'question' },
  { id: 'w-nugu', hangul: '누구', roman: 'nugu', meaning_en: 'who', topik_level: 1, category: 'question' },
  { id: 'w-wae', hangul: '왜', roman: 'wae', meaning_en: 'why', topik_level: 1, category: 'question' },
  { id: 'w-eonje', hangul: '언제', roman: 'eonje', meaning_en: 'when', topik_level: 1, category: 'question' },
  { id: 'w-eotteohke', hangul: '어떻게', roman: 'eotteoke', meaning_en: 'how', topik_level: 1, category: 'question' },

  // Lesson 27 · Time expressions (premium)
  { id: 'w-eoje', hangul: '어제', roman: 'eoje', meaning_en: 'yesterday', topik_level: 1, category: 'time' },
  { id: 'w-oneul', hangul: '오늘', roman: 'oneul', meaning_en: 'today', topik_level: 1, category: 'time' },
  { id: 'w-naeil', hangul: '내일', roman: 'naeil', meaning_en: 'tomorrow', topik_level: 1, category: 'time' },
  { id: 'w-jigeum', hangul: '지금', roman: 'jigeum', meaning_en: 'now', topik_level: 1, category: 'time' },
  { id: 'w-najung', hangul: '나중에', roman: 'najunge', meaning_en: 'later', topik_level: 1, category: 'time' },

  // Lesson 28 · TOPIK high-frequency (premium)
  { id: 'w-saram', hangul: '사람', roman: 'saram', meaning_en: 'person', topik_level: 1, category: 'people' },
  { id: 'w-il2', hangul: '일', roman: 'il', meaning_en: 'work / task', topik_level: 1, category: 'general' },
  { id: 'w-mal', hangul: '말', roman: 'mal', meaning_en: 'words / speech', topik_level: 1, category: 'general' },
  { id: 'w-gil', hangul: '길', roman: 'gil', meaning_en: 'road / way', topik_level: 1, category: 'general' },
  { id: 'w-maeum', hangul: '마음', roman: 'maeum', meaning_en: 'heart / mind', topik_level: 1, category: 'general' },

  // Lesson 29 · K-Drama phrases (premium)
  { id: 'w-jeongmal', hangul: '정말', roman: 'jeongmal', meaning_en: 'really', topik_level: 1, category: 'adverb' },
  { id: 'w-saranghae', hangul: '사랑해', roman: 'saranghae', meaning_en: 'I love you (casual)', topik_level: 1, category: 'phrase' },
  { id: 'w-bogosipeo', hangul: '보고싶어', roman: 'bogosipeo', meaning_en: 'I miss you', topik_level: 1, category: 'phrase' },
  { id: 'w-daebak', hangul: '대박', roman: 'daebak', meaning_en: 'awesome / daebak', topik_level: 1, category: 'slang' },
  { id: 'w-hwaiting', hangul: '화이팅', roman: 'hwaiting', meaning_en: 'fighting / go for it!', topik_level: 1, category: 'slang' },

  // Lesson 30 · Office (premium)
  { id: 'w-ilhada', hangul: '일하다', roman: 'ilhada', meaning_en: 'to work', topik_level: 1, category: 'verb' },
  { id: 'w-hoeui', hangul: '회의', roman: 'hoeui', meaning_en: 'meeting', topik_level: 1, category: 'work' },
  { id: 'w-imeil', hangul: '이메일', roman: 'imeil', meaning_en: 'email', topik_level: 1, category: 'work' },
  { id: 'w-jeonhwa', hangul: '전화', roman: 'jeonhwa', meaning_en: 'phone call', topik_level: 1, category: 'work' },
  { id: 'w-balpyo', hangul: '발표', roman: 'balpyo', meaning_en: 'presentation', topik_level: 1, category: 'work' },
];

export const SEED_SENTENCES: SeedSentence[] = [
  // Lesson 1 · Greetings & Thanks
  { id: 's-001', hangul: '안녕!', formality: 'banmal', translation_en: 'Hi!', word_ids: ['w-annyeong'], topik_level: 1 },
  { id: 's-002', hangul: '안녕하세요.', formality: 'haeyo', translation_en: 'Hello.', word_ids: ['w-annyeong'], topik_level: 1 },
  { id: 's-003', hangul: '안녕하십니까?', formality: 'hapsyo', translation_en: 'How do you do?', word_ids: ['w-annyeong'], topik_level: 1 },
  { id: 's-004', hangul: '고마워.', formality: 'banmal', translation_en: 'Thanks.', word_ids: ['w-gamsa'], topik_level: 1 },
  { id: 's-005', hangul: '감사합니다.', formality: 'hapsyo', translation_en: 'Thank you.', word_ids: ['w-gamsa'], topik_level: 1 },
  { id: 's-006', hangul: '미안해.', formality: 'banmal', translation_en: "I'm sorry.", word_ids: ['w-mianhae'], topik_level: 1 },
  { id: 's-007', hangul: '미안해요.', formality: 'haeyo', translation_en: "I'm sorry.", word_ids: ['w-mianhae'], topik_level: 1 },
  { id: 's-008', hangul: '좋아요.', formality: 'haeyo', translation_en: "It's good.", word_ids: ['w-jota'], topik_level: 1 },
  { id: 's-009', hangul: '싫어요.', formality: 'haeyo', translation_en: "I don't like it.", word_ids: ['w-silta'], topik_level: 1 },

  // Lesson 2 · People
  { id: 's-010', hangul: '나는 친구야.', formality: 'banmal', translation_en: "I'm a friend.", word_ids: ['w-na', 'w-chingu'], topik_level: 1 },
  { id: 's-011', hangul: '저는 학생이에요.', formality: 'haeyo', translation_en: "I'm a student.", word_ids: [], topik_level: 1 },
  { id: 's-012', hangul: '너는 선생님이야?', formality: 'banmal', translation_en: 'Are you a teacher?', word_ids: ['w-neo', 'w-seonsaengnim'], topik_level: 1 },
  { id: 's-013', hangul: '선생님이세요?', formality: 'haeyo', translation_en: 'Are you a teacher?', word_ids: ['w-seonsaengnim'], topik_level: 1 },
  { id: 's-014', hangul: '가족이 어디 있어요?', formality: 'haeyo', translation_en: 'Where is your family?', word_ids: ['w-gajok'], topik_level: 1 },

  // Lesson 3 · Food
  { id: 's-015', hangul: '밥 먹어.', formality: 'banmal', translation_en: 'Eat your meal.', word_ids: ['w-bap', 'w-meokda'], topik_level: 1 },
  { id: 's-016', hangul: '밥 먹어요.', formality: 'haeyo', translation_en: 'Eat your meal.', word_ids: ['w-bap', 'w-meokda'], topik_level: 1 },
  { id: 's-017', hangul: '식사하세요.', formality: 'haeyo', translation_en: 'Please eat.', word_ids: [], topik_level: 1 },
  { id: 's-018', hangul: '물 주세요.', formality: 'haeyo', translation_en: 'Water, please.', word_ids: ['w-mul'], topik_level: 1 },
  { id: 's-019', hangul: '커피 마실래?', formality: 'banmal', translation_en: 'Want some coffee?', word_ids: ['w-keopi', 'w-masida'], topik_level: 1 },
  { id: 's-020', hangul: '커피 한 잔 주세요.', formality: 'haeyo', translation_en: 'One coffee, please.', word_ids: ['w-keopi'], topik_level: 1 },
  { id: 's-021', hangul: '사과가 맛있어요.', formality: 'haeyo', translation_en: 'The apple is delicious.', word_ids: ['w-sagwa'], topik_level: 1 },
  { id: 's-022', hangul: '빵 좋아해.', formality: 'banmal', translation_en: 'I like bread.', word_ids: ['w-ppang', 'w-jota'], topik_level: 1 },
  { id: 's-023', hangul: '빵을 먹어요.', formality: 'haeyo', translation_en: 'I eat bread.', word_ids: ['w-ppang', 'w-meokda'], topik_level: 1 },

  // Lesson 4 · Actions
  { id: 's-024', hangul: '나 가.', formality: 'banmal', translation_en: "I'm going.", word_ids: ['w-na', 'w-gada'], topik_level: 1 },
  { id: 's-025', hangul: '가요.', formality: 'haeyo', translation_en: 'I go.', word_ids: ['w-gada'], topik_level: 1 },
  { id: 's-026', hangul: '갑니다.', formality: 'hapsyo', translation_en: 'I go.', word_ids: ['w-gada'], topik_level: 1 },
  { id: 's-027', hangul: '와요.', formality: 'haeyo', translation_en: 'Come.', word_ids: ['w-oda'], topik_level: 1 },
  { id: 's-028', hangul: '잘 자.', formality: 'banmal', translation_en: 'Good night.', word_ids: ['w-jada'], topik_level: 1 },
  { id: 's-029', hangul: '잘 자요.', formality: 'haeyo', translation_en: 'Good night.', word_ids: ['w-jada'], topik_level: 1 },
  { id: 's-030', hangul: '안녕히 주무세요.', formality: 'hapsyo', translation_en: 'Good night (respectful).', word_ids: ['w-jada'], topik_level: 1 },

  // Lesson 5 · Sino-Korean numbers
  { id: 's-031', hangul: '일 번이에요.', formality: 'haeyo', translation_en: "It's number one.", word_ids: ['w-il'], topik_level: 1 },
  { id: 's-032', hangul: '이 층이에요.', formality: 'haeyo', translation_en: "It's the second floor.", word_ids: ['w-i2'], topik_level: 1 },
  { id: 's-033', hangul: '삼 분만요.', formality: 'haeyo', translation_en: 'Just three minutes.', word_ids: ['w-sam'], topik_level: 1 },
  { id: 's-034', hangul: '십 분 후에.', formality: 'haeyo', translation_en: 'In ten minutes.', word_ids: ['w-sip'], topik_level: 1 },
  { id: 's-035', hangul: '백 원이에요.', formality: 'haeyo', translation_en: "It's 100 won.", word_ids: ['w-won'], topik_level: 1 },
  { id: 's-036', hangul: '천 원입니다.', formality: 'hapsyo', translation_en: "It's 1,000 won.", word_ids: ['w-won'], topik_level: 1 },
  { id: 's-037', hangul: '만 원이야.', formality: 'banmal', translation_en: "It's 10,000 won.", word_ids: ['w-won'], topik_level: 1 },
  { id: 's-038', hangul: '이 더하기 일은 삼.', formality: 'banmal', translation_en: 'Two plus one is three.', word_ids: ['w-il', 'w-i2', 'w-sam'], topik_level: 1 },
  { id: 's-039', hangul: '이천 원입니다.', formality: 'hapsyo', translation_en: "It's 2,000 won.", word_ids: ['w-i2', 'w-won'], topik_level: 1 },
  { id: 's-040', hangul: '일월이에요.', formality: 'haeyo', translation_en: "It's January.", word_ids: ['w-il'], topik_level: 1 },

  // Lesson 6 · Native numbers
  { id: 's-041', hangul: '하나만 주세요.', formality: 'haeyo', translation_en: 'Just one, please.', word_ids: ['w-hana'], topik_level: 1 },
  { id: 's-042', hangul: '둘이 갈래?', formality: 'banmal', translation_en: 'Shall we two go?', word_ids: ['w-dul'], topik_level: 1 },
  { id: 's-043', hangul: '셋을 세요.', formality: 'haeyo', translation_en: 'Count to three.', word_ids: ['w-set'], topik_level: 1 },
  { id: 's-044', hangul: '열 개 주세요.', formality: 'haeyo', translation_en: 'Ten, please.', word_ids: ['w-yeol'], topik_level: 1 },
  { id: 's-045', hangul: '한 명이에요.', formality: 'haeyo', translation_en: "It's one person.", word_ids: ['w-myeong'], topik_level: 1 },
  { id: 's-046', hangul: '두 명이에요.', formality: 'haeyo', translation_en: "It's two people.", word_ids: ['w-myeong'], topik_level: 1 },
  { id: 's-047', hangul: '친구 세 명이야.', formality: 'banmal', translation_en: 'Three friends.', word_ids: ['w-chingu', 'w-myeong'], topik_level: 1 },
  { id: 's-048', hangul: '하나, 둘, 셋!', formality: 'banmal', translation_en: 'One, two, three!', word_ids: ['w-hana', 'w-dul', 'w-set'], topik_level: 1 },
  { id: 's-049', hangul: '열 명 모였어요.', formality: 'haeyo', translation_en: 'Ten people gathered.', word_ids: ['w-yeol', 'w-myeong'], topik_level: 1 },
  { id: 's-050', hangul: '가족이 몇 명이에요?', formality: 'haeyo', translation_en: 'How many in your family?', word_ids: ['w-gajok', 'w-myeong'], topik_level: 1 },

  // Lesson 7 · Days of the week
  { id: 's-051', hangul: '오늘은 월요일이에요.', formality: 'haeyo', translation_en: "Today is Monday.", word_ids: ['w-woryoil'], topik_level: 1 },
  { id: 's-052', hangul: '화요일에 만나자.', formality: 'banmal', translation_en: "Let's meet Tuesday.", word_ids: ['w-hwayoil'], topik_level: 1 },
  { id: 's-053', hangul: '수요일에 시간 있어요?', formality: 'haeyo', translation_en: 'Free on Wednesday?', word_ids: ['w-suyoil'], topik_level: 1 },
  { id: 's-054', hangul: '금요일이다!', formality: 'banmal', translation_en: "It's Friday!", word_ids: ['w-geumyoil'], topik_level: 1 },
  { id: 's-055', hangul: '주말 잘 보내요.', formality: 'haeyo', translation_en: 'Have a good weekend.', word_ids: ['w-juma'], topik_level: 1 },
  { id: 's-056', hangul: '주말에 쉬어.', formality: 'banmal', translation_en: 'Rest on the weekend.', word_ids: ['w-juma'], topik_level: 1 },
  { id: 's-057', hangul: '수요일까지 드리겠습니다.', formality: 'hapsyo', translation_en: "I'll deliver by Wednesday.", word_ids: ['w-suyoil'], topik_level: 1 },
  { id: 's-058', hangul: '월요일이 싫어.', formality: 'banmal', translation_en: 'I hate Mondays.', word_ids: ['w-woryoil', 'w-silta'], topik_level: 1 },
  { id: 's-059', hangul: '금요일 저녁이에요.', formality: 'haeyo', translation_en: "It's Friday evening.", word_ids: ['w-geumyoil'], topik_level: 1 },
  { id: 's-060', hangul: '화요일이 아니에요.', formality: 'haeyo', translation_en: "It's not Tuesday.", word_ids: ['w-hwayoil'], topik_level: 1 },

  // Lesson 8 · Time of day
  { id: 's-061', hangul: '좋은 아침이에요.', formality: 'haeyo', translation_en: 'Good morning.', word_ids: ['w-achim'], topik_level: 1 },
  { id: 's-062', hangul: '아침 먹었어?', formality: 'banmal', translation_en: 'Did you eat breakfast?', word_ids: ['w-achim'], topik_level: 1 },
  { id: 's-063', hangul: '점심 뭐 먹어요?', formality: 'haeyo', translation_en: 'What are you having for lunch?', word_ids: ['w-jeomsim'], topik_level: 1 },
  { id: 's-064', hangul: '저녁에 만나자.', formality: 'banmal', translation_en: "Let's meet in the evening.", word_ids: ['w-jeonyeok'], topik_level: 1 },
  { id: 's-065', hangul: '저녁 드셨어요?', formality: 'haeyo', translation_en: 'Did you have dinner?', word_ids: ['w-jeonyeok'], topik_level: 1 },
  { id: 's-066', hangul: '밤이 길어요.', formality: 'haeyo', translation_en: 'The night is long.', word_ids: ['w-bam'], topik_level: 1 },
  { id: 's-067', hangul: '시간이 없어요.', formality: 'haeyo', translation_en: "I don't have time.", word_ids: ['w-sigan'], topik_level: 1 },
  { id: 's-068', hangul: '한 시간만요.', formality: 'haeyo', translation_en: 'Just one hour.', word_ids: ['w-sigan'], topik_level: 1 },
  { id: 's-069', hangul: '아침 일곱 시예요.', formality: 'haeyo', translation_en: "It's 7 in the morning.", word_ids: ['w-achim', 'w-sigan'], topik_level: 1 },
  { id: 's-070', hangul: '점심시간입니다.', formality: 'hapsyo', translation_en: "It's lunch time.", word_ids: ['w-jeomsim', 'w-sigan'], topik_level: 1 },

  // Lesson 9 · Family
  { id: 's-071', hangul: '엄마 사랑해.', formality: 'banmal', translation_en: 'I love you, mom.', word_ids: ['w-eomma'], topik_level: 1 },
  { id: 's-072', hangul: '아빠, 어디 가요?', formality: 'haeyo', translation_en: 'Dad, where are you going?', word_ids: ['w-appa'], topik_level: 1 },
  { id: 's-073', hangul: '엄마가 기다려요.', formality: 'haeyo', translation_en: 'Mom is waiting.', word_ids: ['w-eomma'], topik_level: 1 },
  { id: 's-074', hangul: '형이 좋아.', formality: 'banmal', translation_en: 'I like my older brother.', word_ids: ['w-hyeong', 'w-jota'], topik_level: 1 },
  { id: 's-075', hangul: '누나는 예뻐요.', formality: 'haeyo', translation_en: 'My older sister is pretty.', word_ids: ['w-nuna'], topik_level: 1 },
  { id: 's-076', hangul: '동생이 있어요.', formality: 'haeyo', translation_en: 'I have a younger sibling.', word_ids: ['w-dongsaeng'], topik_level: 1 },
  { id: 's-077', hangul: '우리 가족은 네 명이에요.', formality: 'haeyo', translation_en: 'My family has four.', word_ids: ['w-gajok', 'w-myeong'], topik_level: 1 },
  { id: 's-078', hangul: '엄마 아빠 모두 있어.', formality: 'banmal', translation_en: 'Both my mom and dad are here.', word_ids: ['w-eomma', 'w-appa'], topik_level: 1 },
  { id: 's-079', hangul: '동생아, 밥 먹어.', formality: 'banmal', translation_en: 'Hey little one, eat.', word_ids: ['w-dongsaeng', 'w-meokda'], topik_level: 1 },
  { id: 's-080', hangul: '형은 회사에 갔어요.', formality: 'haeyo', translation_en: 'My brother went to work.', word_ids: ['w-hyeong'], topik_level: 1 },

  // Lesson 10 · Body
  { id: 's-081', hangul: '머리가 아파요.', formality: 'haeyo', translation_en: 'My head hurts.', word_ids: ['w-meori'], topik_level: 1 },
  { id: 's-082', hangul: '눈이 커요.', formality: 'haeyo', translation_en: 'Your eyes are big.', word_ids: ['w-nun'], topik_level: 1 },
  { id: 's-083', hangul: '입 좀 닫아!', formality: 'banmal', translation_en: 'Close your mouth!', word_ids: ['w-ip'], topik_level: 1 },
  { id: 's-084', hangul: '손을 씻어요.', formality: 'haeyo', translation_en: 'Wash your hands.', word_ids: ['w-son'], topik_level: 1 },
  { id: 's-085', hangul: '발이 아파.', formality: 'banmal', translation_en: 'My foot hurts.', word_ids: ['w-bal'], topik_level: 1 },
  { id: 's-086', hangul: '머리가 길어요.', formality: 'haeyo', translation_en: 'Your hair is long.', word_ids: ['w-meori'], topik_level: 1 },
  { id: 's-087', hangul: '눈을 감아.', formality: 'banmal', translation_en: 'Close your eyes.', word_ids: ['w-nun'], topik_level: 1 },
  { id: 's-088', hangul: '손이 차요.', formality: 'haeyo', translation_en: 'My hands are cold.', word_ids: ['w-son'], topik_level: 1 },
  { id: 's-089', hangul: '발을 조심하세요.', formality: 'haeyo', translation_en: 'Watch your step.', word_ids: ['w-bal'], topik_level: 1 },
  { id: 's-090', hangul: '입 크게 벌리세요.', formality: 'haeyo', translation_en: 'Open wide.', word_ids: ['w-ip'], topik_level: 1 },

  // Lesson 11 · Colors
  { id: 's-091', hangul: '하얀색 좋아해.', formality: 'banmal', translation_en: 'I like white.', word_ids: ['w-hayan', 'w-jota'], topik_level: 1 },
  { id: 's-092', hangul: '까만색 옷이에요.', formality: 'haeyo', translation_en: "They're black clothes.", word_ids: ['w-kkaman'], topik_level: 1 },
  { id: 's-093', hangul: '빨간색 사과야.', formality: 'banmal', translation_en: "It's a red apple.", word_ids: ['w-ppalgan', 'w-sagwa'], topik_level: 1 },
  { id: 's-094', hangul: '파란색 하늘.', formality: 'banmal', translation_en: 'Blue sky.', word_ids: ['w-paran'], topik_level: 1 },
  { id: 's-095', hangul: '노란색이 예뻐요.', formality: 'haeyo', translation_en: 'Yellow is pretty.', word_ids: ['w-noran'], topik_level: 1 },
  { id: 's-096', hangul: '무슨 색이에요?', formality: 'haeyo', translation_en: 'What color is it?', word_ids: [], topik_level: 1 },
  { id: 's-097', hangul: '까만 머리가 멋져.', formality: 'banmal', translation_en: 'Black hair is cool.', word_ids: ['w-kkaman', 'w-meori'], topik_level: 1 },
  { id: 's-098', hangul: '파란 바다예요.', formality: 'haeyo', translation_en: "It's a blue sea.", word_ids: ['w-paran'], topik_level: 1 },
  { id: 's-099', hangul: '하얀 눈이 내려요.', formality: 'haeyo', translation_en: 'White snow is falling.', word_ids: ['w-hayan'], topik_level: 1 },
  { id: 's-100', hangul: '빨간색 옷 사고 싶어.', formality: 'banmal', translation_en: 'I want to buy red clothes.', word_ids: ['w-ppalgan'], topik_level: 1 },

  // Lesson 12 · Clothing
  { id: 's-101', hangul: '옷이 예뻐요.', formality: 'haeyo', translation_en: 'The clothes are pretty.', word_ids: ['w-ot'], topik_level: 1 },
  { id: 's-102', hangul: '신발 신어.', formality: 'banmal', translation_en: 'Put on shoes.', word_ids: ['w-sinbal'], topik_level: 1 },
  { id: 's-103', hangul: '모자 썼어요.', formality: 'haeyo', translation_en: 'I put on a hat.', word_ids: ['w-moja'], topik_level: 1 },
  { id: 's-104', hangul: '바지가 작아요.', formality: 'haeyo', translation_en: 'The pants are small.', word_ids: ['w-baji'], topik_level: 1 },
  { id: 's-105', hangul: '치마 귀엽다.', formality: 'banmal', translation_en: 'The skirt is cute.', word_ids: ['w-chima'], topik_level: 1 },
  { id: 's-106', hangul: '이 옷 얼마예요?', formality: 'haeyo', translation_en: 'How much are these clothes?', word_ids: ['w-ot'], topik_level: 1 },
  { id: 's-107', hangul: '신발이 커요.', formality: 'haeyo', translation_en: 'The shoes are big.', word_ids: ['w-sinbal'], topik_level: 1 },
  { id: 's-108', hangul: '모자 어디 있어?', formality: 'banmal', translation_en: "Where's my hat?", word_ids: ['w-moja'], topik_level: 1 },
  { id: 's-109', hangul: '새 바지 샀어요.', formality: 'haeyo', translation_en: 'I bought new pants.', word_ids: ['w-baji'], topik_level: 1 },
  { id: 's-110', hangul: '치마 입었어요.', formality: 'haeyo', translation_en: "I'm wearing a skirt.", word_ids: ['w-chima'], topik_level: 1 },

  // Lesson 13 · Weather
  { id: 's-111', hangul: '날씨가 좋아요.', formality: 'haeyo', translation_en: 'The weather is nice.', word_ids: ['w-nalssi', 'w-jota'], topik_level: 1 },
  { id: 's-112', hangul: '비가 와요.', formality: 'haeyo', translation_en: "It's raining.", word_ids: ['w-bi'], topik_level: 1 },
  { id: 's-113', hangul: '구름이 많아요.', formality: 'haeyo', translation_en: "It's cloudy.", word_ids: ['w-gureum'], topik_level: 1 },
  { id: 's-114', hangul: '바람이 분다.', formality: 'banmal', translation_en: 'The wind is blowing.', word_ids: ['w-baram'], topik_level: 1 },
  { id: 's-115', hangul: '오늘 더워요.', formality: 'haeyo', translation_en: "It's hot today.", word_ids: ['w-deopda'], topik_level: 1 },
  { id: 's-116', hangul: '날씨 어때요?', formality: 'haeyo', translation_en: "How's the weather?", word_ids: ['w-nalssi'], topik_level: 1 },
  { id: 's-117', hangul: '비가 그쳤어요.', formality: 'haeyo', translation_en: 'The rain stopped.', word_ids: ['w-bi'], topik_level: 1 },
  { id: 's-118', hangul: '바람 강해.', formality: 'banmal', translation_en: 'The wind is strong.', word_ids: ['w-baram'], topik_level: 1 },
  { id: 's-119', hangul: '너무 더워요.', formality: 'haeyo', translation_en: "It's too hot.", word_ids: ['w-deopda'], topik_level: 1 },
  { id: 's-120', hangul: '오늘 날씨 정말 좋네요.', formality: 'haeyo', translation_en: "The weather's really nice today.", word_ids: ['w-nalssi'], topik_level: 1 },

  // Lesson 14 · Seasons
  { id: 's-121', hangul: '봄이 왔어요.', formality: 'haeyo', translation_en: 'Spring is here.', word_ids: ['w-bom', 'w-oda'], topik_level: 1 },
  { id: 's-122', hangul: '여름이 좋아.', formality: 'banmal', translation_en: 'I like summer.', word_ids: ['w-yeoreum', 'w-jota'], topik_level: 1 },
  { id: 's-123', hangul: '가을은 시원해요.', formality: 'haeyo', translation_en: 'Autumn is cool.', word_ids: ['w-gaeul'], topik_level: 1 },
  { id: 's-124', hangul: '겨울이 춥습니다.', formality: 'hapsyo', translation_en: 'Winter is cold.', word_ids: ['w-gyeoul', 'w-chupda'], topik_level: 1 },
  { id: 's-125', hangul: '추워요.', formality: 'haeyo', translation_en: "It's cold.", word_ids: ['w-chupda'], topik_level: 1 },
  { id: 's-126', hangul: '봄에 꽃이 펴요.', formality: 'haeyo', translation_en: 'Flowers bloom in spring.', word_ids: ['w-bom'], topik_level: 1 },
  { id: 's-127', hangul: '여름에 바다 가자.', formality: 'banmal', translation_en: "Let's go to the sea in summer.", word_ids: ['w-yeoreum'], topik_level: 1 },
  { id: 's-128', hangul: '가을에 단풍을 봐요.', formality: 'haeyo', translation_en: 'We watch autumn leaves.', word_ids: ['w-gaeul'], topik_level: 1 },
  { id: 's-129', hangul: '겨울에 눈이 와요.', formality: 'haeyo', translation_en: 'It snows in winter.', word_ids: ['w-gyeoul'], topik_level: 1 },
  { id: 's-130', hangul: '어느 계절을 좋아해요?', formality: 'haeyo', translation_en: 'Which season do you like?', word_ids: [], topik_level: 1 },

  // Lesson 15 · Shopping
  { id: 's-131', hangul: '돈이 없어요.', formality: 'haeyo', translation_en: "I don't have money.", word_ids: ['w-don'], topik_level: 1 },
  { id: 's-132', hangul: '가게에 가요.', formality: 'haeyo', translation_en: "I'm going to the shop.", word_ids: ['w-gage', 'w-gada'], topik_level: 1 },
  { id: 's-133', hangul: '이거 살게요.', formality: 'haeyo', translation_en: "I'll buy this.", word_ids: ['w-sada'], topik_level: 1 },
  { id: 's-134', hangul: '파는 사람이에요.', formality: 'haeyo', translation_en: "They're the seller.", word_ids: ['w-palda'], topik_level: 1 },
  { id: 's-135', hangul: '얼마예요?', formality: 'haeyo', translation_en: 'How much?', word_ids: ['w-eolma'], topik_level: 1 },
  { id: 's-136', hangul: '얼마입니까?', formality: 'hapsyo', translation_en: 'How much is it?', word_ids: ['w-eolma'], topik_level: 1 },
  { id: 's-137', hangul: '비싸다.', formality: 'banmal', translation_en: "It's expensive.", word_ids: [], topik_level: 1 },
  { id: 's-138', hangul: '싸요.', formality: 'haeyo', translation_en: "It's cheap.", word_ids: [], topik_level: 1 },
  { id: 's-139', hangul: '돈 주세요.', formality: 'haeyo', translation_en: 'Give me money.', word_ids: ['w-don'], topik_level: 1 },
  { id: 's-140', hangul: '가게 어디 있어요?', formality: 'haeyo', translation_en: "Where's the shop?", word_ids: ['w-gage'], topik_level: 1 },

  // Lesson 16 · Restaurant
  { id: 's-141', hangul: '식사 맛있어요?', formality: 'haeyo', translation_en: 'Is the meal tasty?', word_ids: ['w-siksa', 'w-masitda'], topik_level: 1 },
  { id: 's-142', hangul: '식당에 가자.', formality: 'banmal', translation_en: "Let's go to the restaurant.", word_ids: ['w-sikdang'], topik_level: 1 },
  { id: 's-143', hangul: '메뉴 좀 주세요.', formality: 'haeyo', translation_en: 'Menu, please.', word_ids: ['w-menyu', 'w-juseyo'], topik_level: 1 },
  { id: 's-144', hangul: '물 주세요.', formality: 'haeyo', translation_en: 'Water, please.', word_ids: ['w-mul', 'w-juseyo'], topik_level: 1 },
  { id: 's-145', hangul: '맛있다!', formality: 'banmal', translation_en: 'Yum!', word_ids: ['w-masitda'], topik_level: 1 },
  { id: 's-146', hangul: '맛있어요.', formality: 'haeyo', translation_en: 'Tasty.', word_ids: ['w-masitda'], topik_level: 1 },
  { id: 's-147', hangul: '이 식당 좋아요.', formality: 'haeyo', translation_en: 'This restaurant is good.', word_ids: ['w-sikdang', 'w-jota'], topik_level: 1 },
  { id: 's-148', hangul: '식사했어요?', formality: 'haeyo', translation_en: 'Have you eaten?', word_ids: ['w-siksa'], topik_level: 1 },
  { id: 's-149', hangul: '메뉴 추천해 주세요.', formality: 'haeyo', translation_en: 'Please recommend something.', word_ids: ['w-menyu'], topik_level: 1 },
  { id: 's-150', hangul: '주세요.', formality: 'haeyo', translation_en: 'Please give me.', word_ids: ['w-juseyo'], topik_level: 1 },

  // Lesson 17 · Directions
  { id: 's-151', hangul: '어디 가요?', formality: 'haeyo', translation_en: 'Where are you going?', word_ids: ['w-eodi', 'w-gada'], topik_level: 1 },
  { id: 's-152', hangul: '여기예요.', formality: 'haeyo', translation_en: "It's here.", word_ids: ['w-yeogi'], topik_level: 1 },
  { id: 's-153', hangul: '거기 있어?', formality: 'banmal', translation_en: 'Are you there?', word_ids: ['w-geogi'], topik_level: 1 },
  { id: 's-154', hangul: '오른쪽으로 가세요.', formality: 'haeyo', translation_en: 'Go right.', word_ids: ['w-oreunjjok'], topik_level: 1 },
  { id: 's-155', hangul: '왼쪽이에요.', formality: 'haeyo', translation_en: "It's on the left.", word_ids: ['w-oenjjok'], topik_level: 1 },
  { id: 's-156', hangul: '여기서 기다려요.', formality: 'haeyo', translation_en: 'Wait here.', word_ids: ['w-yeogi'], topik_level: 1 },
  { id: 's-157', hangul: '화장실이 어디예요?', formality: 'haeyo', translation_en: "Where's the restroom?", word_ids: ['w-eodi'], topik_level: 1 },
  { id: 's-158', hangul: '거기 가지 마.', formality: 'banmal', translation_en: "Don't go there.", word_ids: ['w-geogi'], topik_level: 1 },
  { id: 's-159', hangul: '오른쪽 문으로.', formality: 'banmal', translation_en: 'Through the right door.', word_ids: ['w-oreunjjok'], topik_level: 1 },
  { id: 's-160', hangul: '왼쪽에 있어요.', formality: 'haeyo', translation_en: "It's on the left side.", word_ids: ['w-oenjjok'], topik_level: 1 },

  // Lesson 18 · Transportation
  { id: 's-161', hangul: '버스 타자.', formality: 'banmal', translation_en: "Let's take the bus.", word_ids: ['w-beoseu'], topik_level: 1 },
  { id: 's-162', hangul: '지하철이 빨라요.', formality: 'haeyo', translation_en: 'The subway is fast.', word_ids: ['w-jihacheol'], topik_level: 1 },
  { id: 's-163', hangul: '택시 불러요.', formality: 'haeyo', translation_en: "Let's call a taxi.", word_ids: ['w-taeksi'], topik_level: 1 },
  { id: 's-164', hangul: '차가 있어요?', formality: 'haeyo', translation_en: 'Do you have a car?', word_ids: ['w-cha'], topik_level: 1 },
  { id: 's-165', hangul: '기차 타고 가요.', formality: 'haeyo', translation_en: "Let's go by train.", word_ids: ['w-gireogi'], topik_level: 1 },
  { id: 's-166', hangul: '버스 정류장이 어디예요?', formality: 'haeyo', translation_en: "Where's the bus stop?", word_ids: ['w-beoseu', 'w-eodi'], topik_level: 1 },
  { id: 's-167', hangul: '지하철 역까지 걸어요.', formality: 'haeyo', translation_en: 'Walk to the subway station.', word_ids: ['w-jihacheol'], topik_level: 1 },
  { id: 's-168', hangul: '택시로 가.', formality: 'banmal', translation_en: 'Go by taxi.', word_ids: ['w-taeksi'], topik_level: 1 },
  { id: 's-169', hangul: '차 키 주세요.', formality: 'haeyo', translation_en: 'Give me the car key.', word_ids: ['w-cha'], topik_level: 1 },
  { id: 's-170', hangul: '기차가 늦었어요.', formality: 'haeyo', translation_en: 'The train is late.', word_ids: ['w-gireogi'], topik_level: 1 },

  // Lesson 19 · Feelings
  { id: 's-171', hangul: '기뻐요!', formality: 'haeyo', translation_en: "I'm happy!", word_ids: ['w-gippeuda'], topik_level: 1 },
  { id: 's-172', hangul: '슬퍼.', formality: 'banmal', translation_en: "I'm sad.", word_ids: ['w-seulpeuda'], topik_level: 1 },
  { id: 's-173', hangul: '왜 화났어요?', formality: 'haeyo', translation_en: 'Why are you mad?', word_ids: ['w-hwanada'], topik_level: 1 },
  { id: 's-174', hangul: '너무 피곤해요.', formality: 'haeyo', translation_en: "I'm so tired.", word_ids: ['w-pigonhada'], topik_level: 1 },
  { id: 's-175', hangul: '심심하다.', formality: 'banmal', translation_en: "I'm bored.", word_ids: ['w-simsimhada'], topik_level: 1 },
  { id: 's-176', hangul: '오늘 너무 기뻐.', formality: 'banmal', translation_en: 'So happy today.', word_ids: ['w-gippeuda'], topik_level: 1 },
  { id: 's-177', hangul: '슬픈 이야기예요.', formality: 'haeyo', translation_en: "It's a sad story.", word_ids: ['w-seulpeuda'], topik_level: 1 },
  { id: 's-178', hangul: '화내지 마.', formality: 'banmal', translation_en: "Don't get angry.", word_ids: ['w-hwanada'], topik_level: 1 },
  { id: 's-179', hangul: '좀 피곤해.', formality: 'banmal', translation_en: "I'm a little tired.", word_ids: ['w-pigonhada'], topik_level: 1 },
  { id: 's-180', hangul: '심심해요.', formality: 'haeyo', translation_en: "I'm bored.", word_ids: ['w-simsimhada'], topik_level: 1 },

  // Lesson 20 · Hobbies
  { id: 's-181', hangul: '음악 들어요.', formality: 'haeyo', translation_en: "I'm listening to music.", word_ids: ['w-eumak'], topik_level: 1 },
  { id: 's-182', hangul: '영화 봤어?', formality: 'banmal', translation_en: 'Did you watch the movie?', word_ids: ['w-yeonghwa'], topik_level: 1 },
  { id: 's-183', hangul: '책을 읽어요.', formality: 'haeyo', translation_en: "I'm reading a book.", word_ids: ['w-chaek'], topik_level: 1 },
  { id: 's-184', hangul: '운동 좋아해.', formality: 'banmal', translation_en: 'I like exercise.', word_ids: ['w-undong', 'w-jota'], topik_level: 1 },
  { id: 's-185', hangul: '여행 가고 싶어요.', formality: 'haeyo', translation_en: 'I want to travel.', word_ids: ['w-yeohaeng'], topik_level: 1 },
  { id: 's-186', hangul: '이 음악 좋아요.', formality: 'haeyo', translation_en: 'This music is good.', word_ids: ['w-eumak', 'w-jota'], topik_level: 1 },
  { id: 's-187', hangul: '영화관에 가자.', formality: 'banmal', translation_en: "Let's go to the cinema.", word_ids: ['w-yeonghwa'], topik_level: 1 },
  { id: 's-188', hangul: '재미있는 책이에요.', formality: 'haeyo', translation_en: "It's a fun book.", word_ids: ['w-chaek'], topik_level: 1 },
  { id: 's-189', hangul: '매일 운동해요.', formality: 'haeyo', translation_en: 'I exercise every day.', word_ids: ['w-undong'], topik_level: 1 },
  { id: 's-190', hangul: '여행 많이 했어요.', formality: 'haeyo', translation_en: "I've traveled a lot.", word_ids: ['w-yeohaeng'], topik_level: 1 },

  // Lesson 21 · Adjectives (premium)
  { id: 's-191', hangul: '집이 커요.', formality: 'haeyo', translation_en: 'The house is big.', word_ids: ['w-keuda'], topik_level: 1 },
  { id: 's-192', hangul: '방이 작아요.', formality: 'haeyo', translation_en: 'The room is small.', word_ids: ['w-jakda'], topik_level: 1 },
  { id: 's-193', hangul: '지하철이 빨라요.', formality: 'haeyo', translation_en: 'The subway is fast.', word_ids: ['w-ppareuda'], topik_level: 1 },
  { id: 's-194', hangul: '버스가 느려.', formality: 'banmal', translation_en: 'The bus is slow.', word_ids: ['w-neurida'], topik_level: 1 },
  { id: 's-195', hangul: '정말 예뻐요.', formality: 'haeyo', translation_en: "You're really pretty.", word_ids: ['w-yeppeuda'], topik_level: 1 },
  { id: 's-196', hangul: '너무 커.', formality: 'banmal', translation_en: "It's too big.", word_ids: ['w-keuda'], topik_level: 1 },
  { id: 's-197', hangul: '작은 가방이에요.', formality: 'haeyo', translation_en: "It's a small bag.", word_ids: ['w-jakda'], topik_level: 1 },
  { id: 's-198', hangul: '빠르게 가요.', formality: 'haeyo', translation_en: "Let's go fast.", word_ids: ['w-ppareuda'], topik_level: 1 },
  { id: 's-199', hangul: '천천히 먹어.', formality: 'banmal', translation_en: 'Eat slowly.', word_ids: ['w-meokda'], topik_level: 1 },
  { id: 's-200', hangul: '꽃이 예쁘네요.', formality: 'haeyo', translation_en: 'The flower is pretty.', word_ids: ['w-yeppeuda'], topik_level: 1 },

  // Lesson 22 · Locations (premium)
  { id: 's-201', hangul: '집에 가요.', formality: 'haeyo', translation_en: "I'm going home.", word_ids: ['w-jip', 'w-gada'], topik_level: 1 },
  { id: 's-202', hangul: '학교에 가.', formality: 'banmal', translation_en: "I'm going to school.", word_ids: ['w-hakgyo', 'w-gada'], topik_level: 1 },
  { id: 's-203', hangul: '회사에 있어요.', formality: 'haeyo', translation_en: "I'm at work.", word_ids: ['w-hoesa'], topik_level: 1 },
  { id: 's-204', hangul: '공원에서 만나자.', formality: 'banmal', translation_en: "Let's meet at the park.", word_ids: ['w-gongwon'], topik_level: 1 },
  { id: 's-205', hangul: '병원에 가야 해요.', formality: 'haeyo', translation_en: 'I have to go to the hospital.', word_ids: ['w-byeongwon'], topik_level: 1 },
  { id: 's-206', hangul: '집이 어디예요?', formality: 'haeyo', translation_en: "Where's your home?", word_ids: ['w-jip', 'w-eodi'], topik_level: 1 },
  { id: 's-207', hangul: '학교 어때요?', formality: 'haeyo', translation_en: "How's school?", word_ids: ['w-hakgyo'], topik_level: 1 },
  { id: 's-208', hangul: '회사 일 많아요.', formality: 'haeyo', translation_en: 'Lots of work at the office.', word_ids: ['w-hoesa'], topik_level: 1 },
  { id: 's-209', hangul: '공원 예뻐요.', formality: 'haeyo', translation_en: 'The park is pretty.', word_ids: ['w-gongwon'], topik_level: 1 },
  { id: 's-210', hangul: '병원이 가까워요.', formality: 'haeyo', translation_en: 'The hospital is close.', word_ids: ['w-byeongwon'], topik_level: 1 },

  // Lesson 23 · Home items (premium)
  { id: 's-211', hangul: '방이 깨끗해요.', formality: 'haeyo', translation_en: 'The room is clean.', word_ids: ['w-bang'], topik_level: 1 },
  { id: 's-212', hangul: '침대에서 자.', formality: 'banmal', translation_en: 'Sleep in the bed.', word_ids: ['w-chimdae', 'w-jada'], topik_level: 1 },
  { id: 's-213', hangul: '책상 위에 있어요.', formality: 'haeyo', translation_en: "It's on the desk.", word_ids: ['w-chaeksang'], topik_level: 1 },
  { id: 's-214', hangul: '의자에 앉아요.', formality: 'haeyo', translation_en: 'Sit on the chair.', word_ids: ['w-uija'], topik_level: 1 },
  { id: 's-215', hangul: '문을 닫아 주세요.', formality: 'haeyo', translation_en: 'Close the door, please.', word_ids: ['w-mun'], topik_level: 1 },
  { id: 's-216', hangul: '문 열어.', formality: 'banmal', translation_en: 'Open the door.', word_ids: ['w-mun'], topik_level: 1 },
  { id: 's-217', hangul: '내 방이에요.', formality: 'haeyo', translation_en: "It's my room.", word_ids: ['w-bang'], topik_level: 1 },
  { id: 's-218', hangul: '침대가 편해요.', formality: 'haeyo', translation_en: 'The bed is comfy.', word_ids: ['w-chimdae'], topik_level: 1 },
  { id: 's-219', hangul: '책상 정리해.', formality: 'banmal', translation_en: 'Tidy your desk.', word_ids: ['w-chaeksang'], topik_level: 1 },
  { id: 's-220', hangul: '의자 많아요.', formality: 'haeyo', translation_en: 'Lots of chairs.', word_ids: ['w-uija'], topik_level: 1 },

  // Lesson 24 · School (premium)
  { id: 's-221', hangul: '학생입니다.', formality: 'hapsyo', translation_en: "I'm a student.", word_ids: ['w-haksaeng'], topik_level: 1 },
  { id: 's-222', hangul: '교실에 있어요.', formality: 'haeyo', translation_en: "I'm in the classroom.", word_ids: ['w-gyosil'], topik_level: 1 },
  { id: 's-223', hangul: '숙제 다 했어?', formality: 'banmal', translation_en: 'Did you finish homework?', word_ids: ['w-sukjae'], topik_level: 1 },
  { id: 's-224', hangul: '시험이 어려워요.', formality: 'haeyo', translation_en: 'The exam is hard.', word_ids: ['w-sihom'], topik_level: 1 },
  { id: 's-225', hangul: '한국어 배워요.', formality: 'haeyo', translation_en: "I'm learning Korean.", word_ids: ['w-baewuda'], topik_level: 1 },
  { id: 's-226', hangul: '학생들이 많아요.', formality: 'haeyo', translation_en: 'Many students.', word_ids: ['w-haksaeng'], topik_level: 1 },
  { id: 's-227', hangul: '교실이 조용해요.', formality: 'haeyo', translation_en: 'The classroom is quiet.', word_ids: ['w-gyosil'], topik_level: 1 },
  { id: 's-228', hangul: '숙제가 많아요.', formality: 'haeyo', translation_en: 'Lots of homework.', word_ids: ['w-sukjae'], topik_level: 1 },
  { id: 's-229', hangul: '시험 잘 봤어.', formality: 'banmal', translation_en: 'I did well on the exam.', word_ids: ['w-sihom'], topik_level: 1 },
  { id: 's-230', hangul: '매일 배워요.', formality: 'haeyo', translation_en: 'I learn every day.', word_ids: ['w-baewuda'], topik_level: 1 },

  // Lesson 25 · More verbs (premium)
  { id: 's-231', hangul: '영화를 봐요.', formality: 'haeyo', translation_en: 'I watch a movie.', word_ids: ['w-boda', 'w-yeonghwa'], topik_level: 1 },
  { id: 's-232', hangul: '음악 듣고 있어.', formality: 'banmal', translation_en: "I'm listening to music.", word_ids: ['w-deutda', 'w-eumak'], topik_level: 1 },
  { id: 's-233', hangul: '천천히 말해 주세요.', formality: 'haeyo', translation_en: 'Please speak slowly.', word_ids: ['w-malhada'], topik_level: 1 },
  { id: 's-234', hangul: '책 읽을래?', formality: 'banmal', translation_en: 'Want to read a book?', word_ids: ['w-ilgda', 'w-chaek'], topik_level: 1 },
  { id: 's-235', hangul: '이름을 써요.', formality: 'haeyo', translation_en: 'Write your name.', word_ids: ['w-sseuda'], topik_level: 1 },
  { id: 's-236', hangul: '봐요, 저기.', formality: 'haeyo', translation_en: 'Look, over there.', word_ids: ['w-boda'], topik_level: 1 },
  { id: 's-237', hangul: '들어 봐.', formality: 'banmal', translation_en: 'Listen to this.', word_ids: ['w-deutda'], topik_level: 1 },
  { id: 's-238', hangul: '한국어 말할 수 있어요.', formality: 'haeyo', translation_en: 'I can speak Korean.', word_ids: ['w-malhada'], topik_level: 1 },
  { id: 's-239', hangul: '소설을 읽어요.', formality: 'haeyo', translation_en: "I'm reading a novel.", word_ids: ['w-ilgda'], topik_level: 1 },
  { id: 's-240', hangul: '편지 써 줘.', formality: 'banmal', translation_en: 'Write me a letter.', word_ids: ['w-sseuda'], topik_level: 1 },

  // Lesson 26 · Questions (premium)
  { id: 's-241', hangul: '이게 뭐야?', formality: 'banmal', translation_en: "What's this?", word_ids: ['w-mueot'], topik_level: 1 },
  { id: 's-242', hangul: '이게 무엇입니까?', formality: 'hapsyo', translation_en: "What is this?", word_ids: ['w-mueot'], topik_level: 1 },
  { id: 's-243', hangul: '누구세요?', formality: 'haeyo', translation_en: 'Who is it?', word_ids: ['w-nugu'], topik_level: 1 },
  { id: 's-244', hangul: '왜 그래?', formality: 'banmal', translation_en: "What's wrong?", word_ids: ['w-wae'], topik_level: 1 },
  { id: 's-245', hangul: '언제 와요?', formality: 'haeyo', translation_en: 'When are you coming?', word_ids: ['w-eonje', 'w-oda'], topik_level: 1 },
  { id: 's-246', hangul: '어떻게 가요?', formality: 'haeyo', translation_en: 'How do I go?', word_ids: ['w-eotteohke', 'w-gada'], topik_level: 1 },
  { id: 's-247', hangul: '뭐 먹을래?', formality: 'banmal', translation_en: 'What do you want to eat?', word_ids: ['w-mueot', 'w-meokda'], topik_level: 1 },
  { id: 's-248', hangul: '누가 왔어요?', formality: 'haeyo', translation_en: 'Who came?', word_ids: ['w-nugu', 'w-oda'], topik_level: 1 },
  { id: 's-249', hangul: '왜 슬퍼요?', formality: 'haeyo', translation_en: 'Why are you sad?', word_ids: ['w-wae', 'w-seulpeuda'], topik_level: 1 },
  { id: 's-250', hangul: '언제 만나요?', formality: 'haeyo', translation_en: 'When shall we meet?', word_ids: ['w-eonje'], topik_level: 1 },

  // Lesson 27 · Time expressions (premium)
  { id: 's-251', hangul: '어제 봤어요.', formality: 'haeyo', translation_en: 'I saw it yesterday.', word_ids: ['w-eoje', 'w-boda'], topik_level: 1 },
  { id: 's-252', hangul: '오늘 뭐 해?', formality: 'banmal', translation_en: 'What are you doing today?', word_ids: ['w-oneul'], topik_level: 1 },
  { id: 's-253', hangul: '내일 만나요.', formality: 'haeyo', translation_en: "Let's meet tomorrow.", word_ids: ['w-naeil'], topik_level: 1 },
  { id: 's-254', hangul: '지금 가요.', formality: 'haeyo', translation_en: "I'm going now.", word_ids: ['w-jigeum', 'w-gada'], topik_level: 1 },
  { id: 's-255', hangul: '나중에 봐.', formality: 'banmal', translation_en: 'See you later.', word_ids: ['w-najung', 'w-boda'], topik_level: 1 },
  { id: 's-256', hangul: '어제 비 왔어요.', formality: 'haeyo', translation_en: 'It rained yesterday.', word_ids: ['w-eoje', 'w-bi'], topik_level: 1 },
  { id: 's-257', hangul: '오늘은 월요일이에요.', formality: 'haeyo', translation_en: "It's Monday today.", word_ids: ['w-oneul', 'w-woryoil'], topik_level: 1 },
  { id: 's-258', hangul: '내일 시험이에요.', formality: 'haeyo', translation_en: 'Exam is tomorrow.', word_ids: ['w-naeil'], topik_level: 1 },
  { id: 's-259', hangul: '지금 어디 있어?', formality: 'banmal', translation_en: 'Where are you now?', word_ids: ['w-jigeum', 'w-eodi'], topik_level: 1 },
  { id: 's-260', hangul: '나중에 전화할게요.', formality: 'haeyo', translation_en: "I'll call later.", word_ids: ['w-najung'], topik_level: 1 },

  // Lesson 28 · TOPIK high-frequency (premium)
  { id: 's-261', hangul: '좋은 사람이에요.', formality: 'haeyo', translation_en: "They're a good person.", word_ids: ['w-saram', 'w-jota'], topik_level: 1 },
  { id: 's-262', hangul: '일이 많아요.', formality: 'haeyo', translation_en: 'Lots of work.', word_ids: ['w-il2'], topik_level: 1 },
  { id: 's-263', hangul: '말이 빨라.', formality: 'banmal', translation_en: 'You speak fast.', word_ids: ['w-mal'], topik_level: 1 },
  { id: 's-264', hangul: '길을 몰라요.', formality: 'haeyo', translation_en: "I don't know the way.", word_ids: ['w-gil'], topik_level: 1 },
  { id: 's-265', hangul: '마음이 아파요.', formality: 'haeyo', translation_en: 'My heart hurts.', word_ids: ['w-maeum'], topik_level: 1 },
  { id: 's-266', hangul: '사람이 많다.', formality: 'banmal', translation_en: 'Lots of people.', word_ids: ['w-saram'], topik_level: 1 },
  { id: 's-267', hangul: '일 열심히 해요.', formality: 'haeyo', translation_en: 'I work hard.', word_ids: ['w-il2'], topik_level: 1 },
  { id: 's-268', hangul: '말 조심해.', formality: 'banmal', translation_en: 'Watch your words.', word_ids: ['w-mal'], topik_level: 1 },
  { id: 's-269', hangul: '이 길이 맞아요?', formality: 'haeyo', translation_en: 'Is this the right way?', word_ids: ['w-gil'], topik_level: 1 },
  { id: 's-270', hangul: '마음에 들어요.', formality: 'haeyo', translation_en: 'I like it.', word_ids: ['w-maeum'], topik_level: 1 },

  // Lesson 29 · K-Drama phrases (premium)
  { id: 's-271', hangul: '정말 좋아요.', formality: 'haeyo', translation_en: "It's really great.", word_ids: ['w-jeongmal', 'w-jota'], topik_level: 1 },
  { id: 's-272', hangul: '사랑해.', formality: 'banmal', translation_en: 'I love you.', word_ids: ['w-saranghae'], topik_level: 1 },
  { id: 's-273', hangul: '사랑해요.', formality: 'haeyo', translation_en: 'I love you.', word_ids: ['w-saranghae'], topik_level: 1 },
  { id: 's-274', hangul: '보고 싶어.', formality: 'banmal', translation_en: 'I miss you.', word_ids: ['w-bogosipeo'], topik_level: 1 },
  { id: 's-275', hangul: '보고 싶어요.', formality: 'haeyo', translation_en: 'I miss you.', word_ids: ['w-bogosipeo'], topik_level: 1 },
  { id: 's-276', hangul: '대박이다!', formality: 'banmal', translation_en: 'Awesome!', word_ids: ['w-daebak'], topik_level: 1 },
  { id: 's-277', hangul: '화이팅!', formality: 'banmal', translation_en: 'You got this!', word_ids: ['w-hwaiting'], topik_level: 1 },
  { id: 's-278', hangul: '정말요?', formality: 'haeyo', translation_en: 'Really?', word_ids: ['w-jeongmal'], topik_level: 1 },
  { id: 's-279', hangul: '진짜 대박.', formality: 'banmal', translation_en: 'Really awesome.', word_ids: ['w-daebak'], topik_level: 1 },
  { id: 's-280', hangul: '우리 화이팅해요.', formality: 'haeyo', translation_en: "Let's do our best.", word_ids: ['w-hwaiting'], topik_level: 1 },

  // Lesson 30 · Office (premium)
  { id: 's-281', hangul: '회사에서 일해요.', formality: 'haeyo', translation_en: 'I work at a company.', word_ids: ['w-ilhada', 'w-hoesa'], topik_level: 1 },
  { id: 's-282', hangul: '회의가 있어요.', formality: 'haeyo', translation_en: 'I have a meeting.', word_ids: ['w-hoeui'], topik_level: 1 },
  { id: 's-283', hangul: '이메일 확인해요.', formality: 'haeyo', translation_en: "I'm checking email.", word_ids: ['w-imeil'], topik_level: 1 },
  { id: 's-284', hangul: '전화 주세요.', formality: 'haeyo', translation_en: 'Please call me.', word_ids: ['w-jeonhwa'], topik_level: 1 },
  { id: 's-285', hangul: '발표가 있습니다.', formality: 'hapsyo', translation_en: "There's a presentation.", word_ids: ['w-balpyo'], topik_level: 1 },
  { id: 's-286', hangul: '일 많이 해.', formality: 'banmal', translation_en: "You're working a lot.", word_ids: ['w-ilhada'], topik_level: 1 },
  { id: 's-287', hangul: '회의 언제예요?', formality: 'haeyo', translation_en: "When's the meeting?", word_ids: ['w-hoeui', 'w-eonje'], topik_level: 1 },
  { id: 's-288', hangul: '이메일 보냈어요.', formality: 'haeyo', translation_en: 'I sent an email.', word_ids: ['w-imeil'], topik_level: 1 },
  { id: 's-289', hangul: '전화 못 받았어.', formality: 'banmal', translation_en: "I couldn't answer the phone.", word_ids: ['w-jeonhwa'], topik_level: 1 },
  { id: 's-290', hangul: '발표 잘했어요.', formality: 'haeyo', translation_en: 'You did well on the presentation.', word_ids: ['w-balpyo'], topik_level: 1 },
];

export const SEED_LESSONS: SeedLesson[] = [
  { id: 'l-01-greetings', title: 'Greetings & Thanks', description: 'Say hi, thank you, and sorry in three politeness levels.', display_order: 1, is_premium: false, theme: 'daily-life', word_ids: ['w-annyeong', 'w-gamsa', 'w-mianhae', 'w-jota', 'w-silta'], sentence_ids: ['s-001', 's-002', 's-003', 's-004', 's-005', 's-006', 's-007', 's-008', 's-009'] },
  { id: 'l-02-people', title: 'People Around You', description: 'Talk about yourself, friends, teachers, and family.', display_order: 2, is_premium: false, theme: 'daily-life', word_ids: ['w-na', 'w-neo', 'w-chingu', 'w-seonsaengnim', 'w-gajok'], sentence_ids: ['s-010', 's-011', 's-012', 's-013', 's-014'] },
  { id: 'l-03-food', title: 'Food & Drinks', description: 'Order rice, water, coffee, apples, and bread.', display_order: 3, is_premium: false, theme: 'food', word_ids: ['w-bap', 'w-mul', 'w-keopi', 'w-sagwa', 'w-ppang'], sentence_ids: ['s-015', 's-016', 's-017', 's-018', 's-019', 's-020', 's-021', 's-022', 's-023'] },
  { id: 'l-04-actions', title: 'Everyday Actions', description: 'Go, come, eat, drink, and sleep.', display_order: 4, is_premium: false, theme: 'verbs', word_ids: ['w-gada', 'w-oda', 'w-meokda', 'w-masida', 'w-jada'], sentence_ids: ['s-024', 's-025', 's-026', 's-027', 's-028', 's-029', 's-030'] },
  { id: 'l-05-sino-numbers', title: 'Sino-Korean Numbers', description: 'Numbers used for dates, money, and counting floors.', display_order: 5, is_premium: false, theme: 'numbers', word_ids: ['w-il', 'w-i2', 'w-sam', 'w-sip', 'w-won'], sentence_ids: ['s-031', 's-032', 's-033', 's-034', 's-035', 's-036', 's-037', 's-038', 's-039', 's-040'] },
  { id: 'l-06-native-numbers', title: 'Native Korean Numbers', description: 'Numbers used for counting people, hours, and things.', display_order: 6, is_premium: false, theme: 'numbers', word_ids: ['w-hana', 'w-dul', 'w-set', 'w-yeol', 'w-myeong'], sentence_ids: ['s-041', 's-042', 's-043', 's-044', 's-045', 's-046', 's-047', 's-048', 's-049', 's-050'] },
  { id: 'l-07-days', title: 'Days of the Week', description: 'Monday, Tuesday, Wednesday, Friday, and weekends.', display_order: 7, is_premium: false, theme: 'time', word_ids: ['w-woryoil', 'w-hwayoil', 'w-suyoil', 'w-geumyoil', 'w-juma'], sentence_ids: ['s-051', 's-052', 's-053', 's-054', 's-055', 's-056', 's-057', 's-058', 's-059', 's-060'] },
  { id: 'l-08-time-of-day', title: 'Time of Day', description: 'Morning, lunch, evening, night, and telling time.', display_order: 8, is_premium: false, theme: 'time', word_ids: ['w-achim', 'w-jeomsim', 'w-jeonyeok', 'w-bam', 'w-sigan'], sentence_ids: ['s-061', 's-062', 's-063', 's-064', 's-065', 's-066', 's-067', 's-068', 's-069', 's-070'] },
  { id: 'l-09-family', title: 'Family Members', description: 'Mom, dad, older/younger siblings.', display_order: 9, is_premium: false, theme: 'people', word_ids: ['w-eomma', 'w-appa', 'w-hyeong', 'w-nuna', 'w-dongsaeng'], sentence_ids: ['s-071', 's-072', 's-073', 's-074', 's-075', 's-076', 's-077', 's-078', 's-079', 's-080'] },
  { id: 'l-10-body', title: 'Body Parts', description: 'Head, eyes, mouth, hands, and feet.', display_order: 10, is_premium: false, theme: 'body', word_ids: ['w-meori', 'w-nun', 'w-ip', 'w-son', 'w-bal'], sentence_ids: ['s-081', 's-082', 's-083', 's-084', 's-085', 's-086', 's-087', 's-088', 's-089', 's-090'] },
  { id: 'l-11-colors', title: 'Colors', description: 'White, black, red, blue, and yellow.', display_order: 11, is_premium: false, theme: 'descriptions', word_ids: ['w-hayan', 'w-kkaman', 'w-ppalgan', 'w-paran', 'w-noran'], sentence_ids: ['s-091', 's-092', 's-093', 's-094', 's-095', 's-096', 's-097', 's-098', 's-099', 's-100'] },
  { id: 'l-12-clothing', title: 'Clothing', description: 'Clothes, shoes, hat, pants, and skirt.', display_order: 12, is_premium: false, theme: 'daily-life', word_ids: ['w-ot', 'w-sinbal', 'w-moja', 'w-baji', 'w-chima'], sentence_ids: ['s-101', 's-102', 's-103', 's-104', 's-105', 's-106', 's-107', 's-108', 's-109', 's-110'] },
  { id: 'l-13-weather', title: 'Weather', description: 'Weather words: rain, cloud, wind, and hot.', display_order: 13, is_premium: false, theme: 'nature', word_ids: ['w-nalssi', 'w-bi', 'w-gureum', 'w-baram', 'w-deopda'], sentence_ids: ['s-111', 's-112', 's-113', 's-114', 's-115', 's-116', 's-117', 's-118', 's-119', 's-120'] },
  { id: 'l-14-seasons', title: 'Seasons', description: 'Spring, summer, autumn, winter, and being cold.', display_order: 14, is_premium: false, theme: 'nature', word_ids: ['w-bom', 'w-yeoreum', 'w-gaeul', 'w-gyeoul', 'w-chupda'], sentence_ids: ['s-121', 's-122', 's-123', 's-124', 's-125', 's-126', 's-127', 's-128', 's-129', 's-130'] },
  { id: 'l-15-shopping', title: 'Shopping Basics', description: 'Money, shops, buying, selling, and prices.', display_order: 15, is_premium: false, theme: 'daily-life', word_ids: ['w-don', 'w-gage', 'w-sada', 'w-palda', 'w-eolma'], sentence_ids: ['s-131', 's-132', 's-133', 's-134', 's-135', 's-136', 's-137', 's-138', 's-139', 's-140'] },
  { id: 'l-16-restaurant', title: 'Restaurant & Ordering', description: 'Order a meal, ask for the menu, and say tasty.', display_order: 16, is_premium: false, theme: 'food', word_ids: ['w-siksa', 'w-sikdang', 'w-menyu', 'w-juseyo', 'w-masitda'], sentence_ids: ['s-141', 's-142', 's-143', 's-144', 's-145', 's-146', 's-147', 's-148', 's-149', 's-150'] },
  { id: 'l-17-directions', title: 'Asking Directions', description: 'Where, here, there, right, and left.', display_order: 17, is_premium: false, theme: 'travel', word_ids: ['w-eodi', 'w-yeogi', 'w-geogi', 'w-oreunjjok', 'w-oenjjok'], sentence_ids: ['s-151', 's-152', 's-153', 's-154', 's-155', 's-156', 's-157', 's-158', 's-159', 's-160'] },
  { id: 'l-18-transport', title: 'Transportation', description: 'Bus, subway, taxi, car, and train.', display_order: 18, is_premium: false, theme: 'travel', word_ids: ['w-beoseu', 'w-jihacheol', 'w-taeksi', 'w-cha', 'w-gireogi'], sentence_ids: ['s-161', 's-162', 's-163', 's-164', 's-165', 's-166', 's-167', 's-168', 's-169', 's-170'] },
  { id: 'l-19-feelings', title: 'Feelings & Emotions', description: 'Happy, sad, angry, tired, and bored.', display_order: 19, is_premium: false, theme: 'emotions', word_ids: ['w-gippeuda', 'w-seulpeuda', 'w-hwanada', 'w-pigonhada', 'w-simsimhada'], sentence_ids: ['s-171', 's-172', 's-173', 's-174', 's-175', 's-176', 's-177', 's-178', 's-179', 's-180'] },
  { id: 'l-20-hobbies', title: 'Hobbies & Interests', description: 'Music, movies, books, exercise, and travel.', display_order: 20, is_premium: false, theme: 'lifestyle', word_ids: ['w-eumak', 'w-yeonghwa', 'w-chaek', 'w-undong', 'w-yeohaeng'], sentence_ids: ['s-181', 's-182', 's-183', 's-184', 's-185', 's-186', 's-187', 's-188', 's-189', 's-190'] },
  { id: 'l-21-adjectives', title: 'Describing Things', description: 'Big, small, fast, slow, and pretty.', display_order: 21, is_premium: true, theme: 'descriptions', word_ids: ['w-keuda', 'w-jakda', 'w-ppareuda', 'w-neurida', 'w-yeppeuda'], sentence_ids: ['s-191', 's-192', 's-193', 's-194', 's-195', 's-196', 's-197', 's-198', 's-199', 's-200'] },
  { id: 'l-22-locations', title: 'Locations & Places', description: 'Home, school, company, park, and hospital.', display_order: 22, is_premium: true, theme: 'places', word_ids: ['w-jip', 'w-hakgyo', 'w-hoesa', 'w-gongwon', 'w-byeongwon'], sentence_ids: ['s-201', 's-202', 's-203', 's-204', 's-205', 's-206', 's-207', 's-208', 's-209', 's-210'] },
  { id: 'l-23-home', title: 'Household Items', description: 'Room, bed, desk, chair, and door.', display_order: 23, is_premium: true, theme: 'places', word_ids: ['w-bang', 'w-chimdae', 'w-chaeksang', 'w-uija', 'w-mun'], sentence_ids: ['s-211', 's-212', 's-213', 's-214', 's-215', 's-216', 's-217', 's-218', 's-219', 's-220'] },
  { id: 'l-24-school', title: 'School Vocabulary', description: 'Student, classroom, homework, exam, and learning.', display_order: 24, is_premium: true, theme: 'school', word_ids: ['w-haksaeng', 'w-gyosil', 'w-sukjae', 'w-sihom', 'w-baewuda'], sentence_ids: ['s-221', 's-222', 's-223', 's-224', 's-225', 's-226', 's-227', 's-228', 's-229', 's-230'] },
  { id: 'l-25-more-verbs', title: 'More Verbs', description: 'See, listen, speak, read, and write.', display_order: 25, is_premium: true, theme: 'verbs', word_ids: ['w-boda', 'w-deutda', 'w-malhada', 'w-ilgda', 'w-sseuda'], sentence_ids: ['s-231', 's-232', 's-233', 's-234', 's-235', 's-236', 's-237', 's-238', 's-239', 's-240'] },
  { id: 'l-26-questions', title: 'Question Words', description: 'What, who, why, when, and how.', display_order: 26, is_premium: true, theme: 'grammar', word_ids: ['w-mueot', 'w-nugu', 'w-wae', 'w-eonje', 'w-eotteohke'], sentence_ids: ['s-241', 's-242', 's-243', 's-244', 's-245', 's-246', 's-247', 's-248', 's-249', 's-250'] },
  { id: 'l-27-time-expr', title: 'Yesterday, Today, Tomorrow', description: 'Talk about time: yesterday, today, tomorrow, now, later.', display_order: 27, is_premium: true, theme: 'time', word_ids: ['w-eoje', 'w-oneul', 'w-naeil', 'w-jigeum', 'w-najung'], sentence_ids: ['s-251', 's-252', 's-253', 's-254', 's-255', 's-256', 's-257', 's-258', 's-259', 's-260'] },
  { id: 'l-28-topik-core', title: 'TOPIK High-Frequency Words', description: 'Person, task, speech, road, and heart — TOPIK must-know.', display_order: 28, is_premium: true, theme: 'topik', word_ids: ['w-saram', 'w-il2', 'w-mal', 'w-gil', 'w-maeum'], sentence_ids: ['s-261', 's-262', 's-263', 's-264', 's-265', 's-266', 's-267', 's-268', 's-269', 's-270'] },
  { id: 'l-29-kdrama', title: 'K-Drama Must-Know Phrases', description: 'Really, I love you, I miss you, daebak, fighting!', display_order: 29, is_premium: true, theme: 'k-culture', word_ids: ['w-jeongmal', 'w-saranghae', 'w-bogosipeo', 'w-daebak', 'w-hwaiting'], sentence_ids: ['s-271', 's-272', 's-273', 's-274', 's-275', 's-276', 's-277', 's-278', 's-279', 's-280'] },
  { id: 'l-30-office', title: 'Office & Work Basics', description: 'Work, meetings, email, phone calls, and presentations.', display_order: 30, is_premium: true, theme: 'work', word_ids: ['w-ilhada', 'w-hoeui', 'w-imeil', 'w-jeonhwa', 'w-balpyo'], sentence_ids: ['s-281', 's-282', 's-283', 's-284', 's-285', 's-286', 's-287', 's-288', 's-289', 's-290'] },
];

const SEED_VERSION = `v3:${SEED_LESSONS.length}l:${SEED_WORDS.length}w:${SEED_SENTENCES.length}s`;

export async function seedIfEmpty(): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM meta WHERE key = 'seed_version'",
  );
  if (row?.value === SEED_VERSION) return;

  await db.withTransactionAsync(async () => {
    for (const w of SEED_WORDS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO words(id, hangul, roman, meaning_en, topik_level, category) VALUES (?, ?, ?, ?, ?, ?)',
        w.id,
        w.hangul,
        w.roman,
        w.meaning_en,
        w.topik_level,
        w.category,
      );
    }

    for (const s of SEED_SENTENCES) {
      await db.runAsync(
        'INSERT OR REPLACE INTO sentences(id, hangul, formality, translation_en, topik_level) VALUES (?, ?, ?, ?, ?)',
        s.id,
        s.hangul,
        s.formality,
        s.translation_en,
        s.topik_level,
      );
      await db.runAsync('DELETE FROM sentence_words WHERE sentence_id = ?', s.id);
      for (let i = 0; i < s.word_ids.length; i++) {
        await db.runAsync(
          'INSERT OR REPLACE INTO sentence_words(sentence_id, word_id, position) VALUES (?, ?, ?)',
          s.id,
          s.word_ids[i],
          i,
        );
      }
    }

    for (const l of SEED_LESSONS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO lessons(id, title, description, display_order, is_premium, theme) VALUES (?, ?, ?, ?, ?, ?)',
        l.id,
        l.title,
        l.description,
        l.display_order,
        l.is_premium ? 1 : 0,
        l.theme,
      );
      await db.runAsync('DELETE FROM lesson_items WHERE lesson_id = ?', l.id);
      let pos = 0;
      for (const wid of l.word_ids) {
        await db.runAsync(
          'INSERT OR REPLACE INTO lesson_items(lesson_id, item_type, item_id, position) VALUES (?, ?, ?, ?)',
          l.id,
          'word',
          wid,
          pos++,
        );
      }
      for (const sid of l.sentence_ids) {
        await db.runAsync(
          'INSERT OR REPLACE INTO lesson_items(lesson_id, item_type, item_id, position) VALUES (?, ?, ?, ?)',
          l.id,
          'sentence',
          sid,
          pos++,
        );
      }
    }
    await db.runAsync(
      'INSERT OR REPLACE INTO meta(key, value) VALUES (?, ?)',
      'seed_version',
      SEED_VERSION,
    );
  });
}
