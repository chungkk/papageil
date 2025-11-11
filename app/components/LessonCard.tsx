'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Play, Eye } from 'lucide-react';
import ModeSelectionModal from './ModeSelectionModal';

interface LessonCardProps {
  lesson: {
    _id: string;
    title: string;
    displayTitle?: string;
    youtubeId?: string;
    audioUrl?: string;
    thumbnailUrl: string;
    duration: string;
    level: string;
    viewCount: number;
  };
}

export default function LessonCard({ lesson }: LessonCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const thumbnailUrl = imageError
    ? (lesson.youtubeId ? `https://img.youtube.com/vi/${lesson.youtubeId}/maxresdefault.jpg` : lesson.thumbnailUrl)
    : lesson.thumbnailUrl;

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className="group bg-dark-lighter rounded-xl overflow-hidden hover:ring-2 hover:ring-primary transition-all cursor-pointer"
      >
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gray-800">
          <Image
            src={thumbnailUrl}
            alt={lesson.title}
            fill
            className="object-cover"
            onError={() => setImageError(true)}
          />

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Play className="w-8 h-8 text-white ml-1" />
            </div>
          </div>

          {/* Duration badge */}
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
            {lesson.duration}
          </div>



          {/* View count */}
          <div className="absolute top-2 left-2 bg-black/80 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {lesson.viewCount.toLocaleString()}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="text-white font-semibold line-clamp-2 group-hover:text-primary transition">
            {lesson.displayTitle || lesson.title}
          </h3>
        </div>
      </div>

      <ModeSelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        lessonId={lesson._id}
      />
    </>
  );
}
