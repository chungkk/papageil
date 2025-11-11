import { NextRequest, NextResponse } from 'next/server';

interface TranscriptItem {
  id: string;
  text: string;
  translation: string;
  timestamp: number;
}

export async function POST(request: NextRequest) {
  try {
    const { srtText } = await request.json();

    if (!srtText) {
      return NextResponse.json({ error: 'SRT text required' }, { status: 400 });
    }

    // Parse SRT format
    const lines = srtText.trim().split('\n').filter((line: string) => line.trim());
    const transcript: TranscriptItem[] = [];
    let currentItem: Partial<TranscriptItem> = {};

    for (const line of lines) {
      const trimmedLine = line.trim();

      // Check if line is a number (sequence number)
      if (/^\d+$/.test(trimmedLine)) {
        // Save previous item if exists
        if (currentItem.id && currentItem.text) {
          transcript.push(currentItem as TranscriptItem);
        }
        // Start new item
        currentItem = { id: `t${trimmedLine}` };
        continue;
      }

      // Check if line is timestamp
      if (trimmedLine.includes('-->')) {
        const timestamps = trimmedLine.split('-->');
        if (timestamps.length === 2) {
          const startTime = timestamps[0].trim();
          // Convert timestamp to seconds
          const timeParts = startTime.split(':');
          if (timeParts.length === 3) {
            const hours = parseInt(timeParts[0]);
            const minutes = parseInt(timeParts[1]);
            const seconds = parseFloat(timeParts[2].replace(',', '.'));
            currentItem.timestamp = hours * 3600 + minutes * 60 + seconds;
          }
        }
        continue;
      }

      // Line is text content
      if (trimmedLine && !currentItem.text) {
        // Check if it contains translation separator |
        const parts = trimmedLine.split('|');
        if (parts.length === 2) {
          currentItem.text = parts[0].trim();
          currentItem.translation = parts[1].trim();
        } else {
          currentItem.text = trimmedLine;
          currentItem.translation = ''; // Empty translation
        }
      }
    }

    // Add last item
    if (currentItem.id && currentItem.text) {
      transcript.push(currentItem as TranscriptItem);
    }

    if (transcript.length === 0) {
      return NextResponse.json({ error: 'Invalid SRT format' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      transcript
    });

  } catch (error) {
    console.error('SRT conversion error:', error);
    return NextResponse.json({ error: 'SRT conversion failed' }, { status: 500 });
  }
}