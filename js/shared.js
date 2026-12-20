// Shared helper: DOM selector, saved lamp config, sidebar drawer, and site search
window.$ = window.$ || (id => document.getElementById(id));

window.DEFAULT_CFG = {
  color: '#18181b',
  pattern: 'bintang',
  mode: 'bor',
  dia: 'mix',
  density: 6,
  rot: 135,
  lit: 1,
  int: 80
};

window.loadCfg = function () {
  const base = { ...window.DEFAULT_CFG };
  try {
    const raw = localStorage.getItem('prakarya-cfg');
    if (raw) Object.assign(base, JSON.parse(raw));
  } catch (e) {}
  return base;
};

if (typeof window.cfg === 'undefined') {
  window.cfg = window.loadCfg();
}

const SEARCH_INDEX = [
  { title: 'Beranda Workshop', tag: 'Halaman', href: 'index.html', keys: 'beranda home utama lampu pvc' },
  { title: 'Konfigurator 360°', tag: '3D Interaktif', href: 'konfigurator.html', keys: 'konfigurator 360 putar warna cat pola bintang polkadot spiral gradasi bor ukir' },
  { title: 'Komponen 3D (Exploded View)', tag: 'Anatomi', href: 'komponen.html', keys: 'komponen exploded view bongkar pasang pipa led dudukan kayu' },
  { title: 'Panduan DIY & Checklist K3', tag: 'Keselamatan', href: 'panduan.html', keys: 'panduan diy k3 apd kacamata masker sarung tangan klem potong amplas cat' },
  { title: 'Kalkulator HPP & Harga Jual', tag: 'Bisnis', href: 'hpp.html', keys: 'kalkulator hpp harga jual modal margin laba export json' },
  { title: 'Simulator 7 Tahap', tag: 'Simulasi', href: 'simulator.html', keys: 'simulator rakit buat kreasi sendiri 7 tahap pipa kosong lubang' }
];

document.addEventListener('DOMContentLoaded', () => {
  // Mobile / Tablet Sidebar Drawer
  const toggle = document.getElementById('nav-toggle');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('nav-backdrop');

  if (toggle && sidebar) {
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      sidebar.classList.toggle('is-open', open);
      if (backdrop) backdrop.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    if (backdrop) {
      backdrop.addEventListener('click', () => setOpen(false));
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    sidebar.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  // Functional Top Search
  const searchInput = document.getElementById('site-search');
  const searchBox = document.getElementById('search-results');
  if (searchInput && searchBox) {
    const renderResults = q => {
      const term = q.trim().toLowerCase();
      if (!term) {
        searchBox.hidden = true;
        searchBox.innerHTML = '';
        return;
      }
      const hits = SEARCH_INDEX.filter(item =>
        item.title.toLowerCase().includes(term) || item.keys.includes(term)
      );
      if (!hits.length) {
        searchBox.innerHTML = '<div class="muted" style="padding:10px 12px;">Tidak ditemukan. Coba kata: pola, bor, k3, hpp, atau simulator.</div>';
      } else {
        searchBox.innerHTML = hits.map(item =>
          `<a href="${item.href}"><span>${item.title}</span><span class="muted">${item.tag}</span></a>`
        ).join('');
      }
      searchBox.hidden = false;
    };

    searchInput.addEventListener('input', e => renderResults(e.target.value));
    searchInput.addEventListener('focus', e => {
      if (e.target.value.trim()) renderResults(e.target.value);
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.search-wrap')) searchBox.hidden = true;
    });
  }

  // Preset cards on Beranda -> pre-load chosen pattern/color into Konfigurator 360°
  document.querySelectorAll('[data-preset-pattern]').forEach(link => {
    link.addEventListener('click', () => {
      const next = {
        ...window.loadCfg(),
        pattern: link.dataset.presetPattern,
        color: link.dataset.presetColor || '#18181b'
      };
      try {
        localStorage.setItem('prakarya-cfg', JSON.stringify(next));
      } catch (e) {}
    });
  });

  // Interactive 360° 3D cozy room & PVC lamp on Beranda (only when #hero-lamp exists)
  const heroCanvas = document.getElementById('hero-lamp');
  if (heroCanvas && window.THREE && typeof window.holes === 'function') {
    const wrap = heroCanvas.parentElement;
    const ren = new THREE.WebGLRenderer({ canvas: heroCanvas, antialias: true, alpha: true });
    ren.setPixelRatio(Math.min(devicePixelRatio, 1.5));

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 240);
    scene.add(new THREE.AmbientLight(0xffe8c8, 0.34));
    const dir = new THREE.DirectionalLight(0xffdfb5, 0.45);
    dir.position.set(14, 24, 20);
    scene.add(dir);

    // Build 3D cozy room (desk, arched window, moon sky, plant, shelf, radiant halo)
    let roomEnv = null;
    if (typeof window.buildCozyRoom3D === 'function') {
      roomEnv = window.buildCozyRoom3D(scene);
    }

    const R = 4.45, H = 15, BY = 1.2;
    const wood = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.6, BY, 48),
      new THREE.MeshStandardMaterial({ color: 0x9b6236, roughness: 0.65 })
    );
    wood.position.y = BY / 2;
    wood.receiveShadow = true;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.3, 0.12, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0xffd278, metalness: 0.78, roughness: 0.25, emissive: 0x5c3608 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = BY + 0.02;

    const outerMat = new THREE.MeshStandardMaterial({
      color: window.cfg.color,
      roughness: 0.48,
      metalness: 0.06,
      alphaTest: 0.5
    });
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 72, 1, true), outerMat);
    outer.castShadow = true;
    const liner = new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.08, R - 0.08, H, 48, 1, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.88, 0.58), side: THREE.BackSide })
    );
    outer.position.y = liner.position.y = BY + H / 2;

    // Bright warm PointLight inside lamp illuminating the 3D desk, plant, shelf & room walls
    const pl = new THREE.PointLight(0xffbe55, 3.2, 85, 1.35);
    pl.position.set(0, BY + 7.5, 0);

    // Extra warm glow pool on the wooden desk surface around the base
    const gc = document.createElement('canvas');
    gc.width = gc.height = 256;
    const gx = gc.getContext('2d');
    const gg = gx.createRadialGradient(128, 128, 10, 128, 128, 128);
    gg.addColorStop(0, 'rgba(255, 200, 95, 0.92)');
    gg.addColorStop(0.45, 'rgba(255, 165, 55, 0.35)');
    gg.addColorStop(1, 'rgba(255, 165, 55, 0)');
    gx.fillStyle = gg;
    gx.fillRect(0, 0, 256, 256);
    const deskGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    deskGlow.rotation.x = -Math.PI / 2;
    deskGlow.position.y = 0.06;

    scene.add(wood, ring, outer, liner, pl, deskGlow);

    const heroCfg = { ...window.cfg };
    const buildTex = () => {
      const TW = 1024, TH = 549, K = TW / 279.6;
      const c = document.createElement('canvas');
      c.width = TW;
      c.height = TH;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, TW, TH);
      x.fillStyle = '#000';
      for (const h of window.holes(heroCfg)) {
        const px = ((h.t / (2 * Math.PI)) % 1) * TW;
        const py = (0.06 + 0.88 * h.y) * TH;
        for (const o of [-TW, 0, TW]) {
          const cx = px + o;
          x.beginPath();
          if (h.s) {
            const ro = h.r * K;
            for (let k = 0; k < 10; k++) {
              const a = -Math.PI / 2 + k * Math.PI / 5;
              const d = k % 2 ? ro * 0.45 : ro;
              x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * d, py + Math.sin(a) * d);
            }
            x.closePath();
          } else {
            x.arc(cx, py, (h.r / 2) * K, 0, 7);
          }
          x.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      outerMat.alphaMap = tex;
      outerMat.needsUpdate = true;
    };
    buildTex();

    const resize = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h) return;
      ren.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);
    resize();

    // Full 360° Orbit + Tilt + Scroll Zoom focused on the PVC lamp
    let az = 0.08, azT = 0.08, el = 0.16, elT = 0.16, dist = 34, distT = 34, drag = null;
    heroCanvas.onpointerdown = e => { drag = e; heroCanvas.setPointerCapture(e.pointerId); };
    heroCanvas.onpointermove = e => {
      if (!drag) return;
      azT -= (e.clientX - drag.clientX) * 0.01;
      elT = Math.max(0.04, Math.min(1.25, elT + (e.clientY - drag.clientY) * 0.008));
      drag = e;
    };
    heroCanvas.onpointerup = heroCanvas.onpointercancel = () => { drag = null; };
    heroCanvas.addEventListener('wheel', e => {
      e.preventDefault();
      distT = Math.max(20, Math.min(54, distT * (1 + e.deltaY * 0.001)));
    }, { passive: false });

    const pats = [
      { id: 'bintang', label: 'Pola Bintang' },
      { id: 'polkadot', label: 'Pola Polkadot' },
      { id: 'spiral', label: 'Pola Spiral' },
      { id: 'gradasi', label: 'Pola Gradasi' }
    ];
    let idx = Math.max(0, pats.findIndex(p => p.id === heroCfg.pattern));
    const patLabel = document.getElementById('hero-pat-label');
    const setPat = i => {
      idx = (i + pats.length) % pats.length;
      heroCfg.pattern = pats[idx].id;
      if (patLabel) patLabel.textContent = pats[idx].label;
      document.querySelectorAll('[data-hero-idx]').forEach(d => d.classList.toggle('active', +d.dataset.heroIdx === idx));
      document.querySelectorAll('[data-hero-pat]').forEach(b => b.classList.toggle('active', b.dataset.heroPat === heroCfg.pattern));
      buildTex();
    };

    document.querySelectorAll('[data-hero-idx]').forEach(dot => {
      dot.addEventListener('click', () => setPat(+dot.dataset.heroIdx));
    });
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');
    if (prevBtn) prevBtn.addEventListener('click', () => setPat(idx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => setPat(idx + 1));

    document.querySelectorAll('[data-hero-pat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = pats.findIndex(p => p.id === btn.dataset.heroPat);
        if (found >= 0) setPat(found);
      });
    });

    (function loop() {
      requestAnimationFrame(loop);
      az += (azT - az) * 0.1;
      el += (elT - el) * 0.1;
      dist += (distT - dist) * 0.1;
      const ty = 8.8;
      cam.position.set(
        dist * Math.cos(el) * Math.sin(az),
        ty + dist * Math.sin(el),
        dist * Math.cos(el) * Math.cos(az)
      );
      cam.lookAt(0, ty, 0);
      ren.render(scene, cam);
    })();
  }
});
