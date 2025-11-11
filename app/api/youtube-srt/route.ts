import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const videoId = url.searchParams.get('v');
  if (!videoId) return NextResponse.json({ error: 'Missing videoId' }, { status: 400 });

  try {
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const response = await fetch(watchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch YouTube page' }, { status: 500 });
    }
    const html = await response.text();
    const cookies = response.headers.get('set-cookie') || '';

    // Try different patterns for ytInitialPlayerResponse
    let match = html.match(/ytInitialPlayerResponse\s*=\s*(\{.+?\});<\/script>/);
    if (!match) {
      match = html.match(/var\s+ytInitialPlayerResponse\s*=\s*(\{.+?\});/);
    }
    if (!match) {
      return NextResponse.json({ error: 'No ytInitialPlayerResponse found in HTML' }, { status: 404 });
    }

    let json;
    try {
      json = JSON.parse(match[1]);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json({ error: 'Failed to parse YouTube response JSON' }, { status: 500 });
    }

    const tracks = json?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
    const track = tracks.find((t: any) => t.languageCode === 'de') || tracks.find((t: any) => t.languageCode === 'en') || tracks[0];
    if (!track) {
      return NextResponse.json({ error: 'No caption tracks available for this video' }, { status: 404 });
    }

    const captionUrl = new URL(track.baseUrl);
    captionUrl.searchParams.set('fmt', 'json3');
    const captionResponse = await fetch(captionUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Cookie': cookies
      }
    });
    if (!captionResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch caption data' }, { status: 500 });
    }

    let data;
    const clonedResponse = captionResponse.clone();
    try {
      const text = await captionResponse.text();
      data = JSON.parse(text);
    } catch (parseError) {
      console.error('Caption JSON parse error:', parseError);
      try {
        const responseText = await clonedResponse.text();
        console.error('Response text:', responseText.substring(0, 500)); // Log first 500 chars
        return NextResponse.json({ error: 'Failed to parse caption JSON', details: parseError.message, responsePreview: responseText.substring(0, 200) }, { status: 500 });
      } catch (cloneError) {
        console.error('Could not read response text:', cloneError);
        return NextResponse.json({ error: 'Failed to parse caption JSON', details: parseError.message }, { status: 500 });
      }
    }

    const events = (data.events || []).filter((e: any) => e.segs);
    if (events.length === 0) {
      return NextResponse.json({ error: 'No caption events found' }, { status: 404 });
    }

    const srt = events
      .map((e: any, i: number) => {
        const text = e.segs.map((s: any) => s.utf8).join('');
        const start = e.tStartMs || 0;
        const dur = e.dDurationMs || 0;
        const toTime = (ms: number) => {
          const pad = (n: number, z = 2) => ('00' + n).slice(-z);
          const h = Math.floor(ms / 3600000);
          const m = Math.floor((ms % 3600000) / 60000);
          const s = Math.floor((ms % 60000) / 1000);
          const ms3 = ms % 1000;
          return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms3, 3)}`;
        };
        return `${i + 1}\n${toTime(start)} --> ${toTime(start + dur)}\n${text}\n`;
      })
      .join('\n');

    return new NextResponse(srt, { headers: { 'Content-Type': 'text/plain' } });
  } catch (error) {
    console.error('Error fetching SRT:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch SRT' }, { status: 500 });
  }
}