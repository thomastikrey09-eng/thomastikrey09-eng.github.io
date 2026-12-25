// Mascota de aic_od (Three.js), la misma del portafolio anterior. Se descarga solo al acercarse al contacto.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function montar(contenedor, reduceMovimiento) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    contenedor.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;

    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    cam.position.set(0, 2.3, 10.0);
    cam.lookAt(0, 1.98, 0);

    // Iluminación exacta del modelo oficial
    scene.add(new THREE.HemisphereLight('#bfefff', '#0b1b27', 0.6));
    const key = new THREE.DirectionalLight('#ffffff', 2.4);
    key.position.set(-4, 7, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -3 });
    key.shadow.radius = 6;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#62e6f4', 3.2);
    rim.position.set(3, 3, -6);
    scene.add(rim);

    const piso = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.45 })
    );
    piso.rotation.x = -Math.PI / 2;
    piso.receiveShadow = true;
    scene.add(piso);

    // Materiales oficiales sin cambios
    const M = {
      cuerpo: new THREE.MeshPhysicalMaterial({ color: '#16374c', roughness: 0.32, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
      borde:  new THREE.MeshStandardMaterial({ color: '#62e6f4', emissive: '#62e6f4', emissiveIntensity: 0.55, roughness: 0.3 }),
      oscuro: new THREE.MeshStandardMaterial({ color: '#0b1b27', roughness: 0.45, metalness: 0.3 }),
      oro:    new THREE.MeshPhysicalMaterial({ color: '#ffb54a', emissive: '#ff8a00', emissiveIntensity: 0.25, roughness: 0.18, metalness: 0.4, clearcoat: 1 }),
      cian:   new THREE.MeshPhysicalMaterial({ color: '#62e6f4', emissive: '#1aa9c4', emissiveIntensity: 0.35, roughness: 0.2, clearcoat: 1 }),
    };

    // Textura de pantalla con cara "feliz" y variante de parpadeo
    function caraTex(parpadeo = false) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 360;
      const g = c.getContext('2d');
      const bg = g.createLinearGradient(0, 0, 0, 360);
      bg.addColorStop(0, '#0a1a28');
      bg.addColorStop(1, '#010509');
      g.fillStyle = bg;
      g.fillRect(0, 0, 512, 360);

      g.translate(256, 170);
      g.shadowColor = '#7cf0b4';
      g.shadowBlur = 30;
      g.fillStyle = g.strokeStyle = '#7cf0b4';
      g.lineCap = 'round';
      g.lineWidth = 22;

      if (parpadeo) {
        [-90, 90].forEach(x => {
          g.beginPath();
          g.moveTo(x - 36, -24);
          g.lineTo(x + 36, -24);
          g.stroke();
        });
      } else {
        [-90, 90].forEach(x => {
          g.beginPath();
          g.arc(x, -10, 38, Math.PI * 1.1, Math.PI * 1.9);
          g.stroke();
        });
      }

      g.font = '800 84px Oxanium, Bahnschrift, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('>_', 0, 80);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function placaTex() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 96;
      const g = c.getContext('2d');
      g.fillStyle = '#62e6f4';
      g.beginPath();
      g.roundRect(0, 0, 256, 96, 48);
      g.fill();
      g.fillStyle = '#06111a';
      g.font = '800 54px Oxanium, Bahnschrift, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('aic_od', 128, 50);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function malla(geo, mat, x = 0, y = 0, z = 0) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }

    let texAbierto, texCerrado, pantallaMat, placaMat;

    function crearRobot() {
      const r = new THREE.Group();
      const cuerpo = new THREE.Group();
      r.add(cuerpo);

      // Piernas y pies
      [-0.42, 0.42].forEach(x => {
        r.add(malla(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 24), M.oscuro, x, 0.45, 0));
        r.add(malla(new RoundedBoxGeometry(0.55, 0.24, 0.62, 4, 0.11), M.cuerpo, x, 0.12, 0.06));
      });

      // Torso y placa aic_od
      cuerpo.add(malla(new RoundedBoxGeometry(1.7, 1.0, 1.1, 6, 0.28), M.cuerpo, 0, 1.3, 0));
      const pTex = placaTex();
      placaMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.3,
        emissive: '#ffffff',
        emissiveMap: pTex,
        emissiveIntensity: 0.35,
        transparent: true,
      });
      const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.32), placaMat);
      placa.position.set(0, 1.32, 0.556);
      cuerpo.add(placa);

      // Brazos (hombro -> mano)
      const brazo = (lado) => {
        const b = new THREE.Group();
        b.position.set(lado * 0.95, 1.55, 0);
        b.add(malla(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 20), M.oscuro, 0, 0.32, 0));
        b.add(malla(new THREE.SphereGeometry(0.19, 32, 24), M.cian, 0, 0.72, 0));
        b.rotation.z = lado * -0.9;
        cuerpo.add(b);
        return b;
      };
      r.brazoI = brazo(-1);
      r.brazoD = brazo(1);

      // Cabeza, pantalla y antena
      const cabeza = new THREE.Group();
      cabeza.position.y = 2.75;
      cuerpo.add(cabeza);
      cabeza.add(malla(new RoundedBoxGeometry(2.5, 1.9, 1.5, 8, 0.42), M.cuerpo));
      cabeza.add(malla(new RoundedBoxGeometry(2.14, 1.56, 0.1, 6, 0.05), M.borde, 0, 0, 0.72));

      texAbierto = caraTex(false);
      texCerrado = caraTex(true);
      pantallaMat = new THREE.MeshPhysicalMaterial({
        map: texAbierto,
        emissive: '#ffffff',
        emissiveMap: texAbierto,
        emissiveIntensity: 1.1,
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      });
      const pantalla = new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.42, 0.08, 6, 0.04), pantallaMat);
      pantalla.position.z = 0.78;
      cabeza.add(pantalla);

      [-1, 1].forEach(l =>
        cabeza.add(malla(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 32), M.cian, l * 1.28, 0, 0).rotateZ(Math.PI / 2))
      );
      cabeza.add(malla(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 16), M.oscuro, 0, 1.2, 0));
      cabeza.add(malla(new THREE.SphereGeometry(0.2, 32, 24), M.oro, 0, 1.55, 0));

      r.cabeza = cabeza;
      r.cuerpoG = cuerpo;
      r.traverse(o => { if (o.isMesh) o.castShadow = true; });
      return r;
    }

    const robot = crearRobot();
    robot.position.y = 0.12;
    scene.add(robot);

    function ajustarTamano() {
      const w = Math.max(contenedor.clientWidth, 280);
      const h = Math.max(contenedor.clientHeight, 260);
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.position.z = w < 380 ? 11.2 : 9.8;
      cam.updateProjectionMatrix();
    }
    ajustarTamano();
    window.addEventListener('resize', ajustarTamano);

    // Seguimiento del cursor (en móvil se mueve suave por su cuenta)
    const objetivo = { x: -0.18, y: 0.04 };
    const actual = { x: -0.18, y: 0.04 };
    let usoMouse = false;

    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      usoMouse = true;
      const c = contenedor.getBoundingClientRect();
      objetivo.x = Math.max(-1.6, Math.min(1.6, (e.clientX - c.left - c.width / 2) / innerWidth * 2.4));
      objetivo.y = Math.max(-1, Math.min(1, (e.clientY - c.top - c.height * .4) / innerHeight * 2));
    }, { passive: true });

    let ojosCerrados = false;
    function actualizarParpadeo(t) {
      const ciclo = t % 3.8;
      const cerrar = ciclo > 3.58 && ciclo < 3.72;
      if (cerrar !== ojosCerrados) {
        ojosCerrados = cerrar;
        const tex = cerrar ? texCerrado : texAbierto;
        pantallaMat.map = tex;
        pantallaMat.emissiveMap = tex;
        pantallaMat.needsUpdate = true;
      }
    }

    function dibujar(t, inmediato = false) {
      const mov = reduceMovimiento ? 0 : 1;

      robot.position.y = 0.16 + Math.sin(t * 2.1) * 0.11 * mov;
      robot.cuerpoG.position.y = Math.sin(t * 3.2) * 0.055 * mov;

      robot.brazoD.rotation.z = -0.9 - (0.48 + Math.sin(t * 6.5) * 0.24 * mov);
      robot.brazoI.rotation.z = 0.9 + Math.sin(t * 2.0) * 0.12 * mov;

      const destX = usoMouse ? objetivo.x : Math.sin(t * 0.75) * 0.35 - 0.15;
      const destY = usoMouse ? objetivo.y : Math.cos(t * 0.55) * 0.18;

      if (inmediato) {
        actual.x = destX;
        actual.y = destY;
      } else {
        actual.x += (destX - actual.x) * 0.08;
        actual.y += (destY - actual.y) * 0.08;
      }

      robot.rotation.y = actual.x * 0.26;
      robot.cabeza.rotation.y = actual.x * 0.36;
      robot.cabeza.rotation.x = actual.y * 0.16;
      robot.cabeza.rotation.z = Math.sin(t * 1.5) * 0.045 * mov;

      if (!reduceMovimiento) actualizarParpadeo(t);
      renderer.render(scene, cam);
    }


    let visible = false;
    const ciclo = ms => { if (!visible) return; dibujar(ms / 1000); requestAnimationFrame(ciclo); };
    dibujar(0, true);
    if (reduceMovimiento) { addEventListener('resize', () => dibujar(0, true)); return; }
    new IntersectionObserver(([x]) => {
      const antes = visible; visible = x.isIntersecting;
      if (visible && !antes) requestAnimationFrame(ciclo);
    }).observe(contenedor);
}
