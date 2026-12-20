// Builds a 3D cozy workshop room (desk, arched window, twilight sky, potted plant, shelf)
// and radiant light halo around the PVC lamp for Three.js scenes.
window.buildCozyRoom3D = function (scene) {
  const room = new THREE.Group();

  // 1. 3D Wooden Desk (receives projected star/pattern light from the PVC lamp)
  const deskMat = new THREE.MeshStandardMaterial({
    color: 0x6b452c,
    roughness: 0.68,
    metalness: 0.06
  });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(64, 2.2, 38), deskMat);
  deskTop.position.set(0, -1.1, 0);
  deskTop.receiveShadow = true;
  room.add(deskTop);

  const deskEdge = new THREE.Mesh(
    new THREE.BoxGeometry(64.6, 0.7, 38.6),
    new THREE.MeshStandardMaterial({ color: 0x8c5b3b, roughness: 0.55 })
  );
  deskEdge.position.set(0, -0.2, 0);
  deskEdge.receiveShadow = true;
  room.add(deskEdge);

  // 2. Cozy Back Wall + Side Return Walls (subtle room enclosure for light projection)
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x2a1d17,
    roughness: 0.92,
    metalness: 0.02
  });

  // Wall segments around the arched window opening (front-facing planes so 360° rear orbit is never blocked)
  const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(22, 42), wallMat);
  wallLeft.position.set(-22, 19, -16.5);
  room.add(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(22, 42), wallMat);
  wallRight.position.set(22, 19, -16.5);
  room.add(wallRight);

  const wallBottom = new THREE.Mesh(new THREE.PlaneGeometry(24, 5), wallMat);
  wallBottom.position.set(0, 1.5, -16.5);
  room.add(wallBottom);

  const wallTop = new THREE.Mesh(new THREE.PlaneGeometry(66, 10), wallMat);
  wallTop.position.set(0, 36, -16.5);
  room.add(wallTop);

  // 3. 3D Arched Window Frame + Mullions + Twilight Sky Backdrop
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b3122, roughness: 0.72 });
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 28, 2.2), frameMat);
  pillarL.position.set(-11, 17, -16.6);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 28, 2.2), frameMat);
  pillarR.position.set(11, 17, -16.6);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(25, 1.3, 3.2), frameMat);
  sill.position.set(0, 3.8, -16.2);
  sill.receiveShadow = true;

  // Arched top torus
  const arch = new THREE.Mesh(new THREE.TorusGeometry(11, 0.85, 12, 48, Math.PI), frameMat);
  arch.position.set(0, 22, -16.6);

  // Window mullions (cross bars)
  const mulV = new THREE.Mesh(new THREE.BoxGeometry(0.7, 29, 1.2), frameMat);
  mulV.position.set(0, 18.5, -16.7);
  const mulH = new THREE.Mesh(new THREE.BoxGeometry(22, 0.7, 1.2), frameMat);
  mulH.position.set(0, 16, -16.7);

  room.add(pillarL, pillarR, sill, arch, mulV, mulH);

  // Twilight Sky + Moon + Soft Hills behind window (z = -18.5)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  const ctx = skyCanvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#30232b');
  grad.addColorStop(0.55, '#59403c');
  grad.addColorStop(1, '#8c6548');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  // Warm moon glow
  const mg = ctx.createRadialGradient(355, 155, 12, 355, 155, 110);
  mg.addColorStop(0, 'rgba(255, 226, 154, 1)');
  mg.addColorStop(0.32, 'rgba(255, 206, 118, 0.85)');
  mg.addColorStop(1, 'rgba(255, 190, 95, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(220, 30, 260, 260);
  // Soft dusk hills
  ctx.fillStyle = '#475c3b';
  ctx.beginPath();
  ctx.moveTo(0, 380);
  ctx.quadraticCurveTo(140, 320, 270, 375);
  ctx.quadraticCurveTo(395, 420, 512, 355);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 34),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCanvas) })
  );
  skyPlane.position.set(0, 19, -18.4);
  room.add(skyPlane);

  // 4. 3D Potted Plant on Left of Desk (x = -14.5, z = -3.5)
  const plant = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.0, 4.0, 24),
    new THREE.MeshStandardMaterial({ color: 0xc9b8a3, roughness: 0.78 })
  );
  pot.position.y = 2.0;
  pot.castShadow = true;
  pot.receiveShadow = true;
  plant.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.3, 0.4, 20),
    new THREE.MeshStandardMaterial({ color: 0x3b261a, roughness: 0.95 })
  );
  soil.position.y = 3.9;
  plant.add(soil);

  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x5d824b, roughness: 0.65 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x769f61, roughness: 0.65 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x456337, roughness: 0.75 });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 9.5, 8), stemMat);
  stem.position.y = 8.4;
  plant.add(stem);

  const leafSpecs = [
    [-1.6, 6.2, 0.8, 0.4, 0.5, 0.7],
    [1.7, 7.4, -0.6, -0.3, -0.4, -0.65],
    [-1.4, 9.4, -1.0, 0.3, -0.8, 0.6],
    [1.6, 10.6, 0.9, -0.2, 0.7, -0.6],
    [-0.9, 12.2, 0.6, 0.25, 0.4, 0.45],
    [1.1, 13.0, -0.5, -0.2, -0.5, -0.45]
  ];
  leafSpecs.forEach(([x, y, z, rx, ry, rz], idx) => {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 12, 10),
      idx % 2 ? leafMat2 : leafMat1
    );
    leaf.scale.set(1.25, 0.22, 0.72);
    leaf.position.set(x, y, z);
    leaf.rotation.set(rx, ry, rz);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    plant.add(leaf);
  });

  plant.position.set(-14.5, 0, -3.5);
  room.add(plant);

  // 5. 3D Mini Wooden Shelf + Books on Right of Desk (x = 14.5, z = -4.5)
  const shelfGroup = new THREE.Group();
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.8, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x593926, roughness: 0.7 })
  );
  stand.position.y = 3.2;
  stand.receiveShadow = true;
  shelfGroup.add(stand);

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.2, 4.4), frameMat);
  legL.position.set(-3.4, 1.6, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.2, 4.4), frameMat);
  legR.position.set(3.4, 1.6, 0);
  shelfGroup.add(legL, legR);

  const books = [
    [-2.0, 6.2, 1.5, 5.2, 3.6, 0xc96543],
    [-0.2, 5.6, 1.3, 4.0, 3.4, 0xe8d5b5],
    [1.5, 6.5, 1.5, 5.8, 3.6, 0x6b9358]
  ];
  books.forEach(([x, y, w, h, d, col]) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    b.position.set(x, y, 0);
    b.castShadow = true;
    b.receiveShadow = true;
    shelfGroup.add(b);
  });

  shelfGroup.position.set(14.8, 0, -4.5);
  shelfGroup.rotation.y = -0.22;
  room.add(shelfGroup);

  scene.add(room);

  // 6. Radiant Volumetric Lamp Halo Sprite (makes warm light visibly radiate outward)
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hctx = haloCanvas.getContext('2d');
  const hg = hctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  hg.addColorStop(0, 'rgba(255, 224, 145, 0.82)');
  hg.addColorStop(0.32, 'rgba(255, 186, 82, 0.42)');
  hg.addColorStop(0.68, 'rgba(240, 145, 48, 0.12)');
  hg.addColorStop(1, 'rgba(240, 145, 48, 0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 256, 256);

  const haloMat = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(haloCanvas),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.9
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(30, 30, 1);
  halo.position.set(0, 9.2, 0);
  scene.add(halo);

  return { room, halo, haloMat };
};
