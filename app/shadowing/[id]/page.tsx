'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ShadowingMode from '@/app/components/ShadowingMode';
import Link from 'next/link';
import styles from '../styles.module.css';

interface Lesson {
  _id: string;
  title: string;
  displayTitle?: string;
  description: string;
  youtubeId?: string;
  audioUrl?: string;
  level: string;
  category: string;
  transcript: Array<{
    id: string;
    text: string;
    translation?: string;
    timestamp: number;
  }>;
}

export default function ShadowingPage() {
  const params = useParams();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const lessonId = params.id as string;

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
      <div className={styles.loading}>
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className={styles.error}>
        <div className={styles.errorContent}>
          <p className={styles.errorText}>{error || 'Lektion nicht gefunden'}</p>
          <Link href="/" className={styles.backLink}>
            Zurück zur Startseite
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <Link
          href="/"
          className={styles.backLink}
        >
          <ArrowLeft className="w-5 h-5" />
          Zurück zu den Lektionen
        </Link>

        <div className={styles.lessonInfo}>
          <div className={styles.lessonDetails}>
            <h1 className={styles.lessonTitle}>{lesson.displayTitle || lesson.title}</h1>
            <p className={styles.lessonDescription}>{lesson.description}</p>
          </div>

          <div className={styles.lessonMeta}>
            <span className={styles.levelBadge}>
              {lesson.level}
            </span>
            <span className={styles.modeBadge}>
              Shadowing-Modus
            </span>
          </div>
        </div>
      </div>

      {/* Shadowing Mode Content */}
      <div className={styles.content}>
        <ShadowingMode lesson={{
          _id: lesson._id,
          title: lesson.displayTitle || lesson.title,
          youtubeId: lesson.youtubeId || '',
          transcript: lesson.transcript
        }} />
      </div>
    </div>
  );
}