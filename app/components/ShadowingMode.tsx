'use client';

import { useState, useEffect } from 'react';
import YouTube from 'react-youtube';
import { Play, Pause, RotateCcw, Volume2 } from 'lucide-react';

interface TranscriptItem {
  id: string;
  text: string;
  translation?: string;
  timestamp: number;
}

interface ShadowingModeProps {
  lesson: {
    _id: string;
    title: string;
    youtubeId: string;
    transcript: TranscriptItem[];
  };
}

export default function ShadowingMode({ lesson }: ShadowingModeProps) {
  const [player, setPlayer] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);

  const currentItem = lesson.transcript[currentIndex];

  const onReady = (event: any) => {
    setPlayer(event.target);
  };

  const onStateChange = (event: any) => {
    setIsPlaying(event.data === 1);
  };

  const playCurrentSegment = () => {
    if (player && currentItem) {
      player.seekTo(currentItem.timestamp);
      player.playVideo();
      setIsPlaying(true);

      // Auto-pause after segment (approximately 5 seconds)
      setTimeout(() => {
        player.pauseVideo();
        setIsPlaying(false);

        // Auto-advance to next if enabled
        if (autoPlay && currentIndex < lesson.transcript.length - 1) {
          setTimeout(() => {
            setCurrentIndex(currentIndex + 1);
          }, 1000);
        }
      }, 5000);
    }
  };

  const togglePlayPause = () => {
    if (!player) return;

    if (isPlaying) {
      player.pauseVideo();
    } else {
      playCurrentSegment();
    }
  };

  const replaySegment = () => {
    playCurrentSegment();
  };

  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (player) {
      player.setPlaybackRate(speed);
    }
  };

  const goToSegment = (index: number) => {
    setCurrentIndex(index);
    if (player) {
      player.seekTo(lesson.transcript[index].timestamp);
    }
  };

  useEffect(() => {
    if (player && autoPlay && currentItem) {
      playCurrentSegment();
    }
  }, [currentIndex]);

  if (!currentItem) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-lg">Keine Transkription verfügbar für diese Lektion.</p>
      </div>
    );
  }

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player */}
          <div className="bg-dark-lighter rounded-xl overflow-hidden">
            <YouTube
              videoId={lesson.youtubeId}
              opts={{
                width: '100%',
                height: '400',
                playerVars: {
                  autoplay: 0,
                  controls: 1,
                },
              }}
              onReady={onReady}
              onStateChange={onStateChange}
            />
          </div>

          {/* Current Transcript */}
          <div className="bg-dark-lighter rounded-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Volume2 className="w-6 h-6 text-primary" />
                <span className="text-gray-400">
                  Satz {currentIndex + 1} von {lesson.transcript.length}
                </span>
              </div>

              <button
                onClick={() => setShowTranslation(!showTranslation)}
                className="text-sm text-primary hover:underline"
              >
                {showTranslation ? 'Übersetzung ausblenden' : 'Übersetzung anzeigen'}
              </button>
            </div>

            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl p-6 mb-6 border-2 border-primary/30">
              <p className="text-2xl text-white font-medium leading-relaxed text-center">
                {currentItem.text}
              </p>

              {showTranslation && currentItem.translation && (
                <p className="text-lg text-gray-400 mt-4 text-center border-t border-gray-700 pt-4">
                  {currentItem.translation}
                </p>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={togglePlayPause}
                className="flex-1 min-w-[140px] bg-primary hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-5 h-5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Abspielen
                  </>
                )}
              </button>

              <button
                onClick={replaySegment}
                className="flex-1 min-w-[140px] bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Wiederholen
              </button>
            </div>

            {/* Settings */}
            <div className="mt-6 pt-6 border-t border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-300 font-medium">Geschwindigkeit:</span>
                <div className="flex gap-2">
                  {speedOptions.map((speed) => (
                    <button
                      key={speed}
                      onClick={() => changeSpeed(speed)}
                      className={`px-3 py-1 rounded-lg font-semibold transition ${
                        playbackSpeed === speed
                          ? 'bg-primary text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-300 font-medium">Auto-Wiedergabe:</span>
                <button
                  onClick={() => setAutoPlay(!autoPlay)}
                  className={`w-12 h-6 rounded-full transition ${
                    autoPlay ? 'bg-primary' : 'bg-gray-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      autoPlay ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Transcript Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-dark-lighter rounded-xl p-6 sticky top-24">
            <h3 className="text-xl font-semibold text-white mb-4">Transkript</h3>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {lesson.transcript.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => goToSegment(index)}
                  className={`w-full text-left p-3 rounded-lg transition ${
                    index === currentIndex
                      ? 'bg-primary text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-xs opacity-70">#{index + 1}</span>
                    <p className="flex-1 text-sm">{item.text}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-6 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/30 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-3">📝 Shadowing-Tipps:</h3>
        <ul className="space-y-2 text-gray-300">
          <li>• Hören Sie sich den Satz zuerst vollständig an</li>
          <li>• Sprechen Sie den Satz laut nach und versuchen Sie, Aussprache und Intonation zu imitieren</li>
          <li>• Wiederholen Sie jeden Satz mehrmals, bis Sie sich sicher fühlen</li>
          <li>• Reduzieren Sie die Geschwindigkeit für schwierige Sätze</li>
          <li>• Konzentrieren Sie sich auf natürlichen Rhythmus und Betonung</li>
        </ul>
      </div>
    </div>
  );
}
