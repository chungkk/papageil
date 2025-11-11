'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import LessonCard from './components/LessonCard';
import { Loader2, Shield } from 'lucide-react';
import styles from './index.module.css';





interface Lesson {
  _id: string;
  title: string;
  displayTitle?: string;
  description: string;
  youtubeId?: string;
  audioUrl?: string;
  thumbnailUrl: string;
  duration: string;
  level: string;
  category: string;
  viewCount: number;
}

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const fetchLessons = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/lessons');
      const data = await response.json();
      setLessons(data);
    } catch (error) {
      console.error('Error fetching lessons:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  const beginnersLessons = useMemo(() => lessons.filter(lesson => ['A1', 'A2'].includes(lesson.level)), [lessons]);
  const experiencedLessons = useMemo(() => lessons.filter(lesson => ['B1', 'B2', 'C1', 'C2'].includes(lesson.level)), [lessons]);





  return (
    <div className={styles.page}>


      <section className={styles.hero}>
        <div className={styles.heroTabs}>
          <div
            className={`${styles.heroTab} ${selectedCategory === 'beginners' ? styles.heroTabAccent : ''} ${styles.heroTabClickable}`}
            onClick={() => setSelectedCategory(selectedCategory === 'beginners' ? 'all' : 'beginners')}
          >
            <p className={styles.heroTabTitle}>For Beginners</p>
            <p className={styles.heroTabText}>
              Focus on basic pronunciation and listening to simple words and sentences
            </p>
          </div>
          <div
            className={`${styles.heroTab} ${selectedCategory === 'experienced' ? styles.heroTabAccent : ''} ${styles.heroTabClickable}`}
            onClick={() => setSelectedCategory(selectedCategory === 'experienced' ? 'all' : 'experienced')}
          >
            <p className={styles.heroTabTitle}>For Experienced Learners</p>
            <p className={styles.heroTabText}>
              Enhance skills with natural speaking speed and more complex topics
            </p>
          </div>
        </div>
      </section>

      <section className={styles.lessonsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2 className={styles.sectionTitle}>
              Lessons {lessons.length > 0 && <span className={styles.sectionSubtitle}>({lessons.length} lessons)</span>}
            </h2>
          </div>
          <button className={styles.viewAllButton}>View all</button>
        </div>
        {loading ? (
          <div className={styles.loading}>
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : lessons.length === 0 ? (
            <div className={styles.noLessons}>
              <p className={styles.noLessonsText}>No lessons found. Admin can add new lessons.</p>
            </div>
        ) : (
          <>
            {(selectedCategory === 'all' || selectedCategory === 'beginners') && beginnersLessons.length > 0 && (
              <div className={styles.categorySection}>
                <h3 className={styles.categoryTitle}>For Beginners</h3>
                <div className={styles.lessonsGrid}>
                  {beginnersLessons.slice(0, 15).map((lesson) => (
                    <LessonCard key={lesson._id} lesson={lesson} />
                  ))}
                </div>
              </div>
            )}
            {(selectedCategory === 'all' || selectedCategory === 'experienced') && experiencedLessons.length > 0 && (
              <div className={styles.categorySection}>
                <h3 className={styles.categoryTitle}>For Experienced Learners</h3>
                <div className={styles.lessonsGrid}>
                  {experiencedLessons.slice(0, 15).map((lesson) => (
                    <LessonCard key={lesson._id} lesson={lesson} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>


    </div>
  );
}
