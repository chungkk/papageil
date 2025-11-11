'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import DictationMode from '@/app/components/DictationMode';
import ShadowingMode from '@/app/components/ShadowingMode';
import Link from 'next/link';

interface Lesson {
  _id: string;
  title: string;
  description: string;
  youtubeId: string;
  level: string;
  category: string;
  transcript: Array<{
    id: string;
    text: string;
    translation?: string;
    timestamp: number;
  }>;
}

export default function LessonPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const mode = searchParams.get('mode') as 'dictation' | 'shadowing';
  const lessonId = params.id;

  useEffect(() => {
    if (lessonId) {
      fetchLesson();
    }
  }, [lessonId]);

  const fetchLesson = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/lessons/${lessonId}`);

      if (!response.ok) {
        throw new Error('Lektion nicht gefunden');
      }

      const data = await response.json();
      setLesson(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error || 'Lektion nicht gefunden'}</p>
          <Link href="/" className="text-primary hover:underline">
            Zurück zur Startseite
          </Link>
        </div>
      </div>
    );
  }

  if (!mode) {
    router.push('/');
    return null;
  }

  // Redirect to new separate pages
  if (mode === 'dictation') {
    router.push(`/dictation/${lessonId}`);
    return null;
  }

  if (mode === 'shadowing') {
    router.push(`/shadowing/${lessonId}`);
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Zurück zu den Lektionen
        </Link>

        <div className="bg-dark-lighter rounded-xl p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{lesson.title}</h1>
              <p className="text-gray-400">{lesson.description}</p>
            </div>

            <div className="flex items-center gap-3">
              <span className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-full">
                {lesson.level}
              </span>
              <span
                className={`text-white text-sm font-semibold px-4 py-2 rounded-full ${
                  mode === 'dictation' ? 'bg-accent' : 'bg-purple-600'
                }`}
              >
                {mode === 'dictation' ? 'Diktat-Modus' : 'Shadowing-Modus'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Content */}
      {mode === 'dictation' ? (
        <DictationMode lesson={lesson} />
      ) : (
        <ShadowingMode lesson={lesson} />
      )}
    </div>
  );
}
