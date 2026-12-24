// First sound sketches, made with code. No audio files.
export const SOUNDS = {
  home: {nameVi: 'Thuyền về bến', whenVi: 'Một thuyền vào tới bến', notes: [[523, 0, .5, 'sine', .22], [784, .09, .7, 'sine', .16]]},
  wreck: {nameVi: 'Thuyền đắm', whenVi: 'Thuyền đâm đá hoặc dạt vào bờ', noise: [420, .55, .5], notes: [[92, 0, .5, 'triangle', .3]]},
  astray: {nameVi: 'Thuyền đi lạc', whenVi: 'Thuyền trôi khỏi vùng biển', notes: [[330, 0, .4, 'sine', .12], [247, .2, .7, 'sine', .12]]},
  grabbed: {nameVi: 'Bạch tuộc tóm thuyền', whenVi: 'Thuyền vừa bị giữ lại', notes: [[196, 0, .25, 'triangle', .28], [147, .14, .45, 'triangle', .28]]},
  freed: {nameVi: 'Thuyền thoát', whenVi: 'Bạch tuộc thả thuyền', notes: [[392, 0, .3, 'sine', .16], [587, .1, .5, 'sine', .16]]},
  scared: {nameVi: 'Cá mập lặn', whenVi: 'Soi trúng cá mập', noise: [900, .3, .22]},
  warned: {nameVi: 'Thủy quái tới', whenVi: 'Trước khi thủy quái bơi ngang', notes: [[73, 0, 1.2, 'sawtooth', .14], [69, .1, 1.3, 'sawtooth', .12]]},
  nightEnd: {nameVi: 'Hết đêm', whenVi: 'Mở sổ trực', notes: [[392, 0, .9, 'sine', .12], [494, .18, .9, 'sine', .12], [587, .36, 1.2, 'sine', .12]]}
};

let context = null;

export function play(id) {
  const sound = SOUNDS[id];
  context ??= new AudioContext();
  context.resume();
  const now = context.currentTime;
  for (const [frequency, delay, length, type, volume] of sound.notes || []) {
    const tone = context.createOscillator(), gain = context.createGain();
    tone.type = type; tone.frequency.value = frequency;
    fade(gain, now + delay, length, volume);
    tone.connect(gain).connect(context.destination);
    tone.start(now + delay); tone.stop(now + delay + length);
  }
  if (sound.noise) playNoise(sound.noise, now);
}

function playNoise([cutoff, length, volume], now) {
  const buffer = context.createBuffer(1, context.sampleRate * length, context.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
  source.buffer = buffer; filter.frequency.value = cutoff;
  fade(gain, now, length, volume);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(now);
}

function fade(gain, start, length, volume) {
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(.0001, start + length);
}
