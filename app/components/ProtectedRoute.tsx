'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    // Redirect to login if not authenticated
    if (!session) {
      router.push('/login');
      return;
    }

    // Redirect to home if admin access required but user is not admin
    if (requireAdmin && session.user.role !== 'admin') {
      router.push('/unauthorized');
    }
  }, [session, status, requireAdmin, router]);

  // Show loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  // Show unauthorized if not logged in
  if (!session) {
    return null;
  }

  // Show unauthorized if admin required but user is not admin
  if (requireAdmin && session.user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark">
        <div className="text-center max-w-md">
          <ShieldAlert className="w-20 h-20 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Zugriff verweigert</h1>
          <p className="text-gray-400 mb-6">
            Sie haben keine Berechtigung, auf diese Seite zuzugreifen.
          </p>
          <button
            onClick={() => router.push('/')}
            className="bg-primary hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Zurück zur Startseite
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
