/* shared.js – cursor, Three.js bg, reveal, mobile nav */

document.addEventListener('DOMContentLoaded', () => {

  // ── Cursor ────────────────────────────────────────
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursor-ring');
  let mx=0, my=0, rx=0, ry=0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx-6+'px';
    cursor.style.top  = my-6+'px';
  });

  (function animRing(){
    rx += (mx-rx)*0.14; ry += (my-ry)*0.14;
    ring.style.left = rx-20+'px';
    ring.style.top  = ry-20+'px';
    requestAnimationFrame(animRing);
  })();

  document.querySelectorAll('a,button,.project-card,.skill-category,.card-3d,.exp-item').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'scale(2)';
      ring.style.transform   = 'scale(1.5)';
      ring.style.opacity     = '1';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'scale(1)';
      ring.style.transform   = 'scale(1)';
      ring.style.opacity     = '0.5';
    });
  });

  // ── Mobile Menu ──────────────────────────────────
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileLinks= document.querySelectorAll('.mobile-menu a');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
    mobileLinks.forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
  }

  // ── Active Nav ───────────────────────────────────
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  // ── Three.js Background ──────────────────────────
  if (!window.THREE) return;
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  // Particles
  const geo   = new THREE.BufferGeometry();
  const count = 2500;
  const pos   = new Float32Array(count*3);
  for (let i=0; i<count; i++) {
    pos[i*3]   = (Math.random()-.5)*120;
    pos[i*3+1] = (Math.random()-.5)*120;
    pos[i*3+2] = (Math.random()-.5)*120;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color:0x00f5c4, size:0.07, transparent:true, opacity:.45, sizeAttenuation:true });
  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  // Wireframe shapes (different per page)
  const shapes = [];
  const page = location.pathname.split('/').pop();

  const addShape = (geo, color, x, y, z, opacity=0.07) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, wireframe:true, transparent:true, opacity }));
    m.position.set(x,y,z);
    scene.add(m); shapes.push(m);
  };

  addShape(new THREE.TorusKnotGeometry(7,1.6,100,14), 0x00f5c4,  18,  2, -10, 0.06);
  addShape(new THREE.IcosahedronGeometry(4,1),         0x7b61ff, -18,  8, -14, 0.05);
  addShape(new THREE.OctahedronGeometry(5,0),           0xff6b6b,  0, -14, -8,  0.04);

  let tX=0, tY=0;
  document.addEventListener('mousemove', e => {
    tX = (e.clientX/window.innerWidth - .5)*.6;
    tY = (e.clientY/window.innerHeight - .5)*.6;
  });

  let t = 0;
  (function tick(){
    requestAnimationFrame(tick);
    t += 0.003;
    particles.rotation.y += 0.0002;
    particles.rotation.x += 0.0001;
    shapes[0] && (shapes[0].rotation.x = t*.4, shapes[0].rotation.y = t*.25);
    shapes[1] && (shapes[1].rotation.x = t*.3, shapes[1].rotation.y = t*.5);
    shapes[2] && (shapes[2].rotation.x = t*.6, shapes[2].rotation.z = t*.2);
    camera.position.x += (tX*4 - camera.position.x)*.05;
    camera.position.y += (-tY*4 - camera.position.y)*.05;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ── Scroll Reveal ────────────────────────────────
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ── Counter ──────────────────────────────────────
  function animCount(el, target) {
    const dur = 1400, start = performance.now();
    const suffix = el.dataset.suffix || '+';
    (function update(now){
      const p = Math.min((now-start)/dur,1);
      const ease = 1-Math.pow(1-p,4);
      el.textContent = Math.floor(ease*target)+suffix;
      if (p<1) requestAnimationFrame(update);
    })(start);
  }
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        if (!el.dataset.counted) {
          el.dataset.counted = '1';
          animCount(el, parseInt(el.dataset.count));
        }
      }
    });
  }, { threshold:.5 });
  document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  // ── 3D Card Tilt ─────────────────────────────────
  document.querySelectorAll('.card-3d-wrap').forEach(wrap => {
    const card = wrap.querySelector('.card-3d');
    if (!card) return;
    wrap.addEventListener('mousemove', e => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width;
      const y = (e.clientY-r.top)/r.height;
      card.style.transform = `rotateX(${(y-.5)*-18}deg) rotateY(${(x-.5)*18}deg)`;
      card.style.setProperty('--mx', x*100+'%');
      card.style.setProperty('--my', y*100+'%');
    });
    wrap.addEventListener('mouseleave', () => { card.style.transform=''; });
  });

});
