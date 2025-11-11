'use client';

import { useState, useEffect } from 'react';
import YouTube from 'react-youtube';
import { Play, RotateCcw, Eye, EyeOff, ChevronRight } from 'lucide-react';

interface TranscriptItem {
  id: string;
  text: string;
  translation?: string;
  timestamp: number;
}

interface DictationModeProps {
  lesson: {
    _id: string;
    title: string;
    youtubeId: string;
    transcript: TranscriptItem[];
  };
}

export default function DictationMode({ lesson }: DictationModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [player, setPlayer] = useState<any>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const currentItem = lesson.transcript[currentIndex];

  const onReady = (event: any) => {
    setPlayer(event.target);
  };

  const playCurrentSegment = () => {
    if (player && currentItem) {
      player.seekTo(currentItem.timestamp);
      player.playVideo();

      // Stop after the current segment (approximately 5 seconds)
      setTimeout(() => {
        player.pauseVideo();
      }, 5000);
    }
  };

  const checkAnswer = () => {
    const normalizedInput = userInput.trim().toLowerCase();
    const normalizedAnswer = currentItem.text.trim().toLowerCase();

    if (normalizedInput === normalizedAnswer) {
      setScore(score + 1);
    }

    setAttempts(attempts + 1);
    setShowAnswer(true);
  };

  const nextQuestion = () => {
    if (currentIndex < lesson.transcript.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserInput('');
      setShowAnswer(false);
    }
  };

  const calculateSimilarity = (str1: string, str2: string): number => {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 100;

    const editDistance = getEditDistance(longer, shorter);
    return ((longer.length - editDistance) / longer.length) * 100;
  };

  const getEditDistance = (str1: string, str2: string): number => {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  };

  const similarity = showAnswer
    ? calculateSimilarity(userInput.trim().toLowerCase(), currentItem.text.trim().toLowerCase())
    : 0;

  if (!currentItem) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-lg">Keine Transkription verfügbar für diese Lektion.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Video Player */}
      <div className="bg-dark-lighter rounded-xl overflow-hidden mb-6">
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
        />
      </div>

      {/* Progress */}
      <div className="bg-dark-lighter rounded-xl p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-300">
            Frage {currentIndex + 1} von {lesson.transcript.length}
          </span>
          <span className="text-gray-300">
            Punktzahl: {score} / {attempts}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / lesson.transcript.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Dictation Area */}
      <div className="bg-dark-lighter rounded-xl p-6 mb-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          Tippen Sie, was Sie hören:
        </h3>

        <button
          onClick={playCurrentSegment}
          className="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2 mb-4"
        >
          <Play className="w-5 h-5" />
          Audio abspielen
        </button>

        <textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          disabled={showAnswer}
          placeholder="Geben Sie hier ein, was Sie hören..."
          className="w-full h-32 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 p-4 focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-4"
        />

        {!showAnswer ? (
          <button
            onClick={checkAnswer}
            disabled={!userInput.trim()}
            className="w-full bg-accent hover:bg-red-600 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Überprüfen
          </button>
        ) : (
          <div>
            {/* Answer Display */}
            <div className="bg-gray-800 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 font-medium">Richtige Antwort:</span>
                <span className={`font-semibold ${similarity >= 80 ? 'text-green-400' : similarity >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {similarity.toFixed(0)}% Genauigkeit
                </span>
              </div>
              <p className="text-white text-lg">{currentItem.text}</p>
              {currentItem.translation && (
                <p className="text-gray-400 text-sm mt-2">{currentItem.translation}</p>
              )}
            </div>

            {/* Your Answer */}
            <div className="bg-gray-800 rounded-lg p-4 mb-4">
              <span className="text-gray-400 font-medium">Ihre Antwort:</span>
              <p className="text-white text-lg mt-2">{userInput || '(leer)'}</p>
            </div>

            <button
              onClick={nextQuestion}
              disabled={currentIndex >= lesson.transcript.length - 1}
              className="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Nächste Frage
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Transcript List */}
      <div className="bg-dark-lighter rounded-xl p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Transkript</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {lesson.transcript.map((item, index) => (
            <div
              key={item.id}
              className={`p-3 rounded-lg cursor-pointer transition ${
                index === currentIndex
                  ? 'bg-primary text-white'
                  : index < currentIndex
                  ? 'bg-green-900/30 text-gray-300'
                  : 'bg-gray-800 text-gray-400'
              }`}
              onClick={() => {
                setCurrentIndex(index);
                setUserInput('');
                setShowAnswer(false);
              }}
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-sm">#{index + 1}</span>
                <p className="flex-1">{showAnswer || index < currentIndex ? item.text : '•'.repeat(item.text.length / 2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
