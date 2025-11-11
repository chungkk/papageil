'use client';

import Link from 'next/link';
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Icon */}
        <div className="mb-8">
          <div className="w-32 h-32 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-16 h-16 text-red-500" />
          </div>

          <h1 className="text-4xl font-bold text-white mb-3">
            Zugriff verweigert
          </h1>

          <p className="text-xl text-gray-400 mb-2">403 - Forbidden</p>
        </div>

        {/* Message */}
        <div className="bg-dark-lighter rounded-xl p-6 mb-8">
          <p className="text-gray-300 mb-4">
            Sie haben keine Berechtigung, auf diese Seite zuzugreifen.
          </p>
          <p className="text-gray-400 text-sm">
            Diese Seite ist nur für Administratoren zugänglich. Wenn Sie glauben, dass dies ein Fehler ist, wenden Sie sich bitte an Ihren Administrator.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            <Home className="w-5 h-5" />
            Zur Startseite
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Zurück
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-8 pt-8 border-t border-gray-700">
          <p className="text-gray-500 text-sm">
            Benötigen Sie Admin-Zugriff?{' '}
            <Link href="/contact" className="text-primary hover:underline">
              Kontaktieren Sie uns
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
