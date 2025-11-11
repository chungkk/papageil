import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Lesson from '@/models/Lesson';

// GET all lessons
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const level = searchParams.get('level');

    let query: any = {};
    if (category) query.category = category;
    if (level) query.level = level;

    const lessons = await Lesson.find(query)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');

    return NextResponse.json(lessons);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch lessons' },
      { status: 500 }
    );
  }
}

// POST create new lesson (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      title,
      displayTitle,
      description,
      youtubeId,
      audioUrl,
      thumbnailUrl,
      duration,
      level,
      category,
      transcript,
    } = body;

    if (!title || !displayTitle || !description || !level || !category) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
        { status: 400 }
      );
    }

    if (!youtubeId && !audioUrl) {
      return NextResponse.json(
        { error: 'Either youtubeId or audioUrl must be provided' },
        { status: 400 }
      );
    }

    await dbConnect();

    const lesson = await Lesson.create({
      title,
      displayTitle,
      description,
      youtubeId: youtubeId || '',
      audioUrl: audioUrl || '',
      thumbnailUrl: thumbnailUrl || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : ''),
      duration: duration || '00:00',
      level,
      category,
      transcript: transcript || [],
      createdBy: session.user.id,
    });

    return NextResponse.json(lesson, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create lesson' },
      { status: 500 }
    );
  }
}
