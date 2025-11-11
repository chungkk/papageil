import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import File from '@/models/File';

// GET all files
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const fileType = searchParams.get('type');
    const unused = searchParams.get('unused');

    let query: any = {};
    if (fileType) query.fileType = fileType;
    if (unused === 'true') query.isUsed = false;

    const files = await File.find(query).sort({ createdAt: -1 });

    return NextResponse.json(files);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch files' },
      { status: 500 }
    );
  }
}

// POST create new file record
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { filename, filepath, fileType, size } = body;

    if (!filename || !filepath || !fileType || !size) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await dbConnect();

    const file = await File.create({
      filename,
      filepath,
      fileType,
      size,
      isUsed: false,
    });

    return NextResponse.json(file, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create file' },
      { status: 500 }
    );
  }
}
