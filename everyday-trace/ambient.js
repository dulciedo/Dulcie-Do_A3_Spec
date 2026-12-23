const Ambient = (() => {
  const BPM = 66;
  // Vòng hợp âm giọng Rê thứ: buồn, căng nhẹ, chưa đến mức u tối
  const CHORDS = [
    { bass: 'D2',  pad: ['D3','A3','E4','F4'],  arp: ['D3','A3','E4','A3'] },  // Dm(add9)
    { bass: 'Bb1', pad: ['Bb2','F3','A3','D4'], arp: ['D3','A3','F4','A3'] },  // Bbmaj7
    { bass: 'G1',  pad: ['G2','D3','Bb3','A4'], arp: ['D3','Bb3','D4','A3'] }, // Gm(add9)
    { bass: 'A1',  pad: ['A2','E3','D4','G4'],  arp: ['E3','A3','D4','A3'] }   // A7sus4
  ];
  const SPARKS = ['D4','E4','F4','A4','C5','D5'];
  const NAMES = ['pad', 'heart', 'arp', 'spark', 'wind'];
  let urgency = 0.4, chord = 0, ready = null, nodes = null, running = false, stopTimer = null, mixLevel = 1, wanted = false;
  const levels = { pad: 0.8, heart: 0.7, arp: 0.6, spark: 0.6, wind: 0.5 };

  async function build() {
    const master = new Tone.Gain(0).toDestination();
    const mix = new Tone.Gain(mixLevel).connect(master);
    const limiter = new Tone.Limiter(-3).connect(mix);
    const musicBoost = new Tone.Gain(1.5).connect(limiter); // Tăng nhạc nền trước limiter.
    const reverb = new Tone.Reverb({ decay: 7, wet: 0.45 }).connect(musicBoost);
    await reverb.ready;
    const delay = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.4, wet: 0.35 }).connect(reverb);
    const bus = {};
    NAMES.forEach(n => bus[n] = new Tone.Gain(levels[n]).connect(n === 'arp' || n === 'spark' ? delay : reverb));

    const filter = new Tone.Filter(600, 'lowpass').connect(bus.pad);
    const pad = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth', count: 3, spread: 18 },
      envelope: { attack: 2.2, decay: 1, sustain: 0.7, release: 4 }, volume: -22
    }).connect(filter);
    const bass = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 3 }, volume: -22
    }).connect(bus.pad);
    const heart = new Tone.MembraneSynth({
      pitchDecay: 0.04, octaves: 3, envelope: { attack: 0.005, decay: 0.45, sustain: 0, release: 0.4 }, volume: -10
    }).connect(bus.heart);
    const arp = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.25, sustain: 0.05, release: 0.8 }, volume: -16
    }).connect(bus.arp);
    const spark = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.02, decay: 0.6, sustain: 0, release: 2 }, volume: -16
    }).connect(bus.spark);
    const windFilter = new Tone.AutoFilter({ frequency: 0.07, baseFrequency: 150, octaves: 2.5 }).connect(bus.wind).start();
    const wind = new Tone.Noise({ type: 'pink', volume: -34 }).connect(windFilter);

    // Đổi hợp âm mỗi 2 ô nhịp
    new Tone.Loop(time => {
      chord = Math.floor(Tone.Transport.getTicksAtTime(time) / (Tone.Transport.PPQ * 8) + 0.01) % CHORDS.length;
      pad.triggerAttackRelease(CHORDS[chord].pad, '1m + 2n', time);
      bass.triggerAttackRelease(CHORDS[chord].bass, '1m + 2n', time);
      filter.frequency.rampTo(450 + urgency * 1100, 4, time);
    }, '2m').start(0);

    // Nhịp tim: "thịch - thịch", càng khẩn cấp càng dày
    new Tone.Loop(time => {
      const beat = 60 / BPM;
      const thump = t => {
        heart.triggerAttackRelease('D1', '8n', t, 0.9);
        heart.triggerAttackRelease('D1', '8n', t + beat * 0.5, 0.45);
      };
      thump(time);
      if (urgency > 0.65) thump(time + beat * 2);
    }, '1m').start(0);

    // Hoạ tiết chuyển động: thỉnh thoảng "mất" nốt, gợi sự mong manh
    let step = 0;
    new Tone.Loop(time => {
      const i = step++;
      if (Math.random() < 0.4 + urgency * 0.55)
        arp.triggerAttackRelease(CHORDS[chord].arp[i % 4], '16n', time, 0.35 + Math.random() * 0.4);
    }, '8n').start('1m');

    // Đốm sáng ngẫu nhiên (phần generative)
    new Tone.Loop(time => {
      if (Math.random() < 0.22)
        spark.triggerAttackRelease(SPARKS[Math.floor(Math.random() * SPARKS.length)], '8n', time, 0.3 + Math.random() * 0.4);
    }, '4n').start('2m');

    return { master, mix, bus, wind };
  }

  return {
    async start() {
      wanted = true;
      await Tone.start();                       // phải gọi từ một cú click
      Tone.Transport.bpm.value = BPM;
      ready = ready || build();
      nodes = await ready;
      if (!wanted) return;
      clearTimeout(stopTimer);
      if (!running) { nodes.wind.start(); Tone.Transport.start(); running = true; }
      nodes.master.gain.rampTo(0.9, 2);         // fade in
    },
    stop() {
      wanted = false;
      if (!nodes) return;
      nodes.master.gain.rampTo(0, 1.5);         // fade out
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => { Tone.Transport.pause(); nodes.wind.stop(); running = false; }, 1600);
    },
    setMix(v, seconds = 2.5) { mixLevel = v; if (nodes) nodes.mix.gain.rampTo(v, seconds); },
    setUrgency(v) { urgency = Math.min(1, Math.max(0, v)); },
    setLevel(name, v) { levels[name] = v; if (nodes) nodes.bus[name].gain.rampTo(v, 0.1); },
    getLevel: name => levels[name]
  };
})();
