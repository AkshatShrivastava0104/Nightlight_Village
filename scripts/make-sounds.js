const fs = require('fs');
const path = require('path');

const SOUNDS_DIR = path.join(__dirname, '..', 'assets', 'sounds');

if (!fs.existsSync(SOUNDS_DIR)) {
  fs.mkdirSync(SOUNDS_DIR, { recursive: true });
}

function writeWav(filename, samples, sampleRate = 44100) {
  const numChannels = 1;
  const bytesPerSample = 2; // 16-bit
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // subchunk1size (16 for PCM)
  buffer.writeUInt16LE(1, 20);  // audioFormat (1 for PCM)
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bytesPerSample * 8, 34); // bitsPerSample

  // data chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    // Clamp to 16-bit signed integer range [-32768, 32767]
    const s = Math.max(-1, Math.min(1, samples[i]));
    const intSample = s < 0 ? s * 0x8000 : s * 0x7FFF;
    buffer.writeInt16LE(Math.floor(intSample), offset);
    offset += 2;
  }

  const filePath = path.join(SOUNDS_DIR, filename);
  fs.writeFileSync(filePath, buffer);
  console.log(`Generated: ${filePath}`);
}

function generatePluck(freq, duration = 0.6, sampleRate = 44100) {
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);
  const decay = 4.5; // exponential decay rate

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * decay);
    // Fundamental + gentle warm harmonics
    const fundamental = Math.sin(2 * Math.PI * freq * t);
    const harmonic2 = 0.3 * Math.sin(2 * Math.PI * freq * 2 * t);
    const harmonic3 = 0.15 * Math.sin(2 * Math.PI * freq * 3 * t);
    samples[i] = (fundamental + harmonic2 + harmonic3) * env * 0.7;
  }
  return samples;
}

function generateChord(notes, duration = 1.2, sampleRate = 44100) {
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let mixed = 0;
    for (const { freq, delay, amp } of notes) {
      if (t >= delay) {
        const localT = t - delay;
        const env = Math.exp(-localT * 3.0);
        mixed += amp * Math.sin(2 * Math.PI * freq * localT) * env;
      }
    }
    samples[i] = mixed * 0.6;
  }
  return samples;
}

function generateChime(freqs, duration = 0.8, sampleRate = 44100) {
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * 3.5);
    let s = 0;
    freqs.forEach((f, idx) => {
      s += Math.sin(2 * Math.PI * f * t) * (1 / (idx + 1));
    });
    samples[i] = s * env * 0.5;
  }
  return samples;
}

// Generate pentatonic notes (lower octave and upper octave)
const notes = {
  'c4.wav': 261.63,
  'd4.wav': 293.66,
  'e4.wav': 329.63,
  'g4.wav': 392.00,
  'a4.wav': 440.00,
  'c5.wav': 523.25,
  'd5.wav': 587.33,
  'e5.wav': 659.25,
  'g5.wav': 783.99,
  'a5.wav': 880.00,
};

Object.entries(notes).forEach(([filename, freq]) => {
  writeWav(filename, generatePluck(freq));
});

// Win chord (arpeggiated C-E-G-C celebratory chime)
writeWav('win.wav', generateChord([
  { freq: 261.63, delay: 0.00, amp: 0.5 },
  { freq: 329.63, delay: 0.12, amp: 0.5 },
  { freq: 392.00, delay: 0.24, amp: 0.5 },
  { freq: 523.25, delay: 0.36, amp: 0.7 },
  { freq: 659.25, delay: 0.48, amp: 0.6 },
]));

// Hint chime (sparkly two-tone chime)
writeWav('hint.wav', generateChime([587.33, 880.0, 1174.66]));

console.log('All sound files generated successfully in assets/sounds/!');
