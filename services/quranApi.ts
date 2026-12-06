import { ALL_SURAHS, RECITERS, Surah, Reciter, formatSurahNumber } from '../constants/mockData';

const QURAN_COM_BASE = 'https://api.quran.com/api/v4';
const MP3QURAN_BASE = 'https://mp3quran.net/api/v3';

export interface AyahVerse {
  id: number;
  verse_key: string;
  text_uthmani: string;
  verse_number: number;
  timestamp_from: number; // millisecond start time
  timestamp_to: number;   // millisecond end time
  duration_ms: number;
}

const ayahsCache: Record<string, AyahVerse[]> = {};

export const QuranApiService = {
  /**
   * Fetch all 114 Surahs metadata.
   * If live API fails, returns the full 114-Surah offline dataset instantly.
   */
  async getSurahs(): Promise<Surah[]> {
    try {
      const response = await fetch(`${QURAN_COM_BASE}/chapters?language=ar`, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Network response not ok');
      const data = await response.json();

      if (data && data.chapters && Array.isArray(data.chapters)) {
        return data.chapters.map((ch: any) => {
          const fallback = ALL_SURAHS.find((s) => s.id === ch.id);
          return {
            id: ch.id,
            number: ch.id,
            name_arabic: fallback?.name_arabic || ch.name_arabic || `سورة ${ch.id}`,
            name_simple: ch.name_simple || fallback?.name_simple || `Surah ${ch.id}`,
            name_english: ch.translated_name?.name || fallback?.name_english || '',
            verses_count: ch.verses_count || fallback?.verses_count || 0,
            revelation_place: ch.revelation_place === 'madinah' ? 'madinah' : 'makkah',
            revelation_arabic: ch.revelation_place === 'madinah' ? 'مدنية' : 'مكية',
            duration_seconds: fallback?.duration_seconds || 1200,
            audio_url:
              fallback?.audio_url ||
              `https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/${formatSurahNumber(ch.id)}.mp3`,
            sample_ayahs: fallback?.sample_ayahs,
          };
        });
      }
      return ALL_SURAHS;
    } catch (error) {
      console.warn('Live API Quran.com unreachable, using offline 114-Surah dataset:', error);
      return ALL_SURAHS;
    }
  },

  /**
   * Get list of top Quran reciters.
   */
  async getReciters(): Promise<Reciter[]> {
    return RECITERS;
  },

  /**
   * Fetch full Uthmani Quranic text with exact millisecond timestamps matched to the active Reciter.
   * Uses mp3quran.net v3 ayat_timing matched to the exact folder_url MP3, falling back cleanly
   * to Quran.com segments or proportional estimation if unavailable/offline.
   */
  async getSurahAyahs(
    surahNumber: number,
    totalDurationSeconds: number = 1200,
    mp3quranReadId?: number
  ): Promise<AyahVerse[]> {
    const cacheKey = `${surahNumber}_${mp3quranReadId || 'default'}`;
    if (ayahsCache[cacheKey]) {
      return ayahsCache[cacheKey];
    }

    try {
      const timingPromise = mp3quranReadId
        ? fetch(`${MP3QURAN_BASE}/ayat_timing?surah=${surahNumber}&read=${mp3quranReadId}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : Promise.resolve(null);

      const [textRes, mp3TimingData] = await Promise.all([
        fetch(`${QURAN_COM_BASE}/quran/verses/uthmani?chapter_number=${surahNumber}`),
        timingPromise,
      ]);

      if (!textRes.ok) throw new Error('Failed to fetch ayahs');
      const textData = await textRes.json();

      const timestampsMap: Record<number, { from: number; to: number; duration: number }> = {};

      // Primary timing: mp3quran.net exact reciter timestamps
      if (Array.isArray(mp3TimingData) && mp3TimingData.length > 0) {
        for (const t of mp3TimingData) {
          const ayahNum = Number(t?.ayah);
          if (!isNaN(ayahNum) && ayahNum > 0) {
            const from = Number(t.start_time) || 0;
            const to = Number(t.end_time) || from + 4000;
            timestampsMap[ayahNum] = {
              from,
              to,
              duration: Math.max(500, to - from),
            };
          }
        }
      } else {
        // Secondary timing fallback if mp3quran read lacks timings
        try {
          const timingRes = await fetch(
            `${QURAN_COM_BASE}/chapter_recitations/7/${surahNumber}?segments=true`
          );
          if (timingRes.ok) {
            const timingData = await timingRes.json();
            if (Array.isArray(timingData?.audio_file?.timestamps)) {
              for (const t of timingData.audio_file.timestamps) {
                const parts = (t.verse_key || '').split(':');
                const ayahNum = parseInt(parts[1], 10);
                if (!isNaN(ayahNum) && ayahNum > 0) {
                  timestampsMap[ayahNum] = {
                    from: t.timestamp_from || 0,
                    to: t.timestamp_to || (t.timestamp_from + (t.duration || 5000)),
                    duration: t.duration || 5000,
                  };
                }
              }
            }
          }
        } catch (e) {
          console.warn('Quran.com timing fallback skipped:', e);
        }
      }

      if (textData && textData.verses && Array.isArray(textData.verses)) {
        const totalDurationMs = totalDurationSeconds * 1000;
        let runningOffsetMs = 0;
        const totalChars = textData.verses.reduce(
          (acc: number, v: any) => acc + (v.text_uthmani?.length || 20),
          0
        );

        const result: AyahVerse[] = textData.verses.map((v: any, index: number) => {
          const verseNum = index + 1;
          const exactTiming = timestampsMap[verseNum];

          let from = 0;
          let to = 0;
          let duration = 0;

          if (exactTiming) {
            from = exactTiming.from;
            to = exactTiming.to;
            duration = exactTiming.duration;
            runningOffsetMs = to;
          } else {
            const charCount = v.text_uthmani?.length || 25;
            const fraction = totalChars > 0 ? charCount / totalChars : 1 / textData.verses.length;
            duration = Math.max(2500, Math.floor(fraction * totalDurationMs));
            from = runningOffsetMs;
            to = runningOffsetMs + duration;
            runningOffsetMs = to;
          }

          return {
            id: v.id || verseNum,
            verse_key: v.verse_key || `${surahNumber}:${verseNum}`,
            text_uthmani: v.text_uthmani,
            verse_number: verseNum,
            timestamp_from: from,
            timestamp_to: to,
            duration_ms: duration,
          };
        });

        ayahsCache[cacheKey] = result;
        return result;
      }

      throw new Error('No verses returned');
    } catch (error) {
      console.warn(`Fallback to local ayahs for surah ${surahNumber}:`, error);
      const surah = ALL_SURAHS.find((s) => s.id === surahNumber);
      const fallbackList = surah?.sample_ayahs || [
        { number: 1, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
        { number: 2, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ' },
        { number: 3, text: 'الرَّحْمَٰنِ الرَّحِيمِ' },
        { number: 4, text: 'مَالِكِ يَوْمِ الدِّينِ' },
      ];

      const totalDurationMs = (surah?.duration_seconds || totalDurationSeconds) * 1000;
      const step = Math.floor(totalDurationMs / fallbackList.length);

      return fallbackList.map((a, i) => ({
        id: a.number,
        verse_key: `${surahNumber}:${a.number}`,
        text_uthmani: a.text,
        verse_number: a.number,
        timestamp_from: i * step,
        timestamp_to: (i + 1) * step,
        duration_ms: step,
      }));
    }
  },

  /**
   * Get direct audio streaming MP3 URL for a Surah with a specific Reciter.
   */
  getAudioUrl(surahNumber: number, reciter: Reciter): string {
    const formattedNum = formatSurahNumber(surahNumber);
    return `${reciter.server_url}/${formattedNum}.mp3`;
  },
};
