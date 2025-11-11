'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2, User, Mail, Calendar, Shield, BookOpen, Award } from 'lucide-react';

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalLessons: 0,
    completedLessons: 0,
    totalTime: 0,
    favoriteMode: 'Shadowing',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const memberSince = new Date(session.user.id ? '2024-01-01' : Date.now()).toLocaleDateString('de-DE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-dark py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Profile Header */}
        <div className="bg-dark-lighter rounded-xl p-8 mb-6">
          <div className="flex items-start gap-6 flex-col sm:flex-row">
            {/* Avatar */}
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-4xl font-bold text-white">
              {session.user.name?.charAt(0).toUpperCase()}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">
                {session.user.name}
              </h1>

              <div className="flex flex-wrap gap-4 text-gray-400">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{session.user.email}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Mitglied seit {memberSince}</span>
                </div>

                {session.user.role === 'admin' && (
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-yellow-400" />
                    <span className="text-yellow-400 font-semibold">Administrator</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-dark-lighter rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-white">{stats.totalLessons}</p>
                <p className="text-gray-400 text-sm">Lektionen</p>
              </div>
            </div>
          </div>

          <div className="bg-dark-lighter rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-white">{stats.completedLessons}</p>
                <p className="text-gray-400 text-sm">Abgeschlossen</p>
              </div>
            </div>
          </div>

          <div className="bg-dark-lighter rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-white">{stats.totalTime}h</p>
                <p className="text-gray-400 text-sm">Lernzeit</p>
              </div>
            </div>
          </div>

          <div className="bg-dark-lighter rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <User className="w-8 h-8 text-purple-400" />
              <div>
                <p className="text-lg font-bold text-white">{stats.favoriteMode}</p>
                <p className="text-gray-400 text-sm">Bevorzugter Modus</p>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Progress */}
        <div className="bg-dark-lighter rounded-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Lernfortschritt</h2>

          <div className="space-y-4">
            {/* Progress by Level */}
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => (
              <div key={level}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300 font-medium">Niveau {level}</span>
                  <span className="text-gray-400 text-sm">0/0 Lektionen</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-dark-lighter rounded-xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Letzte Aktivitäten</h2>

          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">Noch keine Aktivitäten vorhanden</p>
            <p className="text-gray-500 text-sm mt-2">
              Starten Sie eine Lektion, um Ihre Fortschritte hier zu sehen
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
