export interface Subtitle {
  id: number;
  startTime: string; // HH:MM:SS,mmm
  endTime: string;   // HH:MM:SS,mmm
  text: string;
}

export function parseSRT(srtContent: string): Subtitle[] {
  const normalized = srtContent.replace(/\r\n/g, '\n').trim();
  const parts = normalized.split(/\n\s*\n/);
  
  return parts.map((part) => {
    const lines = part.split('\n').map(l => l.trim());
    if (lines.length < 3) return null;
    
    const id = parseInt(lines[0]);
    if (isNaN(id)) return null;

    const timeMatch = lines[1].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
    if (!timeMatch) return null;
    
    const startTime = timeMatch[1];
    const endTime = timeMatch[2];
    const text = lines.slice(2).join('\n');
    
    return { id, startTime, endTime, text };
  }).filter((s): s is Subtitle => s !== null);
}

export function srtTimeToMS(srtTime: string): number {
  const [hours, minutes, rest] = srtTime.split(':');
  const [seconds, milliseconds] = rest.split(',');
  return (
    parseInt(hours) * 3600000 + 
    parseInt(minutes) * 60000 + 
    parseInt(seconds) * 1000 + 
    parseInt(milliseconds)
  );
}

export interface XMLOptions {
  fps: number;
  fillGaps: boolean;
}

export function generateAlightXML(subtitles: Subtitle[], options: XMLOptions): string {
  const { fps, fillGaps } = options;
  const lastSub = subtitles[subtitles.length - 1];
  const totalDurationMS = lastSub ? srtTimeToMS(lastSub.endTime) + 1000 : 5000;

  let xml = `<?xml version='1.0' encoding='UTF-8' ?>
<!--
Created by Alight Motion (http://alightmotion.com)
Exported with Sublight - Automated Captions
Timing in Milliseconds (MS)
-->
<scene title="Sublight Project" width="1080" height="1920" exportWidth="1080" exportHeight="1920" precompose="dynamicResolution" bgcolor="#ff000000" totalTime="${totalDurationMS}" fps="${fps}" amver="1002351" ffver="106" am="com.alightcreative.motioo/5.0.270.1002578" amplatform="android" retime="freeze" retimeAdaptFPS="false">
`;

  subtitles.forEach((sub, index) => {
    const startMS = srtTimeToMS(sub.startTime);
    let endMS = srtTimeToMS(sub.endTime);

    // If filling gaps, expand until next subtitle's start
    if (fillGaps && index < subtitles.length - 1) {
      const nextStartMS = srtTimeToMS(subtitles[index + 1].startTime);
      // Only expand if the gap is reasonably small (e.g. less than 2 seconds) or requested
      // For simplicity, we expand to next start
      endMS = nextStartMS;
    }

    const id = 1000 + index;
    const cleanText = sub.text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    xml += `  <text id="${id}" label="Caption ${sub.id}" startTime="${startMS}" endTime="${endMS}" fillType="color" mediaFillMode="fill" size="24.000000" font="imported?name=HelveticaNowDisplay-Medium.ttf" wrapWidth="800" align="center">
    <transform>
      <location value="540.000000,1650.000000,0.000000" />
      <scale value="1.000000,1.000000" />
    </transform>
    <effect id="com.alightcreative.effects.textspacing" locallyApplied="true">
      <property name="letterspacing" type="float" value="-0.040000" />
      <property name="linespacing" type="float" value="1.000000" />
    </effect>
    <effect id="com.alightcreative.effects.fade" locallyApplied="true">
      <property name="inTime" type="float" value="0.200000" />
      <property name="outTime" type="float" value="0.200000" />
    </effect>
    <content>${cleanText}</content>
  </text>\n`;
  });

  xml += `</scene>`;
  return xml;
}
