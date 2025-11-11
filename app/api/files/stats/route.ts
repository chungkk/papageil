import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import File from '@/models/File';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Calculate stats
    const totalFiles = await File.countDocuments();
    const unusedFiles = await File.countDocuments({ isUsed: false });

    // Files older than 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const oldFiles = await File.countDocuments({
      isUsed: false,
      createdAt: { $lt: threeDaysAgo },
    });

    // Count by type
    const audioFiles = await File.countDocuments({ fileType: 'audio' });
    const jsonFiles = await File.countDocuments({ fileType: 'json' });
    const imageFiles = await File.countDocuments({ fileType: 'image' });
    const otherFiles = await File.countDocuments({ fileType: 'other' });

    // Unused by type
    const unusedAudio = await File.countDocuments({
      fileType: 'audio',
      isUsed: false,
    });
    const unusedJson = await File.countDocuments({
      fileType: 'json',
      isUsed: false,
    });
    const unusedImage = await File.countDocuments({
      fileType: 'image',
      isUsed: false,
    });
    const unusedOther = await File.countDocuments({
      fileType: 'other',
      isUsed: false,
    });

    // Get list of old files
    const oldFilesList = await File.find({
      isUsed: false,
      createdAt: { $lt: threeDaysAgo },
    }).select('filename filepath fileType createdAt');

    return NextResponse.json({
      total: totalFiles,
      unused: unusedFiles,
      old: oldFiles,
      byType: {
        audio: { total: audioFiles, unused: unusedAudio },
        json: { total: jsonFiles, unused: unusedJson },
        image: { total: imageFiles, unused: unusedImage },
        other: { total: otherFiles, unused: unusedOther },
      },
      oldFiles: oldFilesList,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to get stats' },
      { status: 500 }
    );
  }
}
