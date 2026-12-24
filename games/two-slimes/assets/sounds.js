// Sounds made in code, no recordings.
export const SOUNDS = {
  step: {nameVi: 'Nhích', whenVi: 'Bò một ô', notes: [[180, 240, 0, .05]], type: 'sine', volume: .06},
  jump: {nameVi: 'Nhảy', whenVi: 'Lên bậc hoặc leo', notes: [[260, 520, 0, .11]], type: 'sine', volume: .12},
  swallow: {nameVi: 'Nuốt', whenVi: 'Nuốt một vật', notes: [[520, 170, 0, .14], [170, 300, .13, .08]], type: 'sine', volume: .2},
  spit: {nameVi: 'Nhả', whenVi: 'Nhả vật ra', notes: [[190, 560, 0, .1]], type: 'triangle', volume: .16},
  merge: {nameVi: 'Nuốt bạn', whenVi: 'Hai con thành một', notes: [[420, 130, 0, .2], [330, 330, .18, .12], [495, 495, .28, .2]], type: 'sine', volume: .2},
  split: {nameVi: 'Tách ra', whenVi: 'Con trong chui ra', notes: [[495, 495, 0, .08], [330, 620, .08, .12]], type: 'sine', volume: .18},
  shoot: {nameVi: 'Bắn', whenVi: 'Nấm và ốc: bắn sang tường', notes: [[240, 980, 0, .2]], type: 'triangle', volume: .16},
  break: {nameVi: 'Vỡ sàn', whenVi: 'Quả tạ dập vỡ sàn', notes: [[130, 40, 0, .3], [90, 30, .04, .35]], type: 'square', volume: .14},
  drag: {nameVi: 'Lôi đá', whenVi: 'Đá và ốc: lôi khối đá', notes: [[90, 70, 0, .16]], type: 'sawtooth', volume: .08},
  no: {nameVi: 'Không được', whenVi: 'Bấm mà không có tác dụng', notes: [[150, 120, 0, .08]], type: 'sine', volume: .1},
  win: {nameVi: 'Qua màn', whenVi: 'Cả hai tới cửa', notes: [[392, 392, 0, .14], [494, 494, .13, .14], [587, 587, .26, .14], [784, 784, .39, .35]], type: 'triangle', volume: .16}
};

let audio = null;

export function play(id) {
  const sound = SOUNDS[id];
  if (!sound) return;
  audio ||= new AudioContext();
  audio.resume();
  for (const [from, to, delay, length] of sound.notes) {
    const start = audio.currentTime + delay, tone = audio.createOscillator(), gain = audio.createGain();
    tone.type = sound.type;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(sound.volume, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + length);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(start + length);
  }
}
