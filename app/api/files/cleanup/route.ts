import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import File from '@/models/File';
import fs from 'fs/promises';
import path from 'path';

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action'); // 'old' or 'unused' or 'type'
    const fileType = searchParams.get('type');

    let query: any = { isUsed: false };
    let deletedCount = 0;
    let deletedFiles: string[] = [];

    if (action === 'old') {
      // Delete files older than 3 days
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      query.createdAt = { $lt: threeDaysAgo };
    } else if (action === 'type' && fileType) {
      // Delete unused files of specific type
      query.fileType = fileType;
    }
    // else delete all unused files

    const files = await File.find(query);

    // Delete files from filesystem and database
    for (const file of files) {
      try {
        // Try to delete from filesystem
        const fullPath = path.join(process.cwd(), 'public', file.filepath);
        await fs.unlink(fullPath);
        deletedFiles.push(file.filename);
      } catch (error) {
        // File might not exist in filesystem, continue
        console.error(`Failed to delete file ${file.filename}:`, error);
      }

      // Delete from database
      await File.findByIdAndDelete(file._id);
      deletedCount++;
    }

    return NextResponse.json({
      message: `Deleted ${deletedCount} files`,
      deletedCount,
      deletedFiles,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to cleanup files' },
      { status: 500 }
    );
  }
}
