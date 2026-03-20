const fs = require('fs');

function parseSRT(srtContent) {
  const normalized = srtContent.replace(/\r\n/g, '\n').trim();
  const parts = normalized.split(/\n\s*\n/);
  return parts.map((part) => {
    const lines = part.split('\n').map(l => l.trim());
    if (lines.length < 3) return null;
    const timeMatch = lines[1].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
    if (!timeMatch) return null;
    return { id: parseInt(lines[0]), startTime: timeMatch[1], endTime: timeMatch[2], text: lines.slice(2).join('\n') };
  }).filter(s => s !== null);
}

function srtTimeToMS(srtTime) {
  const [hours, minutes, rest] = srtTime.split(':');
  const [seconds, milliseconds] = rest.split(',');
  return (parseInt(hours) * 3600000 + parseInt(minutes) * 60000 + parseInt(seconds) * 1000 + parseInt(milliseconds));
}

function generateAlightXML(subtitles, fps = 30) {
  const lastSub = subtitles[subtitles.length - 1];
  const totalDurationMS = lastSub ? srtTimeToMS(lastSub.endTime) + 1000 : 5000;
  let xml = `<?xml version='1.0' encoding='UTF-8' ?>\n<scene totalTime="${totalDurationMS}" fps="${fps}">\n`;
  subtitles.forEach((sub, index) => {
    const startMS = srtTimeToMS(sub.startTime);
    const endMS = srtTimeToMS(sub.endTime);
    xml += `  <text id="${1000+index}" startTime="${startMS}" endTime="${endMS}"><content>${sub.text}</content></text>\n`;
  });
  xml += `</scene>`;
  return xml;
}

const srtPath = 'c:/Users/Valdo/Documents/sublight/public/Archivo_test.srt';
const srtContent = fs.readFileSync(srtPath, 'utf8');
const subs = parseSRT(srtContent);
const xml = generateAlightXML(subs);
console.log(`Parsed ${subs.length} subtitles.`);
console.log('XML Generated (Units are now MS):');
console.log(xml.substring(0, 300));
console.log('...');
console.log('Last Sub Start/End MS:', srtTimeToMS(subs[subs.length-1].startTime), srtTimeToMS(subs[subs.length-1].endTime));
console.log('Total Scene Time:', srtTimeToMS(subs[subs.length-1].endTime) + 1000);
