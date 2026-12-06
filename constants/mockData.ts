import { ImageSourcePropType } from 'react-native';

export interface Surah {
  id: number;
  number: number;
  name_arabic: string;
  name_simple: string;
  name_english: string;
  verses_count: number;
  revelation_place: 'makkah' | 'madinah';
  revelation_arabic: string;
  audio_url: string;
  duration_seconds: number;
  waveform?: number[];
  sample_ayahs?: { number: number; text: string }[];
}

export interface Reciter {
  id: string;
  name_arabic: string;
  name_english: string;
  rewaya: string;
  avatar: ImageSourcePropType;
  avatar_url?: string;
  initials: string;
  server_url: string;
  mp3quran_read_id?: number;
  count: number;
  available_surahs?: number[];
}

export interface MoodMix {
  id: string;
  title: string;
  subtitle: string;
  surah_id: number;
  reciter_id: string;
  gradient: [string, string];
  type: 'morning' | 'night' | 'serenity' | 'reverence';
}

export interface CuratedPlaylist {
  id: string;
  title: string;
  subtitle: string;
  surahIds: number[];
  reciterId: string;
  type: 'night' | 'morning' | 'heart';
}

export const RECITERS: Reciter[] = [
  {
    id: 'abdulbasit',
    name_arabic: 'الشيخ عبد الباسط عبد الصمد',
    name_english: 'Abdulbasit Abdulsamad',
    rewaya: 'المصحف المرتل',
    avatar: require('../assets/reciters/abdulbasit.jpg'),
    initials: 'عبد الباسط',
    server_url: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3',
    mp3quran_read_id: 53,
    count: 114,
  },
  {
    id: 'alafasy',
    name_arabic: 'الشيخ مشاري راشد العفاسي',
    name_english: 'Mishary Rashid Alafasy',
    rewaya: 'حفص عن عاصم',
    avatar: require('../assets/reciters/alafasy.jpg'),
    initials: 'العفاسي',
    server_url: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1',
    mp3quran_read_id: 123,
    count: 114,
  },
  {
    id: 'dossari',
    name_arabic: 'الشيخ ياسر الدوسري',
    name_english: 'Yasser Al-Dosari',
    rewaya: 'حفص عن عاصم',
    avatar: require('../assets/reciters/dossari.jpg'),
    initials: 'الدوسري',
    server_url: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1',
    mp3quran_read_id: 92,
    count: 114,
  },
  {
    id: 'ali_jaber',
    name_arabic: 'الشيخ علي جابر',
    name_english: 'Ali Jaber',
    rewaya: 'حفص عن عاصم',
    avatar: require('../assets/reciters/ali_jaber.jpg'),
    initials: 'علي جابر',
    server_url: 'https://cdn.mp3quran.net/audio/ali-jaber/r1',
    mp3quran_read_id: 76,
    count: 114,
  },
  {
    id: 'sudais',
    name_arabic: 'الشيخ عبد الرحمن السديس',
    name_english: 'Abdul Rahman Al-Sudais',
    rewaya: 'حفص عن عاصم',
    avatar: require('../assets/reciters/sudais.jpg'),
    initials: 'السديس',
    server_url: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1',
    mp3quran_read_id: 54,
    count: 114,
  },
  {
    id: 'muaiqly',
    name_arabic: 'الشيخ ماهر المعيقلي',
    name_english: 'Maher Al-Muaiqly',
    rewaya: 'المصحف المجود',
    avatar: require('../assets/reciters/muaiqly.jpg'),
    initials: 'المعيقلي',
    server_url: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r3',
    mp3quran_read_id: 133,
    count: 114,
  },
  {
    id: 'islam_sobhi',
    name_arabic: 'القارئ إسلام صبحي',
    name_english: 'Islam Sobhi',
    rewaya: 'حفص عن عاصم',
    avatar: require('../assets/reciters/islam_sobhi.jpg'),
    initials: 'إسلام صبحي',
    server_url: 'https://cdn.mp3quran.net/audio/islam-sobhi/r1',
    mp3quran_read_id: 253,
    count: 109,
    available_surahs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38, 41, 42, 43, 44, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114],
  },
];

export const MOOD_MIXES: MoodMix[] = [
  {
    id: 'morning_mix',
    title: 'أذكار وتلاوات الصباح',
    subtitle: 'انطلاقة مباركة ليومك بآيات النور والسكينة',
    surah_id: 18,
    reciter_id: 'sudais',
    gradient: ['#3B2209', '#1A1105'],
    type: 'morning',
  },
  {
    id: 'sleep_mix',
    title: 'تلاوات هادئة للنوم',
    subtitle: 'سورة الملك والرحمن لسكينة الروح والمنام',
    surah_id: 67,
    reciter_id: 'dossari',
    gradient: ['#1E1B4B', '#0A091E'],
    type: 'night',
  },
  {
    id: 'serenity_mix',
    title: 'آيات السكينة والطمأنينة',
    subtitle: 'راحة القلوب وتفريج الهموم بكلام رب العالمين',
    surah_id: 36,
    reciter_id: 'alafasy',
    gradient: ['#042F2E', '#021817'],
    type: 'serenity',
  },
];

export const CURATED_PLAYLISTS: CuratedPlaylist[] = [
  {
    id: '1',
    title: 'سكن الليل',
    subtitle: 'الملك • السجدة • الدخان • تبارك',
    surahIds: [67, 32, 44, 55],
    reciterId: 'dossari',
    type: 'night',
  },
  {
    id: '2',
    title: 'بركة الفجر والجمعة',
    subtitle: 'الكهف • يس • ق',
    surahIds: [18, 36, 50],
    reciterId: 'abdulbasit',
    type: 'morning',
  },
  {
    id: '3',
    title: 'آيات السكينة والشفاء',
    subtitle: 'الفاتحة • الرحمن • الواقعة • الإخلاص • المعوذات',
    surahIds: [1, 55, 56, 112, 113, 114],
    reciterId: 'alafasy',
    type: 'heart',
  },
];

export const formatSurahNumber = (num: number): string => {
  return num.toString().padStart(3, '0');
};

export const ALL_SURAHS: Surah[] = [
  {"id": 1, "number": 1, "name_arabic": "الفاتحة", "name_simple": "Al-Fatihah", "name_english": "سورة الفاتحة", "verses_count": 7, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 45, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/001.mp3"},
  {"id": 2, "number": 2, "name_arabic": "البقرة", "name_simple": "Al-Baqarah", "name_english": "سورة البقرة", "verses_count": 286, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 7320, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/002.mp3"},
  {"id": 3, "number": 3, "name_arabic": "آل عمران", "name_simple": "Ali 'Imran", "name_english": "Family of Imran", "verses_count": 200, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 4680, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/003.mp3"},
  {"id": 4, "number": 4, "name_arabic": "النساء", "name_simple": "An-Nisa", "name_english": "The Women", "verses_count": 176, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 4740, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/004.mp3"},
  {"id": 5, "number": 5, "name_arabic": "المائدة", "name_simple": "Al-Ma'idah", "name_english": "The Table Spread", "verses_count": 120, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 3480, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/005.mp3"},
  {"id": 6, "number": 6, "name_arabic": "الأنعام", "name_simple": "Al-An'am", "name_english": "The Cattle", "verses_count": 165, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 3720, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/006.mp3"},
  {"id": 7, "number": 7, "name_arabic": "الأعراف", "name_simple": "Al-A'raf", "name_english": "The Heights", "verses_count": 206, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 4140, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/007.mp3"},
  {"id": 8, "number": 8, "name_arabic": "الأنفال", "name_simple": "Al-Anfal", "name_english": "The Spoils of War", "verses_count": 75, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 1680, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/008.mp3"},
  {"id": 9, "number": 9, "name_arabic": "التوبة", "name_simple": "At-Tawbah", "name_english": "The Repentance", "verses_count": 129, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 3120, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/009.mp3"},
  {"id": 10, "number": 10, "name_arabic": "يونس", "name_simple": "Yunus", "name_english": "Jonah", "verses_count": 109, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 2400, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/010.mp3"},
  {"id": 11, "number": 11, "name_arabic": "هود", "name_simple": "Hud", "name_english": "Hud", "verses_count": 123, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 2520, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/011.mp3"},
  {"id": 12, "number": 12, "name_arabic": "يوسف", "name_simple": "Yusuf", "name_english": "Joseph", "verses_count": 111, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 2340, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/012.mp3"},
  {"id": 13, "number": 13, "name_arabic": "الرعد", "name_simple": "Ar-Ra'd", "name_english": "The Thunder", "verses_count": 43, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 1260, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/013.mp3"},
  {"id": 14, "number": 14, "name_arabic": "ابراهيم", "name_simple": "Ibrahim", "name_english": "Abraham", "verses_count": 52, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1200, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/014.mp3"},
  {"id": 15, "number": 15, "name_arabic": "الحجر", "name_simple": "Al-Hijr", "name_english": "The Rocky Tract", "verses_count": 99, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1020, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/015.mp3"},
  {"id": 16, "number": 16, "name_arabic": "النحل", "name_simple": "An-Nahl", "name_english": "The Bee", "verses_count": 128, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 2460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/016.mp3"},
  {"id": 17, "number": 17, "name_arabic": "الإسراء", "name_simple": "Al-Isra", "name_english": "The Night Journey", "verses_count": 111, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 2160, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/017.mp3"},
  {"id": 18, "number": 18, "name_arabic": "سورة الكهف", "name_simple": "Al-Kahf", "name_english": "The Cave", "verses_count": 110, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1540, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/018.mp3", "sample_ayahs": [{"number": 1, "text": "الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجًا ۜ"}, {"number": 2, "text": "قَيِّمًا لِّيُنذِرَ بَأْسًا شَدِيدًا مِّن لَّدُنْهُ وَيُبَشِّرَ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا"}, {"number": 3, "text": "مَّاكِثِينَ فِيهِ أَبَدًا"}, {"number": 4, "text": "وَيُنذِرَ الَّذِينَ قَالُوا اتَّخَذَ اللَّهُ وَلَدًا"}, {"number": 5, "text": "مَّا لَهُم بِهِ مِنْ عِلْمٍ وَلَا لِآبَائِهِمْ ۚ كَبُرَتْ كَلِمَةً تَخْرُجُ مِنْ أَفْوَاهِهِمْ ۚ إِن يَقُولُونَ إِلَّا كَذِبًا"}]},
  {"id": 19, "number": 19, "name_arabic": "مريم", "name_simple": "Maryam", "name_english": "Mary", "verses_count": 98, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1620, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/019.mp3"},
  {"id": 20, "number": 20, "name_arabic": "طه", "name_simple": "Taha", "name_english": "Ta-Ha", "verses_count": 135, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1800, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/020.mp3"},
  {"id": 21, "number": 21, "name_arabic": "الأنبياء", "name_simple": "Al-Anbya", "name_english": "The Prophets", "verses_count": 112, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/021.mp3"},
  {"id": 22, "number": 22, "name_arabic": "الحج", "name_simple": "Al-Hajj", "name_english": "The Pilgrimage", "verses_count": 78, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/022.mp3"},
  {"id": 23, "number": 23, "name_arabic": "المؤمنون", "name_simple": "Al-Mu'minun", "name_english": "The Believers", "verses_count": 118, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 920, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/023.mp3"},
  {"id": 24, "number": 24, "name_arabic": "النور", "name_simple": "An-Nur", "name_english": "The Light", "verses_count": 64, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/024.mp3"},
  {"id": 25, "number": 25, "name_arabic": "الفرقان", "name_simple": "Al-Furqan", "name_english": "The Criterion", "verses_count": 77, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 920, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/025.mp3"},
  {"id": 26, "number": 26, "name_arabic": "الشعراء", "name_simple": "Ash-Shu'ara", "name_english": "The Poets", "verses_count": 227, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/026.mp3"},
  {"id": 27, "number": 27, "name_arabic": "النمل", "name_simple": "An-Naml", "name_english": "The Ant", "verses_count": 93, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1035, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/027.mp3"},
  {"id": 28, "number": 28, "name_arabic": "القصص", "name_simple": "Al-Qasas", "name_english": "The Stories", "verses_count": 88, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1380, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/028.mp3"},
  {"id": 29, "number": 29, "name_arabic": "العنكبوت", "name_simple": "Al-'Ankabut", "name_english": "The Spider", "verses_count": 69, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1035, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/029.mp3"},
  {"id": 30, "number": 30, "name_arabic": "الروم", "name_simple": "Ar-Rum", "name_english": "The Romans", "verses_count": 60, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 805, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/030.mp3"},
  {"id": 31, "number": 31, "name_arabic": "لقمان", "name_simple": "Luqman", "name_english": "Luqman", "verses_count": 34, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/031.mp3"},
  {"id": 32, "number": 32, "name_arabic": "السجدة", "name_simple": "As-Sajdah", "name_english": "The Prostration", "verses_count": 30, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/032.mp3"},
  {"id": 33, "number": 33, "name_arabic": "الأحزاب", "name_simple": "Al-Ahzab", "name_english": "The Combined Forces", "verses_count": 73, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/033.mp3"},
  {"id": 34, "number": 34, "name_arabic": "سبإ", "name_simple": "Saba", "name_english": "Sheba", "verses_count": 54, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 805, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/034.mp3"},
  {"id": 35, "number": 35, "name_arabic": "فاطر", "name_simple": "Fatir", "name_english": "Originator", "verses_count": 45, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 805, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/035.mp3"},
  {"id": 36, "number": 36, "name_arabic": "يس", "name_simple": "Ya-Sin", "name_english": "Ya Sin", "verses_count": 83, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1260, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/036.mp3"},
  {"id": 37, "number": 37, "name_arabic": "الصافات", "name_simple": "As-Saffat", "name_english": "Those who set the Ranks", "verses_count": 182, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 805, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/037.mp3"},
  {"id": 38, "number": 38, "name_arabic": "ص", "name_simple": "Sad", "name_english": "The Letter \"Saad\"", "verses_count": 88, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 690, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/038.mp3"},
  {"id": 39, "number": 39, "name_arabic": "الزمر", "name_simple": "Az-Zumar", "name_english": "The Troops", "verses_count": 75, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/039.mp3"},
  {"id": 40, "number": 40, "name_arabic": "غافر", "name_simple": "Ghafir", "name_english": "The Forgiver", "verses_count": 85, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 1150, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/040.mp3"},
  {"id": 41, "number": 41, "name_arabic": "فصلت", "name_simple": "Fussilat", "name_english": "Explained in Detail", "verses_count": 54, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 690, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/041.mp3"},
  {"id": 42, "number": 42, "name_arabic": "الشورى", "name_simple": "Ash-Shuraa", "name_english": "The Consultation", "verses_count": 53, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 805, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/042.mp3"},
  {"id": 43, "number": 43, "name_arabic": "الزخرف", "name_simple": "Az-Zukhruf", "name_english": "The Ornaments of Gold", "verses_count": 89, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 805, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/043.mp3"},
  {"id": 44, "number": 44, "name_arabic": "الدخان", "name_simple": "Ad-Dukhan", "name_english": "The Smoke", "verses_count": 59, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/044.mp3"},
  {"id": 45, "number": 45, "name_arabic": "الجاثية", "name_simple": "Al-Jathiyah", "name_english": "The Crouching", "verses_count": 37, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/045.mp3"},
  {"id": 46, "number": 46, "name_arabic": "الأحقاف", "name_simple": "Al-Ahqaf", "name_english": "The Wind-Curved Sandhills", "verses_count": 35, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 575, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/046.mp3"},
  {"id": 47, "number": 47, "name_arabic": "محمد", "name_simple": "Muhammad", "name_english": "Muhammad", "verses_count": 38, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/047.mp3"},
  {"id": 48, "number": 48, "name_arabic": "الفتح", "name_simple": "Al-Fath", "name_english": "The Victory", "verses_count": 29, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 575, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/048.mp3"},
  {"id": 49, "number": 49, "name_arabic": "الحجرات", "name_simple": "Al-Hujurat", "name_english": "The Rooms", "verses_count": 18, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/049.mp3"},
  {"id": 50, "number": 50, "name_arabic": "ق", "name_simple": "Qaf", "name_english": "The Letter \"Qaf\"", "verses_count": 45, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/050.mp3"},
  {"id": 51, "number": 51, "name_arabic": "الذاريات", "name_simple": "Adh-Dhariyat", "name_english": "The Winnowing Winds", "verses_count": 60, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/051.mp3"},
  {"id": 52, "number": 52, "name_arabic": "الطور", "name_simple": "At-Tur", "name_english": "The Mount", "verses_count": 49, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/052.mp3"},
  {"id": 53, "number": 53, "name_arabic": "النجم", "name_simple": "An-Najm", "name_english": "The Star", "verses_count": 62, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/053.mp3"},
  {"id": 54, "number": 54, "name_arabic": "القمر", "name_simple": "Al-Qamar", "name_english": "The Moon", "verses_count": 55, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/054.mp3"},
  {"id": 55, "number": 55, "name_arabic": "الرحمن", "name_simple": "Ar-Rahman", "name_english": "The Beneficent", "verses_count": 78, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 840, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/055.mp3"},
  {"id": 56, "number": 56, "name_arabic": "الواقعة", "name_simple": "Al-Waqi'ah", "name_english": "The Inevitable", "verses_count": 96, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 840, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/056.mp3"},
  {"id": 57, "number": 57, "name_arabic": "الحديد", "name_simple": "Al-Hadid", "name_english": "The Iron", "verses_count": 29, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 575, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/057.mp3"},
  {"id": 58, "number": 58, "name_arabic": "المجادلة", "name_simple": "Al-Mujadila", "name_english": "The Pleading Woman", "verses_count": 22, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/058.mp3"},
  {"id": 59, "number": 59, "name_arabic": "الحشر", "name_simple": "Al-Hashr", "name_english": "The Exile", "verses_count": 24, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 460, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/059.mp3"},
  {"id": 60, "number": 60, "name_arabic": "الممتحنة", "name_simple": "Al-Mumtahanah", "name_english": "She that is to be examined", "verses_count": 13, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/060.mp3"},
  {"id": 61, "number": 61, "name_arabic": "الصف", "name_simple": "As-Saf", "name_english": "The Ranks", "verses_count": 14, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/061.mp3"},
  {"id": 62, "number": 62, "name_arabic": "الجمعة", "name_simple": "Al-Jumu'ah", "name_english": "The Congregation, Friday", "verses_count": 11, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/062.mp3"},
  {"id": 63, "number": 63, "name_arabic": "المنافقون", "name_simple": "Al-Munafiqun", "name_english": "The Hypocrites", "verses_count": 11, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/063.mp3"},
  {"id": 64, "number": 64, "name_arabic": "التغابن", "name_simple": "At-Taghabun", "name_english": "The Mutual Disillusion", "verses_count": 18, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/064.mp3"},
  {"id": 65, "number": 65, "name_arabic": "الطلاق", "name_simple": "At-Talaq", "name_english": "The Divorce", "verses_count": 12, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/065.mp3"},
  {"id": 66, "number": 66, "name_arabic": "التحريم", "name_simple": "At-Tahrim", "name_english": "The Prohibition", "verses_count": 12, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/066.mp3"},
  {"id": 67, "number": 67, "name_arabic": "الملك", "name_simple": "Al-Mulk", "name_english": "The Sovereignty", "verses_count": 30, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 600, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/067.mp3"},
  {"id": 68, "number": 68, "name_arabic": "القلم", "name_simple": "Al-Qalam", "name_english": "The Pen", "verses_count": 52, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/068.mp3"},
  {"id": 69, "number": 69, "name_arabic": "الحاقة", "name_simple": "Al-Haqqah", "name_english": "The Reality", "verses_count": 52, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/069.mp3"},
  {"id": 70, "number": 70, "name_arabic": "المعارج", "name_simple": "Al-Ma'arij", "name_english": "The Ascending Stairways", "verses_count": 44, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/070.mp3"},
  {"id": 71, "number": 71, "name_arabic": "نوح", "name_simple": "Nuh", "name_english": "Noah", "verses_count": 28, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/071.mp3"},
  {"id": 72, "number": 72, "name_arabic": "الجن", "name_simple": "Al-Jinn", "name_english": "The Jinn", "verses_count": 28, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/072.mp3"},
  {"id": 73, "number": 73, "name_arabic": "المزمل", "name_simple": "Al-Muzzammil", "name_english": "The Enshrouded One", "verses_count": 20, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/073.mp3"},
  {"id": 74, "number": 74, "name_arabic": "المدثر", "name_simple": "Al-Muddaththir", "name_english": "The Cloaked One", "verses_count": 56, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/074.mp3"},
  {"id": 75, "number": 75, "name_arabic": "القيامة", "name_simple": "Al-Qiyamah", "name_english": "The Resurrection", "verses_count": 40, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/075.mp3"},
  {"id": 76, "number": 76, "name_arabic": "الانسان", "name_simple": "Al-Insan", "name_english": "The Man", "verses_count": 31, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/076.mp3"},
  {"id": 77, "number": 77, "name_arabic": "المرسلات", "name_simple": "Al-Mursalat", "name_english": "The Emissaries", "verses_count": 50, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/077.mp3"},
  {"id": 78, "number": 78, "name_arabic": "النبإ", "name_simple": "An-Naba", "name_english": "The Tidings", "verses_count": 40, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/078.mp3"},
  {"id": 79, "number": 79, "name_arabic": "النازعات", "name_simple": "An-Nazi'at", "name_english": "Those who drag forth", "verses_count": 46, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/079.mp3"},
  {"id": 80, "number": 80, "name_arabic": "عبس", "name_simple": "'Abasa", "name_english": "He Frowned", "verses_count": 42, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/080.mp3"},
  {"id": 81, "number": 81, "name_arabic": "التكوير", "name_simple": "At-Takwir", "name_english": "The Overthrowing", "verses_count": 29, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/081.mp3"},
  {"id": 82, "number": 82, "name_arabic": "الإنفطار", "name_simple": "Al-Infitar", "name_english": "The Cleaving", "verses_count": 19, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/082.mp3"},
  {"id": 83, "number": 83, "name_arabic": "المطففين", "name_simple": "Al-Mutaffifin", "name_english": "The Defrauding", "verses_count": 36, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 345, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/083.mp3"},
  {"id": 84, "number": 84, "name_arabic": "الإنشقاق", "name_simple": "Al-Inshiqaq", "name_english": "The Sundering", "verses_count": 25, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/084.mp3"},
  {"id": 85, "number": 85, "name_arabic": "البروج", "name_simple": "Al-Buruj", "name_english": "The Mansions of the Stars", "verses_count": 22, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/085.mp3"},
  {"id": 86, "number": 86, "name_arabic": "الطارق", "name_simple": "At-Tariq", "name_english": "The Nightcommer", "verses_count": 17, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/086.mp3"},
  {"id": 87, "number": 87, "name_arabic": "الأعلى", "name_simple": "Al-A'la", "name_english": "The Most High", "verses_count": 19, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/087.mp3"},
  {"id": 88, "number": 88, "name_arabic": "الغاشية", "name_simple": "Al-Ghashiyah", "name_english": "The Overwhelming", "verses_count": 26, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/088.mp3"},
  {"id": 89, "number": 89, "name_arabic": "الفجر", "name_simple": "Al-Fajr", "name_english": "The Dawn", "verses_count": 30, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/089.mp3"},
  {"id": 90, "number": 90, "name_arabic": "البلد", "name_simple": "Al-Balad", "name_english": "The City", "verses_count": 20, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/090.mp3"},
  {"id": 91, "number": 91, "name_arabic": "الشمس", "name_simple": "Ash-Shams", "name_english": "The Sun", "verses_count": 15, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/091.mp3"},
  {"id": 92, "number": 92, "name_arabic": "الليل", "name_simple": "Al-Layl", "name_english": "The Night", "verses_count": 21, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/092.mp3"},
  {"id": 93, "number": 93, "name_arabic": "الضحى", "name_simple": "Ad-Duhaa", "name_english": "The Morning Hours", "verses_count": 11, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/093.mp3"},
  {"id": 94, "number": 94, "name_arabic": "الشرح", "name_simple": "Ash-Sharh", "name_english": "The Relief", "verses_count": 8, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/094.mp3"},
  {"id": 95, "number": 95, "name_arabic": "التين", "name_simple": "At-Tin", "name_english": "The Fig", "verses_count": 8, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/095.mp3"},
  {"id": 96, "number": 96, "name_arabic": "العلق", "name_simple": "Al-'Alaq", "name_english": "The Clot", "verses_count": 19, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/096.mp3"},
  {"id": 97, "number": 97, "name_arabic": "القدر", "name_simple": "Al-Qadr", "name_english": "The Power", "verses_count": 5, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/097.mp3"},
  {"id": 98, "number": 98, "name_arabic": "البينة", "name_simple": "Al-Bayyinah", "name_english": "The Clear Proof", "verses_count": 8, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/098.mp3"},
  {"id": 99, "number": 99, "name_arabic": "الزلزلة", "name_simple": "Az-Zalzalah", "name_english": "The Earthquake", "verses_count": 8, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/099.mp3"},
  {"id": 100, "number": 100, "name_arabic": "العاديات", "name_simple": "Al-'Adiyat", "name_english": "The Courser", "verses_count": 11, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 230, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/100.mp3"},
  {"id": 101, "number": 101, "name_arabic": "القارعة", "name_simple": "Al-Qari'ah", "name_english": "The Calamity", "verses_count": 11, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/101.mp3"},
  {"id": 102, "number": 102, "name_arabic": "التكاثر", "name_simple": "At-Takathur", "name_english": "The Rivalry in world increase", "verses_count": 8, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/102.mp3"},
  {"id": 103, "number": 103, "name_arabic": "العصر", "name_simple": "Al-'Asr", "name_english": "The Declining Day", "verses_count": 3, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/103.mp3"},
  {"id": 104, "number": 104, "name_arabic": "الهمزة", "name_simple": "Al-Humazah", "name_english": "The Traducer", "verses_count": 9, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/104.mp3"},
  {"id": 105, "number": 105, "name_arabic": "الفيل", "name_simple": "Al-Fil", "name_english": "The Elephant", "verses_count": 5, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/105.mp3"},
  {"id": 106, "number": 106, "name_arabic": "قريش", "name_simple": "Quraysh", "name_english": "Quraysh", "verses_count": 4, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/106.mp3"},
  {"id": 107, "number": 107, "name_arabic": "الماعون", "name_simple": "Al-Ma'un", "name_english": "The Small kindnesses", "verses_count": 7, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/107.mp3"},
  {"id": 108, "number": 108, "name_arabic": "الكوثر", "name_simple": "Al-Kawthar", "name_english": "The Abundance", "verses_count": 3, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/108.mp3"},
  {"id": 109, "number": 109, "name_arabic": "الكافرون", "name_simple": "Al-Kafirun", "name_english": "The Disbelievers", "verses_count": 6, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/109.mp3"},
  {"id": 110, "number": 110, "name_arabic": "النصر", "name_simple": "An-Nasr", "name_english": "The Divine Support", "verses_count": 3, "revelation_place": "madinah", "revelation_arabic": "مدنية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/110.mp3"},
  {"id": 111, "number": 111, "name_arabic": "المسد", "name_simple": "Al-Masad", "name_english": "The Palm Fiber", "verses_count": 5, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 115, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/111.mp3"},
  {"id": 112, "number": 112, "name_arabic": "الإخلاص", "name_simple": "Al-Ikhlas", "name_english": "The Sincerity", "verses_count": 4, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 35, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/112.mp3"},
  {"id": 113, "number": 113, "name_arabic": "الفلق", "name_simple": "Al-Falaq", "name_english": "The Daybreak", "verses_count": 5, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 45, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/113.mp3"},
  {"id": 114, "number": 114, "name_arabic": "الناس", "name_simple": "An-Nas", "name_english": "Mankind", "verses_count": 6, "revelation_place": "makkah", "revelation_arabic": "مكية", "duration_seconds": 55, "audio_url": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/114.mp3"},
];

export const DEFAULT_WAVEFORM_BARS = [
  0.25, 0.45, 0.60, 0.35, 0.75, 0.90, 0.55, 0.40, 0.65, 0.85,
  1.00, 0.80, 0.70, 0.95, 0.60, 0.45, 0.70, 0.85, 0.90, 0.65,
  0.50, 0.75, 0.88, 0.92, 0.78, 0.60, 0.82, 0.95, 0.70, 0.55,
  0.65, 0.80, 0.60, 0.45, 0.70, 0.50, 0.40, 0.60, 0.45, 0.35,
  0.50, 0.40, 0.30, 0.25, 0.20
];