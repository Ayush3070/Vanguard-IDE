import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import * as THREE from 'three';

// ─────────────────[ Flutter-inspired primitives ]───────────────────────
const FlutterStack = ({ children, style, ...props }) => (
  <div style={{ position: 'relative', ...style }} {...props}>{children}</div>
);
const FlutterColumn = ({ children, style, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', ...style }} {...props}>{children}</div>
);

// ─────────────────[ Mouse position hook ]───────────────────────────────
const useMouse = () => {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  useEffect(() => {
    const move = (e) => setPos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return pos;
}; 

// ⚠️ REPLACE THIS WITH YOUR DIRECT PINTEREST IMAGE URL (or leave null for 3D text)
const bouquetImageURL = ""

// ─────────────────[ 3D Scene – Realistic Flowers, Cake & Image ]───────
const EnchantedThreeScene = () => {
  const mountRef = useRef(null);
  const mouse = useMouse();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // ─── Scene, Camera, Renderer ─────────────────────────
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#0d1b26', 0.0004);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 35);
    camera.position.set(0, 1.7, 6.5);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    container.appendChild(renderer.domElement);

    // ─── Lighting ────────────────────────────────────────
    scene.add(new THREE.AmbientLight('#4a2030', 1.2));
    const keyLight = new THREE.DirectionalLight('#fff5e8', 3.5);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.3;
    keyLight.shadow.camera.far = 25;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#e8d4f0', 2.5);
    fillLight.position.set(-3, 2, -4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight('#f5a623', 6, 5);
    rimLight.position.set(1.5, 2.8, 1.5);
    scene.add(rimLight);

    // ────────── Main group (mouse‑reactive) ────────────
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // ────────────────[ REALISTIC WHITE ROSE ]────────────────
    const createRealisticWhiteRose = (stemHeight = 1.2) => {
      const rose = new THREE.Group();

      // Stem
      const stemGeo = new THREE.CylinderGeometry(0.035, 0.05, stemHeight, 32);
      const stemMat = new THREE.MeshStandardMaterial({ color: '#2d4a1e', roughness: 0.6 });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.y = stemHeight / 2;
      stem.castShadow = true;
      rose.add(stem);

      // Leaves
      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.bezierCurveTo(0.15, -0.1, 0.25, 0.05, 0.3, 0);
      leafShape.bezierCurveTo(0.25, -0.05, 0.15, 0.1, 0, 0);
      const leafGeo = new THREE.ShapeGeometry(leafShape);
      const leafMat = new THREE.MeshStandardMaterial({ color: '#3a5c2a', roughness: 0.5, side: THREE.DoubleSide });
      const leaf1 = new THREE.Mesh(leafGeo, leafMat);
      leaf1.position.set(0.12, stemHeight * 0.4, 0);
      leaf1.rotation.set(0.2, 0, 0.5);
      leaf1.scale.set(0.8, 0.8, 0.8);
      leaf1.castShadow = true;
      rose.add(leaf1);
      const leaf2 = leaf1.clone();
      leaf2.position.set(-0.12, stemHeight * 0.5, 0);
      leaf2.rotation.set(-0.1, 0, -0.6);
      rose.add(leaf2);

      const petalMaterial = new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.35,
        metalness: 0.0,
        clearcoat: 0.1,
        clearcoatRoughness: 0.2,
        emissive: '#000000',
      });

      const createPetalGeometry = (width, height, curl) => {
        const shape = new THREE.Shape();
        shape.moveTo(0, -height * 0.5);
        shape.bezierCurveTo(width * 0.4, -height * 0.5, width * 0.6, -height * 0.1, width * 0.8, height * 0.1);
        shape.bezierCurveTo(width, height * 0.4, width * 0.7, height * 0.7, 0, height * 0.8);
        shape.bezierCurveTo(-width * 0.7, height * 0.7, -width, height * 0.4, -width * 0.8, height * 0.1);
        shape.bezierCurveTo(-width * 0.6, -height * 0.1, -width * 0.4, -height * 0.5, 0, -height * 0.5);
        const geometry = new THREE.ShapeGeometry(shape, 32);
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          const y = positions.getY(i);
          const x = positions.getX(i);
          const z = curl * (y / height) * Math.abs(x / width) * 0.3;
          positions.setZ(i, z);
        }
        geometry.computeVertexNormals();
        return geometry;
      };

      const layers = [
        { count: 5, radius: 0.2, yOff: 0.05, scale: 0.6, petalW: 0.25, petalH: 0.3, curl: 0.4 },
        { count: 7, radius: 0.28, yOff: 0.12, scale: 0.75, petalW: 0.3, petalH: 0.35, curl: 0.5 },
        { count: 9, radius: 0.36, yOff: 0.2, scale: 0.9, petalW: 0.35, petalH: 0.4, curl: 0.6 },
        { count: 10, radius: 0.44, yOff: 0.28, scale: 1.05, petalW: 0.4, petalH: 0.45, curl: 0.7 },
        { count: 12, radius: 0.5, yOff: 0.35, scale: 1.2, petalW: 0.45, petalH: 0.48, curl: 0.8 },
      ];

      layers.forEach((layer) => {
        for (let i = 0; i < layer.count; i++) {
          const angle = (i / layer.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
          const petalGeo = createPetalGeometry(layer.petalW, layer.petalH, layer.curl);
          const petal = new THREE.Mesh(petalGeo, petalMaterial);
          const x = Math.cos(angle) * layer.radius;
          const z = Math.sin(angle) * layer.radius;
          petal.position.set(x, stemHeight + layer.yOff, z);
          petal.rotation.set(0.8 + Math.random() * 0.3, angle, (Math.random() - 0.5) * 0.5);
          petal.scale.set(layer.scale, layer.scale * 1.1, layer.scale);
          petal.castShadow = true;
          petal.receiveShadow = true;
          rose.add(petal);
        }
      });

      const centerGeo = new THREE.SphereGeometry(0.12, 32, 32);
      const centerMat = new THREE.MeshPhysicalMaterial({
        color: '#fffef5',
        roughness: 0.3,
        clearcoat: 0.2,
      });
      const center = new THREE.Mesh(centerGeo, centerMat);
      center.position.y = stemHeight + 0.2;
      rose.add(center);

      return rose;
    };

    // ────────────[ BOUQUET GROUP ]───────────────────────
    const bouquetGroup = new THREE.Group();
    bouquetGroup.position.set(-1.3, -0.1, 0.3);

    const rose1 = createRealisticWhiteRose(1.3);
    rose1.position.set(0, 0, 0);
    bouquetGroup.add(rose1);
    const rose2 = createRealisticWhiteRose(1.15);
    rose2.position.set(0.18, 0.05, 0.15);
    rose2.rotation.y = 0.4;
    bouquetGroup.add(rose2);
    const rose3 = createRealisticWhiteRose(1.0);
    rose3.position.set(-0.16, 0.08, -0.2);
    rose3.rotation.y = -0.5;
    bouquetGroup.add(rose3);
    const rose4 = createRealisticWhiteRose(0.95);
    rose4.position.set(0.08, -0.05, -0.1);
    rose4.rotation.y = 0.8;
    bouquetGroup.add(rose4);

    // Wrap
    const wrapGeo = new THREE.CylinderGeometry(0.38, 0.58, 0.65, 64);
    const wrapCanvas = document.createElement('canvas');
    wrapCanvas.width = 256; wrapCanvas.height = 256;
    const wctx = wrapCanvas.getContext('2d');
    wctx.fillStyle = '#f5ead0';
    wctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 200; i++) {
      wctx.fillStyle = `rgba(200,180,150,${Math.random() * 0.1})`;
      wctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const wrapTex = new THREE.CanvasTexture(wrapCanvas);
    wrapTex.wrapS = wrapTex.wrapT = THREE.RepeatWrapping;
    wrapTex.repeat.set(2, 2);
    const wrapMat = new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.8 });
    const wrap = new THREE.Mesh(wrapGeo, wrapMat);
    wrap.position.y = 0.15;
    wrap.castShadow = true;
    wrap.receiveShadow = true;
    bouquetGroup.add(wrap);

    // Ribbon
    const ribbonGeo = new THREE.TorusGeometry(0.42, 0.035, 16, 64);
    const ribbonMat = new THREE.MeshStandardMaterial({ color: '#f5a623', roughness: 0.2, metalness: 0.6 });
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.position.y = 0.35;
    ribbon.rotation.x = Math.PI / 2;
    bouquetGroup.add(ribbon);

    mainGroup.add(bouquetGroup);

    // ────────────[ ELEGANT CAKE ]────────────────────────
    const cakeGroup = new THREE.Group();
    cakeGroup.position.set(0.5, -0.25, 0);

    const cakeTiers = [
      { radius: 1.0, y: 0.25, color: '#ffb3c1' },
      { radius: 0.78, y: 0.75, color: '#e8304a' },
      { radius: 0.55, y: 1.25, color: '#ffd6a5' },
    ];

    cakeTiers.forEach(({ radius, y, color }) => {
      const geo = new THREE.CylinderGeometry(radius, radius + 0.02, 0.45, 128);
      const mat = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.25,
        metalness: 0.05,
        clearcoat: 0.3,
        clearcoatRoughness: 0.1,
      });
      const tier = new THREE.Mesh(geo, mat);
      tier.position.y = y;
      tier.castShadow = true;
      tier.receiveShadow = true;
      cakeGroup.add(tier);

      const pearlGeo = new THREE.SphereGeometry(0.04, 16, 16);
      const pearlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, metalness: 0.1 });
      for (let i = 0; i < 40; i++) {
        const angle = (i / 40) * Math.PI * 2;
        const px = Math.cos(angle) * (radius + 0.03);
        const pz = Math.sin(angle) * (radius + 0.03);
        const pearl = new THREE.Mesh(pearlGeo, pearlMat);
        pearl.position.set(px, y + 0.22, pz);
        cakeGroup.add(pearl);
      }
    });

    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      const x = Math.cos(angle) * 0.35;
      const z = Math.sin(angle) * 0.35;
      const holder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 0.15, 16),
        new THREE.MeshStandardMaterial({ color: '#f5c842', roughness: 0.1, metalness: 0.8 })
      );
      holder.position.set(x, 1.7, z);
      holder.castShadow = true;
      cakeGroup.add(holder);

      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.045, 0.4, 16),
        new THREE.MeshStandardMaterial({ color: '#fffef5', roughness: 0.3 })
      );
      candle.position.set(x, 1.9, z);
      candle.castShadow = true;
      cakeGroup.add(candle);

      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 32, 32),
        new THREE.MeshStandardMaterial({ color: '#ffaa33', emissive: '#ff5500', emissiveIntensity: 2.5 })
      );
      flame.position.set(x, 2.12, z);
      flame.userData = { baseY: 2.12, speed: Math.random() * 2 + 1 };
      cakeGroup.add(flame);
    }
    mainGroup.add(cakeGroup);

    // ────────[ Optional Pinterest Bouquet Image ]─────────
    if (bouquetImageURL) {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(bouquetImageURL, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
          opacity: 0.85,
        });
        const imagePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), material);
        imagePlane.position.set(1.8, 1.8, -0.3);
        imagePlane.rotation.y = -0.3;
        // Soft shadow plane behind
        const shadowPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.9, 2.5),
          new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.15, depthWrite: false })
        );
        shadowPlane.position.copy(imagePlane.position);
        shadowPlane.position.z -= 0.05;
        shadowPlane.rotation.copy(imagePlane.rotation);
        mainGroup.add(shadowPlane);
        mainGroup.add(imagePlane);
      });
    } else {
      // Default: floating "Shreya" text
      const textCanvas = document.createElement('canvas');
      textCanvas.width = 512; textCanvas.height = 128;
      const ctx = textCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 72px "Dancing Script", cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#f5c842';
      ctx.shadowBlur = 30;
      ctx.fillText('Shreya', 256, 64);
      const textTex = new THREE.CanvasTexture(textCanvas);
      textTex.colorSpace = THREE.SRGBColorSpace;
      const textPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.55),
        new THREE.MeshBasicMaterial({ map: textTex, transparent: true, depthWrite: false })
      );
      textPlane.position.set(1.8, 2.1, 0.5);
      textPlane.rotation.y = -0.35;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 32, 32),
        new THREE.MeshBasicMaterial({ color: '#f5a623', transparent: true, opacity: 0.3 })
      );
      orb.position.set(1.8, 2.1, 0.25);
      mainGroup.add(orb);
      mainGroup.add(textPlane);
    }

    // ────────── Animation Loop ─────────────────────────
    const clock = new THREE.Clock();
    let frameId;
    const animate = () => {
      const t = clock.getElapsedTime();
      mainGroup.rotation.y = (mouse.x - 0.5) * 0.5;
      mainGroup.position.y = Math.sin(t * 0.4) * 0.04;

      cakeGroup.children.forEach((child) => {
        if (child.userData?.baseY) {
          child.position.y = child.userData.baseY + Math.sin(t * 18 + child.userData.speed) * 0.015;
          child.scale.setScalar(0.9 + Math.sin(t * 22 + child.userData.speed) * 0.1);
        }
      });

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
      });
      container.removeChild(renderer.domElement);
    };
  }, [mouse]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: 480 }} />;
};

// ─────────────────[ Softer, romantic background ]─────────────────────────
const RomanticBackground = () => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 0,
    background: `
      radial-gradient(ellipse at 20% 20%, #e8304a 0%, transparent 35%),
      radial-gradient(ellipse at 80% 80%, #2d1020 0%, transparent 40%),
      radial-gradient(ellipse at 50% 50%, #1a0a0e 0%, #0d0507 100%)
    `,
  }}>
    <div style={{
      position: 'absolute', inset: 0,
      background: 'url("data:image/svg+xml,%3Csvg width=\'80\' height=\'80\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'15\' cy=\'15\' r=\'1.5\' fill=\'%23f5a623\' opacity=\'0.2\'/%3E%3Ccircle cx=\'65\' cy=\'40\' r=\'1\' fill=\'%23ffb3c1\' opacity=\'0.15\'/%3E%3C/svg%3E")',
      backgroundSize: '100px 100px',
    }} />
  </div>
);

const Headline = () => (
  <motion.div style={{ textAlign: 'center', marginBottom: '0.3rem' }}>
    <motion.h1
      initial={{ opacity: 0, y: -50, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
      transition={{
        duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.2,
        backgroundPosition: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
      }}
      style={{
        fontFamily: "'Playfair Display', serif",
        fontWeight: 700,
        fontStyle: 'italic',
        fontSize: 'clamp(3.2rem, 8vw, 6.5rem)',
        background: 'linear-gradient(135deg, #f5a623, #ffb3c1, #e8304a, #f5a623)',
        backgroundSize: '300% 300%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        lineHeight: 1.1,
        margin: 0,
      }}
    >
      Happy Birthday Shreya
    </motion.h1>
    <motion.p
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.9 }}
      style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontStyle: 'italic',
        fontSize: 'clamp(1.4rem, 3vw, 2.2rem)',
        color: '#ffb3c1',
        textShadow: '0 0 25px rgba(232, 48, 74, 0.5)',
        margin: '0.5rem 0 1.5rem',
      }}
    >
      A midnight garden blooms just for you
    </motion.p>
  </motion.div>
);

// ─────────────────[ Coffee-stained paper message card ]──────────────────
const MessageCard = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
      className="glass-card"
      style={{
        maxWidth: 620,
        margin: '0 auto 2rem',
        padding: '2.5rem 2.5rem',
        borderRadius: 20,
        textAlign: 'center',
        fontFamily: "'DM Sans', sans-serif",
        color: '#fff5ee',
        fontSize: '1.2rem',
        lineHeight: 1.8,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Rose gold border glow overlay */}
      <div style={{
        position: 'absolute',
        top: '10%', left: '15%',
        width: '70%', height: '80%',
        borderRadius: '50%',
        border: '2px dashed rgba(232, 48, 74, 0.15)',
        transform: 'rotate(-3deg)',
        pointerEvents: 'none',
      }} />
      <p style={{ margin: 0, position: 'relative', zIndex: 1 }}>
        May every star align to light your path, every petal carry a wish, and every moment of this day be wrapped in the kind of magic that only you deserve.
      </p>
      <div style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontStyle: 'italic',
        fontSize: '2.2rem',
        color: '#f5a623',
        marginTop: '1.5rem',
        position: 'relative',
        zIndex: 1,
      }}>
        — with all my love ✨
      </div>
    </motion.div>
  );
};

// ─────────────────[ Sparkle Burst (one time) ]────────────────────────────
const SparkleBurst = () => {
  useEffect(() => {
    for (let i = 0; i < 25; i++) {
      setTimeout(() => {
        const el = document.createElement('div');
        el.style.cssText = `position:fixed; left:${50+(Math.random()-0.5)*70}%; top:${40+(Math.random()-0.5)*50}%; width:6px; height:6px; background:#ffd6a5; border-radius:50%; box-shadow:0 0 12px #f5a623,0 0 24px #e8304a; z-index:999; pointer-events:none;`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 2000);
      }, i * 60);
    }
  }, []);
  return null;
};

// ─────────────────[ Footer ]──────────────────────────────────────────────
const Footer = () => (
  <motion.footer
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }}
    style={{ textAlign: 'center', padding: '2rem', color: '#f5a623', fontFamily: "'DM Sans', sans-serif" }}
  >
    <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }}>✨</motion.span>
    {' '}Made with starlight & wonder{' '}
    <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}>🌹</motion.span>
  </motion.footer>
);

// ─────────────────[ Main App ]─────────────────────────────────────────────
const BirthdayApp = () => {
  const mouse = useMouse();
  return (
    <FlutterStack style={{ minHeight: '100vh', background: '#1a0a0e', overflow: 'hidden' }}>
      <RomanticBackground />
      <SparkleBurst />
      <FlutterColumn style={{ position: 'relative', zIndex: 10, alignItems: 'center', paddingTop: '4vh' }}>
        <Headline />
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 70, damping: 14, delay: 1.2 }}
          className="glass-card"
          style={{
            width: 'min(88vw, 500px)',
            aspectRatio: '1/1',
            borderRadius: 42,
            boxShadow: '0 35px 70px rgba(0,0,0,0.6), 0 0 100px rgba(245, 166, 35, 0.08)',
            border: '1px solid rgba(232, 48, 74, 0.2)',
            overflow: 'hidden',
            marginBottom: '2rem',
          }}
        >
          <EnchantedThreeScene />
        </motion.div>
        <MessageCard />
        <Footer />
      </FlutterColumn>
    </FlutterStack>
  );
};

export default BirthdayApp;

