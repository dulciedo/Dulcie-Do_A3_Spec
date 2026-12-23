const ChartSound = (() => {
  // Vòng hợp âm (cùng giọng Rê thứ). Nốt theo sóng và nốt cao luôn lấy trong hợp âm đang vang nên hoà vào nhau.
  const CHORDS = [
    { pad: ['D3','A3','F4','E4'],  tones: ['D','F','A','E'] },   // Dm(add9)
    { pad: ['Bb2','F3','D4','A4'], tones: ['Bb','D','F','A'] },  // Bbmaj7
    { pad: ['F3','C4','A4','G4'],  tones: ['F','A','C','G'] },   // F(add9)
    { pad: ['G2','D3','Bb3','F4'], tones: ['G','Bb','D','F'] }   // Gm7
  ];
  const CHORD_SECONDS = 7;
  // Mảng cam: 2 giai điệu chính (A đi lên, B đi xuống). Mỗi giai điệu có 6 biến thể cao độ riêng → 12 tiếng khác nhau
  const MELODY_A = [
    ['D4','F4','G4','C5','A4'], ['F4','A4','C5','F5','D5'], ['A4','C5','D5','A5','G5'],
    ['D5','F5','A5','D6','C6'], ['G4','C5','D5','G5','F5'], ['C5','D5','G5','C6','A5']
  ];
  const MELODY_B = [
    ['A5','F5','G5','D5','C5'], ['D6','A5','C6','F5','G5'], ['F5','D5','F5','A4','G4'],
    ['C6','G5','A5','D5','F5'], ['G5','D5','F5','C5','D5'], ['F6','C6','D6','G5','A5']
  ];
  let chord = 0, chordTimer = null, presses = 0;
  // n nốt của hợp âm hiện tại, xếp từ thấp lên, bắt đầu từ quãng tám đã cho
  function ladder(octave, n) {
    const names = CHORDS[chord].tones;
    const all = [];
    for (let o = octave; all.length < n + 8; o++) names.forEach(name => all.push(name + o));
    return all.sort((a, b) => Tone.Frequency(a).toMidi() - Tone.Frequency(b).toMidi()).slice(0, n);
  }
  let nodes = null, building = null, on = false, active = false, lastRed = 0;

  async function build() {
    const out = new Tone.Gain(0).toDestination();
    const limiter = new Tone.Limiter(-3).connect(out);
    const musicBoost = new Tone.Gain(1.5).connect(limiter); // Giữ nhạc tranh cân bằng với nhạc nền.
    const lowCut = new Tone.Filter(80, 'highpass').connect(musicBoost);
    const reverb = new Tone.Reverb({ decay: 5, wet: 0.4 }).connect(lowCut);
    await reverb.ready;

    // Tiếng "thuỷ tinh / băng", trải từ loa trái sang loa phải theo vị trí dải màu
    const bands = Array.from({ length: 13 }, (_, i) => {
      const pan = new Tone.Panner(-0.8 + (1.6 * i) / 12).connect(reverb);
      return new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.5, decay: 3.5, sustain: 0, release: 3.5 },
        volume: -20
      }).connect(pan);
    });

    // Nền hợp âm ngân dài, hợp âm sau gối lên hợp âm trước
    const padFilter = new Tone.Filter(900, 'lowpass').connect(reverb);
    const pad = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fattriangle', count: 3, spread: 12 },
      envelope: { attack: 2.5, decay: 1, sustain: 0.8, release: 4.5 }, volume: -24
    }).connect(padFilter);

    // Hiệu ứng khi mảng đỏ hiện lên: vài nốt cao, trong, rải lần lượt
    const high = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.03, decay: 1.4, sustain: 0, release: 1.8 }, volume: -18
    }).connect(reverb);

    return { out, bands, high, pad };
  }

  function mix(seconds) {
    if (nodes) nodes.out.gain.rampTo(on && active ? 0.9 : 0, seconds);
  }
  const playing = () => nodes && on && active;

  // Chỉ chạy vòng hợp âm khi đang ở màn biểu đồ
  function playChord() {
    nodes.pad.triggerAttackRelease(CHORDS[chord].pad, CHORD_SECONDS, Tone.now() + 0.05, 0.7);
  }
  function updateChords() {
    if (playing() && !chordTimer) {
      chord = 0;
      playChord();
      chordTimer = setInterval(() => { chord = (chord + 1) % CHORDS.length; playChord(); }, CHORD_SECONDS * 1000);
    } else if (!playing() && chordTimer) {
      clearInterval(chordTimer);
      chordTimer = null;
      nodes.pad.releaseAll();
    }
  }

  return {
    async setOn(value) {
      on = value;
      if (on) {
        await Tone.start();
        building = building || build();
        nodes = await building;
      }
      mix(1);
      if (nodes) updateChords();
    },
    setActive(value) { active = value; mix(2.5); if (nodes) updateChords(); },
    wave(band, crest) {
      if (!playing() || !nodes.bands[band]) return;
      const note = ladder(2, 13)[band]; // dải bên trái thấp, bên phải cao
      nodes.bands[band].triggerAttackRelease(note, 1.2, Tone.now() + 0.02, crest ? 0.65 : 0.3);
    },
    red(size) {
      if (!playing() || Tone.now() - lastRed < 0.4) return;
      const t = (lastRed = Tone.now()) + 0.02;
      // Luân phiên A, B; mỗi giai điệu tự đi qua 6 biến thể của nó
      const variants = presses % 2 === 0 ? MELODY_A : MELODY_B;
      const notes = variants[Math.floor(presses / 2) % variants.length];
      presses++;
      notes.forEach((note, i) =>
        nodes.high.triggerAttackRelease(note, 0.3, t + 0.3 + i * 0.22, 0.35 + size * 0.4));
    }
  };
})();
