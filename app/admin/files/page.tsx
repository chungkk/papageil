'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Trash2,
  Loader2,
  File as FileIcon,
  Music,
  FileJson,
  Image as ImageIcon,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import AdminDashboardLayout from '@/app/components/AdminDashboardLayout';
import ProtectedRoute from '@/app/components/ProtectedRoute';

interface FileStats {
  total: number;
  unused: number;
  old: number;
  byType: {
    audio: { total: number; unused: number };
    json: { total: number; unused: number };
    image: { total: number; unused: number };
    other: { total: number; unused: number };
  };
  oldFiles: Array<{
    _id: string;
    filename: string;
    filepath: string;
    fileType: string;
    createdAt: string;
  }>;
}

interface File {
  _id: string;
  filename: string;
  filepath: string;
  fileType: string;
  size: number;
  isUsed: boolean;
  createdAt: string;
}

export default function FilesManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<FileStats | null>(null);
  const [files, setFiles] = useState<{ [key: string]: File[] }>({
    audio: [],
    json: [],
    image: [],
    other: [],
  });
  const [loading, setLoading] = useState(true);
  const [cleaning, setCleaning] = useState(false);

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      fetchStats();
      fetchFiles();
    }
  }, [status, session]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/files/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const types = ['audio', 'json', 'image', 'other'];
      const fetchPromises = types.map(async (type) => {
        const response = await fetch(`/api/files?type=${type}&unused=true`);
        const data = await response.json();
        return { type, data };
      });

      const results = await Promise.all(fetchPromises);
      const filesObj: { [key: string]: File[] } = {};

      results.forEach(({ type, data }) => {
        filesObj[type] = data;
      });

      setFiles(filesObj);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCleanupOld = async () => {
    if (!confirm('Alle alten Dateien (älter als 3 Tage) löschen?')) {
      return;
    }

    try {
      setCleaning(true);
      const response = await fetch('/api/files/cleanup?action=old', {
        method: 'DELETE',
      });

      const data = await response.json();
      alert(`${data.deletedCount} Dateien gelöscht`);

      await fetchStats();
      await fetchFiles();
    } catch (error) {
      console.error('Error cleaning up old files:', error);
      alert('Fehler beim Löschen der Dateien');
    } finally {
      setCleaning(false);
    }
  };

  const handleCleanupType = async (type: string) => {
    if (!confirm(`Alle ungenutzten ${type}-Dateien löschen?`)) {
      return;
    }

    try {
      setCleaning(true);
      const response = await fetch(`/api/files/cleanup?action=type&type=${type}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      alert(`${data.deletedCount} Dateien gelöscht`);

      await fetchStats();
      await fetchFiles();
    } catch (error) {
      console.error(`Error cleaning up ${type} files:`, error);
      alert('Fehler beim Löschen der Dateien');
    } finally {
      setCleaning(false);
    }
  };

  const handleDeleteFile = async (id: string) => {
    if (!confirm('Diese Datei löschen?')) {
      return;
    }

    try {
      const response = await fetch(`/api/files/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchStats();
        await fetchFiles();
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      alert('Fehler beim Löschen der Datei');
    }
  };

  const handleCleanupAll = async () => {
    if (!confirm('Alle ungenutzten Dateien löschen?')) {
      return;
    }

    try {
      setCleaning(true);
      const response = await fetch('/api/files/cleanup', {
        method: 'DELETE',
      });

      const data = await response.json();
      alert(`${data.deletedCount} Dateien gelöscht`);

      await fetchStats();
      await fetchFiles();
    } catch (error) {
      console.error('Error cleaning up files:', error);
      alert('Fehler beim Löschen der Dateien');
    } finally {
      setCleaning(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'audio':
        return <Music className="w-5 h-5 text-purple-400" />;
      case 'json':
        return <FileJson className="w-5 h-5 text-blue-400" />;
      case 'image':
        return <ImageIcon className="w-5 h-5 text-green-400" />;
      default:
        return <FileIcon className="w-5 h-5 text-gray-400" />;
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
            <h1 className="text-3xl font-bold text-white mb-2">Dateien verwalten</h1>
            <p className="text-gray-400">
              Automatische Bereinigung nach 3 Tagen für ungenutzte Dateien
            </p>
          </div>

          <button
            onClick={() => {
              fetchStats();
              fetchFiles();
            }}
            className="bg-gray-700 hover:bg-gray-600 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Aktualisieren
          </button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-dark-lighter rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Ungenutzte Dateien</p>
                  <p className="text-3xl font-bold text-white">{stats.unused}</p>
                </div>
                <FileIcon className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>

            <div className="bg-dark-lighter rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Alte Dateien (&gt;3 Tage)</p>
                  <p className="text-3xl font-bold text-yellow-400">{stats.old}</p>
                </div>
                <AlertTriangle className="w-12 h-12 text-yellow-400 opacity-20" />
              </div>
              <button
                onClick={handleCleanupOld}
                disabled={cleaning || stats.old === 0}
                className="mt-4 w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cleaning ? 'Wird gelöscht...' : 'Alte löschen'}
              </button>
            </div>

            <div className="bg-dark-lighter rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Gesamt Dateien</p>
                  <p className="text-3xl font-bold text-white">{stats.total}</p>
                </div>
                <Trash2 className="w-12 h-12 text-red-400 opacity-20" />
              </div>
              <button
                onClick={handleCleanupAll}
                disabled={cleaning || stats.unused === 0}
                className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cleaning ? 'Wird gelöscht...' : 'Alle ungenutzt löschen'}
              </button>
            </div>
          </div>
        )}

        {/* Files by Type */}
        <div className="space-y-6">
          {Object.entries(files).map(([type, typeFiles]) => {
            const typeStats = stats?.byType[type as keyof typeof stats.byType];

            return (
              <div key={type} className="bg-dark-lighter rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getIcon(type)}
                    <div>
                      <h3 className="text-xl font-semibold text-white capitalize">
                        {type} Dateien
                      </h3>
                      {typeStats && (
                        <p className="text-gray-400 text-sm">
                          {typeStats.total} gesamt, {typeStats.unused} ungenutzt
                        </p>
                      )}
                    </div>
                  </div>

                  {typeStats && typeStats.unused > 0 && (
                    <button
                      onClick={() => handleCleanupType(type)}
                      disabled={cleaning}
                      className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Alle löschen ({typeStats.unused})
                    </button>
                  )}
                </div>

                {typeFiles.length > 0 ? (
                  <div className="space-y-2">
                    {typeFiles.map((file) => (
                      <div
                        key={file._id}
                        className="flex items-center justify-between p-3 bg-gray-800 rounded-lg hover:bg-gray-750 transition"
                      >
                        <div className="flex-1">
                          <p className="text-white font-medium">{file.filename}</p>
                          <p className="text-gray-400 text-sm">
                            {(file.size / 1024).toFixed(2)} KB · {' '}
                            {new Date(file.createdAt).toLocaleDateString('de-DE')}
                          </p>
                        </div>

                        <button
                          onClick={() => handleDeleteFile(file._id)}
                          className="text-red-400 hover:text-red-300 transition p-2"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Keine ungenutzten {type}-Dateien</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AdminDashboardLayout>
      )}
    </ProtectedRoute>
  );
}
