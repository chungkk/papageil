'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save, ArrowLeft } from 'lucide-react';
import AdminDashboardLayout from '@/app/components/AdminDashboardLayout';
import ProtectedRoute from '@/app/components/ProtectedRoute';

export default function NewLessonPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  // Basic fields
  const [titel, setTitel] = useState('');
  const [anzeigeTitel, setAnzeigeTitel] = useState('');
  const [niveau, setNiveau] = useState('B1');
  const [beschreibung, setBeschreibung] = useState('');

  // Audio source - only YouTube
  const [youtubeUrl, setYoutubeUrl] = useState('');



  // SRT
  const [srtText, setSrtText] = useState('');
  const [fetchingSrt, setFetchingSrt] = useState(false);

  // Auto-generate ID from titel
  const generateLessonId = (title: string) => {
    if (title) {
      return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
    }
    return '';
  };

  const lessonId = generateLessonId(titel);

  const handleFetchSrt = async () => {
    if (!youtubeUrl) {
      alert('Bitte geben Sie zuerst eine YouTube-URL ein');
      return;
    }

    const videoId = extractYoutubeId(youtubeUrl);
    if (!videoId) {
      alert('Ungültige YouTube-URL');
      return;
    }

    setFetchingSrt(true);
    try {
      const response = await fetch(`/api/youtube-srt?v=${videoId}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error + (error.details ? ' (' + error.details + ')' : '') + (error.responsePreview ? ' Response: ' + error.responsePreview : ''));
      }
      const srt = await response.text();
      setSrtText(srt);
    } catch (error: any) {
      console.error('Error fetching SRT:', error);
      const errorDetails = error.message || 'Unknown error';
      alert('Fehler beim Laden der SRT: ' + errorDetails);
    } finally {
      setFetchingSrt(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!titel || !anzeigeTitel || !niveau || !beschreibung || !srtText) {
      alert('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    if (!youtubeUrl) {
      alert('Bitte geben Sie eine YouTube-URL ein');
      return;
    }

    setSaving(true);
    try {
      // Convert SRT to JSON
      const convertResponse = await fetch('/api/convert-srt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ srtText }),
      });
      const convertData = await convertResponse.json();
      if (!convertData.success) {
        throw new Error('SRT conversion failed');
      }

      // Create lesson
      const lessonData = {
        title: titel,
        displayTitle: anzeigeTitel,
        description: beschreibung,
        youtubeId: extractYoutubeId(youtubeUrl),
        audioUrl: youtubeUrl,
        thumbnailUrl: `https://img.youtube.com/vi/${extractYoutubeId(youtubeUrl)}/maxresdefault.jpg`,
        transcript: convertData.transcript,
        duration: '00:00:00', // TODO: extract from YouTube
        level: niveau,
        category: 'general', // Default category
      };

      const lessonResponse = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(lessonData),
      });

      if (!lessonResponse.ok) {
        const errorData = await lessonResponse.json();
        console.error('API Error:', errorData);
        throw new Error(errorData.error || 'Failed to create lesson');
      }

      alert('Lektion erfolgreich erstellt!');
      router.push('/admin');

    } catch (error) {
      console.error('Error creating lesson:', error);
      alert('Fehler beim Erstellen der Lektion');
    } finally {
      setSaving(false);
    }
  };

  const extractYoutubeId = (url: string): string => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return url;
  };

  return (
    <ProtectedRoute requireAdmin={true}>
      <AdminDashboardLayout>
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => router.push('/admin')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition"
            >
              <ArrowLeft className="w-5 h-5" />
              Zurück zur Übersicht
            </button>
          </div>

          <div className="max-w-4xl">
            <h1 className="text-3xl font-bold text-white mb-8">Neue Lektion erstellen</h1>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Grundinformationen */}
              <div className="bg-dark-lighter rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Grundinformationen</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Titel *
                    </label>
                    <input
                      type="text"
                      value={titel}
                      onChange={(e) => setTitel(e.target.value)}
                      required
                      placeholder="z.B. Einführung in die Grammatik"
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {lessonId && (
                      <p className="text-sm text-gray-400 mt-2">
                        ID: <code className="bg-gray-700 px-2 py-1 rounded">{lessonId}</code>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Anzeigetitel *
                    </label>
                    <input
                      type="text"
                      value={anzeigeTitel}
                      onChange={(e) => setAnzeigeTitel(e.target.value)}
                      required
                      placeholder="z.B. Grammatik: Grundlagen"
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Niveau *
                    </label>
                    <select
                      value={niveau}
                      onChange={(e) => setNiveau(e.target.value)}
                      required
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="A1">A1 - Anfänger</option>
                      <option value="A2">A2 - Elementar</option>
                      <option value="B1">B1 - Mittelstufe</option>
                      <option value="B2">B2 - Oberstufe</option>
                      <option value="C1">C1 - Fortgeschritten</option>
                      <option value="C2">C2 - Muttersprachlich</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Beschreibung *
                  </label>
                  <textarea
                    value={beschreibung}
                    onChange={(e) => setBeschreibung(e.target.value)}
                    required
                    rows={3}
                    placeholder="Kurze Beschreibung der Lektion..."
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
              </div>

              {/* Audio-Quelle */}
              <div className="bg-dark-lighter rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Audio-Quelle</h2>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    YouTube-URL *
                  </label>
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>



               {/* SRT-Text */}
               <div className="bg-dark-lighter rounded-xl p-6">
                 <div className="flex items-center justify-between mb-6">
                   <h2 className="text-xl font-semibold text-white">SRT-Text *</h2>
                   <button
                     type="button"
                     onClick={handleFetchSrt}
                     disabled={fetchingSrt}
                     className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50"
                   >
                     {fetchingSrt ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SRT von YouTube laden'}
                   </button>
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-300 mb-2">
                     SRT-Inhalt
                   </label>
                   <textarea
                     value={srtText}
                     onChange={(e) => setSrtText(e.target.value)}
                     required
                     rows={15}
                     placeholder={`1
00:00:01,000 --> 00:00:04,000
Hallo, willkommen zu dieser Lektion.

2
00:00:04,500 --> 00:00:07,500
Wir werden heute Grammatik lernen.`}
                     className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                   />
                   <p className="text-gray-400 text-sm mt-2">
                     Format: Nummer, Timestamp (HH:MM:SS,mmm → HH:MM:SS,mmm), Text
                   </p>
                 </div>
               </div>

              {/* Submit */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg transition disabled:opacity-50 flex-1 justify-center"
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Lektion erstellen
                </button>
              </div>
            </form>
          </div>
        </div>
      </AdminDashboardLayout>
    </ProtectedRoute>
  );
}