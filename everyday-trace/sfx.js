/* Hiệu ứng từ file âm thanh (cần Tone.js và chạy qua máy chủ, vd. Live Server)
   button: bấm nút trong trò chơi · drop: bấm 1 món, hạt bung ra · brush: rê chuột qua đống hạt */
const Sfx = (() => {
  const VOLUME = { button: -6, drop: -10, brush: -16 }; // dB, số càng âm càng nhỏ
  let players = null, loading = null, on = true;

  function load() {
    if (!loading) {
      const make = (file, name, options = {}) =>
        new Tone.Player({ url: file, volume: VOLUME[name], ...options }).toDestination();
      players = {
        button: make('sounds/bubble.wav', 'button'),
        drop: make('sounds/drop.wav', 'drop'),
        brush: make('sounds/brush.wav', 'brush') // tiếng riêng khi chuột đẩy các hạt
      };
      loading = Tone.loaded();
    }
    return loading;
  }
  load(); // tải sẵn để cú bấm đầu tiên không bị trễ

  async function ready() {
    if (!on) return false;
    await Tone.start();
    await load();
    return on;
  }

  return {
    setOn(value) { on = value; },
    async play(name) {
      if (await ready()) players[name].start();
    },
    // gọi liên tục khi chuột đang đẩy hạt
    async brush() {
      // Để tiếng hiện tại phát hết; nếu vẫn rê thì sự kiện tiếp theo phát lại.
      if (!(await ready()) || players.brush.state === 'started') return;
      players.brush.start();
    }
  };
})();
