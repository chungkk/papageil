import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import File from '@/models/File';
import fs from 'fs/promises';
import path from 'path';

// DELETE single file
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const file = await File.findById(params.id);

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Delete from filesystem
    try {
      const fullPath = path.join(process.cwd(), 'public', file.filepath);
      await fs.unlink(fullPath);
    } catch (error) {
      console.error(`Failed to delete file from filesystem:`, error);
    }

    // Delete from database
    await File.findByIdAndDelete(params.id);

    return NextResponse.json({
      message: 'File deleted successfully',
      filename: file.filename,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to delete file' },
      { status: 500 }
    );
  }
}
