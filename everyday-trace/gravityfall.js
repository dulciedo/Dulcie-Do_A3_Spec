// =====================================================================
//  TRỌNG LỰC RƠI (Matter.js)
//
//  TÁI SỬ DỤNG TỪ CODE CŨ: file gravityfall.js trong portfolio
//  (https://loulou675.github.io/LouNguyen-Portfolio/).
//  Nguồn và quyền sử dụng của bản portfolio gốc cần được tác giả xác nhận.
//  Giữ nguyên ý tưởng và phần lớn cấu trúc của class FloatingItemsPhysics:
//    - tạo engine, world, runner và 3 bức tường (ground, left, right)   -> giữ nguyên
//    - getWallConfig(), setBodyShape(), updateBoundaries()                -> giữ nguyên, chỉ đổi vùng
//      từ "cả cửa sổ" thành "một vùng của canvas" (nửa trái màn hình)
//    - getBodyOptions(): độ nảy, ma sát, lực cản không khí                -> giữ nguyên số
//    - getSpawnLayout() -> getSpawnPoint(): trải đều theo chiều ngang, thả sát mép trên -> giữ cách chia
//    - nudgeBodies(): đẩy nhẹ các vật                                     -> giữ nguyên
//    - enableDesktopDrag(): kéo thả bằng chuột                            -> giữ nguyên, chỉ gắn vào canvas
//  Phần THAY ĐỔI so với code cũ:
//    - Code cũ di chuyển các thẻ HTML (.item) theo vật thể. Ở đây không có thẻ HTML:
//      p5 tự vẽ hình ở vị trí của vật thể (xem drawExplore() trong sketch.js).
//    - Vật thể không còn là hình vuông: dùng "bao lồi" (hull) của từng hình để va chạm đúng dáng.
//    - Thêm addFigure(), addPiece(), removeBody(), bodyAt(), rescueEscaped(), stop() để dùng với game.
// =====================================================================

// Lấy sẵn các công cụ của Matter.js ra dùng cho gọn (giống code cũ)
const { Engine, World, Bodies, Body, Runner, Mouse, MouseConstraint, Query, Sleeping } = Matter;

class GravityFall {
  // area = vùng được phép rơi trên canvas: { x, y, w, h } (đơn vị pixel)
  constructor(area) {
    // Thêm: chống rung khi các vật đã nằm yên.
    //  - enableSleeping: vật chuyển động rất chậm trong một lúc thì "ngủ" (đứng hẳn), không còn bị tính lại va chạm → hết rung.
    //  - tăng số vòng lặp giải va chạm để đống vật xếp chồng ổn định hơn.
    this.engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    this.world = this.engine.world;
    this.runner = Runner.create();
    this.area = area;
    this.bodies = []; // các món ăn còn nguyên
    this.pieces = []; // thêm: các khối đã bung ra khi bấm vào 1 món

    // Trọng lực giống code cũ: không kéo ngang, kéo xuống 1.2
    this.world.gravity.x = 0;
    this.world.gravity.y = 1.2;

    this.breakpoints = { tablet: 768, desktop: 1025 }; // giữ nguyên từ code cũ

    // 3 bức tường, tạo tạm kích thước 10x10, updateBoundaries() sẽ đặt lại đúng chỗ (giữ nguyên từ code cũ)
    this.boundaries = {
      ground: Bodies.rectangle(0, 0, 10, 10, { isStatic: true }),
      left: Bodies.rectangle(0, 0, 10, 10, { isStatic: true }),
      right: Bodies.rectangle(0, 0, 10, 10, { isStatic: true }),
    };
    World.add(this.world, [this.boundaries.ground, this.boundaries.left, this.boundaries.right]);
  }

  // Bắt đầu chạy vật lý. canvasElement = thẻ <canvas> của p5 (để kéo thả bằng chuột)
  init(canvasElement) {
    this.updateBoundaries();
    this.enableDesktopDrag(canvasElement);

    // Runner tự cập nhật vật lý ~60 lần/giây, chạy song song với draw() của p5 (giữ nguyên từ code cũ)
    Runner.run(this.runner, this.engine);

    if (!this.isDesktop()) {
      this.nudgeBodies(0.01);
    }
  }

  // Dừng hẳn vật lý (khi rời màn khám phá)
  stop() {
    Runner.stop(this.runner);
    World.clear(this.world, false);
    Engine.clear(this.engine);
    this.bodies = [];
    this.pieces = [];
  }

  isDesktop() {
    return window.innerWidth >= this.breakpoints.desktop;
  }

  isTablet() {
    return window.innerWidth >= this.breakpoints.tablet && window.innerWidth < this.breakpoints.desktop;
  }

  // Độ dày và độ nghiêng của tường theo cỡ màn hình (giữ nguyên số từ code cũ)
  getWallConfig() {
    let w = this.area.w;
    if (this.isDesktop()) {
      return { thickness: Math.max(120, w * 0.16), inset: 0, angle: 0.24 };
    }
    if (this.isTablet()) {
      return { thickness: Math.max(110, w * 0.14), inset: 0, angle: 0.16 };
    }
    return { thickness: Math.max(90, w * 0.12), inset: 0, angle: 0.08 };
  }

  // Giảm độ nảy và tăng ma sát để các món ổn định nhanh sau khi rơi.
  getBodyOptions() {
    if (this.isDesktop()) {
      return {
        restitution: 0.45,
        friction: 0.3,
        frictionStatic: 0.8,
        frictionAir: 0.018,
        density: 0.0012,
        sleepThreshold: 30,
      };
    }
    return {
      restitution: 0.45,
      friction: 0.3,
      frictionStatic: 0.8,
      frictionAir: 0.018,
      density: 0.001,
      sleepThreshold: 30,
    };
  }

  // Thêm: thông số cho các hạt bung ra. Nảy ít hơn, ma sát nhiều hơn → hạt xếp chồng nằm yên, không rung.
  getPieceOptions() {
    return {
      restitution: 0.3,
      friction: 0.4,
      frictionStatic: 0.8,
      frictionAir: 0.02,
      density: 0.001,
      sleepThreshold: 30,
    };
  }

  // Thêm: đánh thức mọi vật. Khi 1 vật bị xoá, các vật đang "ngủ" nằm trên nó phải rơi tiếp, không được lơ lửng.
  wakeAll() {
    this.bodies.concat(this.pieces).forEach((b) => Sleeping.set(b, false));
  }

  // Đặt lại vị trí, kích thước và góc nghiêng của 1 bức tường (giữ nguyên từ code cũ)
  setBodyShape(body, x, y, bodyWidth, bodyHeight, angle = 0) {
    Body.setPosition(body, { x, y });
    Body.setVertices(body, Bodies.rectangle(x, y, bodyWidth, bodyHeight, { isStatic: true }).vertices);
    Body.setAngle(body, angle);
  }

  // Đặt 3 bức tường bao quanh vùng rơi
  updateBoundaries() {
    let { x, y, w, h } = this.area;
    let { thickness } = this.getWallConfig();

    // Đất: nằm ngay dưới đáy vùng
    this.setBodyShape(this.boundaries.ground, x + w / 2, y + h + thickness / 2, w * 3, thickness, 0);

    // Tường trái: code cũ cho tường nghiêng (angle) để vật trượt vào giữa.
    // Ở đây để THẲNG ĐỨNG và cao gấp 4 vùng rơi: bên trái là trục y, và các món được thả
    // chồng rất cao nên tường nghiêng/thấp sẽ làm vật bật văng ra ngoài.
    this.setBodyShape(this.boundaries.left, x - thickness / 2, y + h / 2, thickness, h * 4, 0);

    // Tường phải: THẲNG ĐỨNG (khác code cũ), vì bên phải là bức tranh pixel, không cho vật lấn sang
    this.setBodyShape(this.boundaries.right, x + w + thickness / 2, y + h / 2, thickness, h * 4, 0);
  }

  // Vị trí thả: giống getSpawnLayout cũ trên máy tính — các vật trải đều theo chiều ngang
  // (x = (i + 1) × rộng / (số vật + 1)) và xuất hiện ngay trên mép trên (getSpawnTop cũ),
  // nên chỉ rơi 1 quãng ngắn. Ở đây thả từng vật một nên trả về 1 điểm cho vật thứ index.
  getSpawnPoint(size, index, count) {
    let { x, y, w } = this.area;
    let slots = Math.min(count, 5);
    let slotX = x + (((index % slots) + 1) * w) / (slots + 1);
    let jitter = (Math.random() - 0.5) * Math.min(40, w * 0.08); // lệch nhẹ như code cũ
    let half = size / 2;
    let safeX = Math.min(x + w - half - 4, Math.max(x + half + 4, slotX + jitter)); // không chạm tường
    if (half * 2 > w - 8) safeX = x + w / 2; // vật rộng hơn cả vùng: thả giữa
    return { x: safeX, y: y - half - 20 };
  }

  // Thêm 1 hình vào thế giới vật lý.
  // vertices = các đỉnh bao lồi đã nhân tỷ lệ, tính quanh tâm của hình
  addFigure(fig, vertices, x, y) {
    let body = Bodies.fromVertices(x, y, [vertices], this.getBodyOptions());
    Body.setAngle(body, (Math.random() - 0.5) * 0.7); // xoay nhẹ ngẫu nhiên lúc thả
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.015);
    body.fig = fig; // gắn món ăn vào vật thể để lúc vẽ biết vẽ gì
    this.bodies.push(body);
    World.add(this.world, body);
    return body;
  }

  // Thêm 1 khối đã bung ra (vật thể được tạo sẵn trong sketch.js vì cần biết hình dạng khối)
  addPiece(body) {
    this.pieces.push(body);
    World.add(this.world, body);
  }

  // Xoá 1 vật (khi bấm vào để "nổ")
  removeBody(body) {
    World.remove(this.world, body);
    this.bodies = this.bodies.filter((b) => b !== body);
    this.wakeAll();
  }

  // Tìm vật nằm dưới điểm (x, y). Không có thì trả về null.
  bodyAt(x, y) {
    let hits = Query.point(this.bodies, { x, y });
    if (hits.length === 0) return null;
    return hits[hits.length - 1];
  }

  // Thêm: khi nhiều vật đè lên nhau, Matter.js đôi khi ép 1 vật nhỏ xuyên qua tường.
  // Vật nào lọt ra ngoài vùng rơi thì thả lại từ phía trên, vận tốc về 0.
  rescueEscaped() {
    let { x, y, w, h } = this.area;
    this.bodies.concat(this.pieces).forEach((body) => {
      let p = body.position;
      if (p.x < x - 20 || p.x > x + w + 20 || p.y > y + h + 40) {
        Body.setPosition(body, { x: x + w * (0.3 + Math.random() * 0.4), y: y - 200 });
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
      }
    });
  }

  // Đẩy nhẹ ngẫu nhiên tất cả các vật (giữ nguyên từ code cũ)
  nudgeBodies(force = 0.012) {
    this.bodies.forEach((body) => {
      Body.applyForce(body, body.position, {
        x: (Math.random() - 0.5) * force,
        y: -Math.random() * force,
      });
    });
  }

  // Kéo thả bằng chuột (giữ nguyên từ code cũ, chỉ đổi document.body thành canvas)
  enableDesktopDrag(canvasElement) {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    // Thêm: dùng chung 1 Mouse cho canvas. Mỗi lần Mouse.create() lại gắn thêm sự kiện vào canvas,
    // nên bấm "Drop again" nhiều lần sẽ bị chồng sự kiện nếu tạo mới.
    if (!GravityFall.sharedMouse) {
      GravityFall.sharedMouse = Mouse.create(canvasElement);
      GravityFall.sharedMouse.pixelRatio = window.devicePixelRatio || 1; // canvas p5 vẽ theo mật độ điểm ảnh
    }
    let mouse = GravityFall.sharedMouse;
    let mouseConstraint = MouseConstraint.create(this.engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    World.add(this.world, mouseConstraint);
  }
}
