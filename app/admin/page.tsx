'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Plus, Edit, Trash2, Loader2, Youtube, Search, Check } from 'lucide-react';
import AdminDashboardLayout from '@/app/components/AdminDashboardLayout';
import ProtectedRoute from '@/app/components/ProtectedRoute';

interface Lesson {
  _id: string;
  title: string;
  displayTitle?: string;
  description: string;
  youtubeId?: string;
  level: string;
  category: string;
  viewCount: number;
  duration: string;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    youtubeId: '',
    level: 'B1',
    category: '',
    duration: '',
    transcript: [] as Array<{ id: string; text: string; translation: string; timestamp: number }>,
  });
  const [transcriptText, setTranscriptText] = useState('');
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLessons, setSelectedLessons] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      fetchLessons();
    }
  }, [status, session]);

  const fetchLessons = async () => {
    try {
      const response = await fetch('/api/lessons');
      const data = await response.json();
      setLessons(data);
    } catch (error) {
      console.error('Error fetching lessons:', error);
    } finally {
      setLoading(false);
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

  const parseTranscript = (text: string) => {
    const lines = text.trim().split('\n').filter(line => line.trim());
    const transcript = lines.map((line, index) => {
      const parts = line.split('|');
      return {
        id: `t${index + 1}`,
        text: parts[0]?.trim() || '',
        translation: parts[1]?.trim() || '',
        timestamp: index * 5, // Default 5 seconds apart
      };
    });

    return transcript;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const youtubeId = extractYoutubeId(formData.youtubeId);
      const transcript = parseTranscript(transcriptText);

      const response = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          youtubeId,
          transcript,
          thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create lesson');
      }

      await fetchLessons();
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        youtubeId: '',
        level: 'B1',
        category: '',
        duration: '',
        transcript: [],
      });
      setTranscriptText('');
    } catch (error) {
      console.error('Error creating lesson:', error);
      alert('Fehler beim Erstellen der Lektion');
    } finally {
      setSaving(false);
    }
  };

  // Filter lessons based on search query
  const filteredLessons = lessons.filter((lesson) => {
    const query = searchQuery.toLowerCase();
    return (
      lesson._id.toLowerCase().includes(query) ||
      lesson.title.toLowerCase().includes(query) ||
      lesson.description.toLowerCase().includes(query) ||
      lesson.level.toLowerCase().includes(query)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredLessons.length / itemsPerPage);
  const paginatedLessons = filteredLessons.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Toggle selection
  const toggleSelection = (id: string) => {
    setSelectedLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle all selection
  const toggleAllSelection = () => {
    if (selectedLessons.length === paginatedLessons.length) {
      setSelectedLessons([]);
    } else {
      setSelectedLessons(paginatedLessons.map((lesson) => lesson._id));
    }
  };

  // Delete selected lessons
  const handleDeleteSelected = async () => {
    if (selectedLessons.length === 0) return;

    if (!confirm(`${selectedLessons.length} Lektionen löschen?`)) {
      return;
    }

    try {
      await Promise.all(
        selectedLessons.map((id) =>
          fetch(`/api/lessons/${id}`, { method: 'DELETE' })
        )
      );

      await fetchLessons();
      setSelectedLessons([]);
    } catch (error) {
      console.error('Error deleting lessons:', error);
      alert('Fehler beim Löschen der Lektionen');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Sind Sie sicher, dass Sie diese Lektion löschen möchten?')) {
      return;
    }

    try {
      const response = await fetch(`/api/lessons/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete lesson');
      }

      await fetchLessons();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      alert('Fehler beim Löschen der Lektion');
    }
  };

  return (
    <ProtectedRoute requireAdmin={true}>
      {(status === 'loading' || loading) ? (
        <div className="min-h-screen flex items-center justify-center bg-dark">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      ) : (
        <AdminDashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Lektionen verwalten</h1>
            <p className="text-gray-400">
              Gesamt: {lessons.length} | Aktuell: {paginatedLessons.length} | Ausgewählt: {selectedLessons.length}
            </p>
          </div>

          <button
            onClick={() => router.push('/admin/lesson/new')}
            className="bg-primary hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Neue Lektion
          </button>
        </div>

        {/* Search and Actions */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Suchen nach ID, Titel, Beschreibung oder Niveau..."
              className="w-full pl-10 pr-4 py-3 bg-dark-lighter border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {selectedLessons.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              Ausgewählte löschen ({selectedLessons.length})
            </button>
          )}
        </div>

      {/* Create Lesson Form */}
      {showForm && (
        <div className="bg-dark-lighter rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Neue Lektion erstellen</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Titel *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  YouTube URL oder ID *
                </label>
                <input
                  type="text"
                  value={formData.youtubeId}
                  onChange={(e) => setFormData({ ...formData, youtubeId: e.target.value })}
                  required
                  placeholder="https://youtube.com/watch?v=... oder Video-ID"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Niveau *
                </label>
                <select
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                  <option value="B2">B2</option>
                  <option value="C1">C1</option>
                  <option value="C2">C2</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Kategorie *
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  placeholder="z.B. Alltag, Business, Reisen"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Dauer
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="z.B. 02:30"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Beschreibung *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={3}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Transkript (eine Zeile pro Satz, Format: Text | Übersetzung)
              </label>
              <textarea
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                rows={10}
                placeholder={`Ich gehe heute ins Kino. | I'm going to the cinema today.\nMöchtest du mitkommen? | Would you like to come along?`}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
              <p className="text-gray-400 text-sm mt-2">
                Tipp: Ein Satz pro Zeile. Verwenden Sie | um Text und Übersetzung zu trennen.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                Lektion erstellen
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white font-semibold px-6 py-3 rounded-lg transition"
              >
                Abbrechen
              </button>
            </div>
          </form>
        </div>
      )}

        {/* Lessons List */}
        <div className="bg-dark-lighter rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={toggleAllSelection}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition ${
                        selectedLessons.length === paginatedLessons.length && paginatedLessons.length > 0
                          ? 'bg-primary border-primary'
                          : 'border-gray-600'
                      }`}
                    >
                      {selectedLessons.length === paginatedLessons.length && paginatedLessons.length > 0 && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Titel
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Beschreibung
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Niveau
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">
                    Aktionen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {paginatedLessons.map((lesson) => (
                  <tr key={lesson._id} className="hover:bg-gray-800/50 transition">
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleSelection(lesson._id)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition ${
                          selectedLessons.includes(lesson._id)
                            ? 'bg-primary border-primary'
                            : 'border-gray-600'
                        }`}
                      >
                        {selectedLessons.includes(lesson._id) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-400 text-sm font-mono">
                        {lesson._id.substring(0, 8)}...
                      </p>
                    </td>
                     <td className="px-6 py-4">
                       <div className="flex items-center gap-3">
                         <Youtube className="w-5 h-5 text-red-500 flex-shrink-0" />
                         <div>
                           <p className="text-white font-medium">{lesson.displayTitle || lesson.title}</p>
                           <p className="text-gray-400 text-sm">{lesson.duration}</p>
                         </div>
                       </div>
                     </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 line-clamp-2 max-w-xs">
                        {lesson.description}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full">
                        {lesson.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDelete(lesson._id)}
                          className="text-red-400 hover:text-red-300 transition p-2"
                          title="Löschen"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredLessons.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400">
                  {searchQuery ? 'Keine Ergebnisse gefunden' : 'Noch keine Lektionen erstellt'}
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-700 px-6 py-4 flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Seite {currentPage} von {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Zurück
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 rounded-lg transition ${
                      currentPage === page
                        ? 'bg-primary text-white'
                        : 'bg-gray-700 hover:bg-gray-600 text-white'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Weiter
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminDashboardLayout>
      )}
    </ProtectedRoute>
  );
}
