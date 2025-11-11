'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { BookOpen, User, LogOut, Settings, Shield, ChevronDown } from 'lucide-react';

export default function Header() {
  const { data: session, status } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-dark-lighter border-b border-gray-700 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary hover:opacity-80 transition">
            <BookOpen className="w-8 h-8" />
            <span>DeutschLernen</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-gray-300 hover:text-white transition font-medium"
            >
              Themen
            </Link>
            <Link
              href="/review"
              className="text-gray-300 hover:text-white transition font-medium"
            >
              Überprüfung
            </Link>
            <Link
              href="/vocabulary"
              className="text-gray-300 hover:text-white transition font-medium"
            >
              Wortschatz
            </Link>
            {session?.user?.role === 'admin' && (
              <Link
                href="/admin"
                className="text-yellow-400 hover:text-yellow-300 transition font-medium"
              >
                Admin
              </Link>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            {status === 'loading' ? (
              <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse" />
            ) : session ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 hover:bg-gray-700 px-3 py-2 rounded-lg transition"
                >
                  <span className="text-sm text-gray-300 hidden sm:block">
                    {session.user.name}
                  </span>
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center font-semibold">
                    {session.user.name?.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-300 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-dark-lighter border border-gray-700 rounded-lg shadow-xl py-2 z-50">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-700">
                      <p className="text-sm font-medium text-white">{session.user.name}</p>
                      <p className="text-xs text-gray-400 truncate">{session.user.email}</p>
                      {session.user.role === 'admin' && (
                        <span className="inline-block mt-2 px-2 py-1 bg-yellow-600 text-white text-xs font-semibold rounded">
                          Administrator
                        </span>
                      )}
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-gray-300 hover:bg-gray-700 transition"
                      >
                        <User className="w-4 h-4" />
                        <span>Mein Profil</span>
                      </Link>

                      <Link
                        href="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-gray-300 hover:bg-gray-700 transition"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Einstellungen</span>
                      </Link>

                      {session.user.role === 'admin' && (
                        <>
                          <div className="border-t border-gray-700 my-1"></div>
                          <Link
                            href="/admin"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2 text-yellow-400 hover:bg-gray-700 transition"
                          >
                            <Shield className="w-4 h-4" />
                            <span>Admin Dashboard</span>
                          </Link>
                        </>
                      )}

                      <div className="border-t border-gray-700 my-1"></div>

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          signOut();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-gray-700 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Abmelden</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-gray-300 hover:text-white transition font-medium"
                >
                  Anmelden
                </Link>
                <Link
                  href="/register"
                  className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition font-medium"
                >
                  Registrieren
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
