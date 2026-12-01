import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  PRODUCTS,
  type FeatureAnimKey,
  type ProductId,
  type ViewFocus,
} from '../data/products';
import {
  FeatureScreenRenderer,
  type FeatureControlState,
} from './featureScreenRenderer';
import { buildTabletRig, type ProductTabletRig } from './productModels';

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /swiftshader|llvmpipe|software|warp|angle.*microsoft basic/i.test(renderer);
  } catch {
    return false;
  }
}

export interface ShowcaseCallbacks {
  onSelectProduct: (focus: ViewFocus) => void;
  onHoverProduct: (id: ProductId | null) => void;
  onContextLostChange?: (lost: boolean) => void;
}

export class ShowcaseScene {
  private container: HTMLElement;
  private callbacks: ShowcaseCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget;

  private isSoftwareGl = false;
  private reducedMotion = false;
  private disposed = false;

  private rigs: ProductTabletRig[] = [];
  private hitProxies: THREE.Object3D[] = [];

  private currentFocus: ViewFocus = 'overview';
  private hoveredId: ProductId | null = null;
  private isRtl = true;

  private activeFeatureKey: FeatureAnimKey | null = null;
  private featurePulse = 0;
  private featureControls: FeatureControlState = {
    shuffleSeed: 0,
    sunProgress: -1, // -1 means continuous automatic orbital motion
    knobMinutes: 15,
    knobTheme: 'horizon',
    watermarkAlpha: 0.25,
  };
  private featureRenderer: FeatureScreenRenderer;
  private featureTexture: THREE.CanvasTexture;
  private lastFeatureDraw = 0;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private smoothParallax = new THREE.Vector2();
  private pointerDownPos = new THREE.Vector2();
  private lastHoverCheck = 0;

  private clock = new THREE.Clock();
  private rafId: number | null = null;
  private timerId: number | null = null;

  constructor(container: HTMLElement, callbacks: ShowcaseCallbacks, initialRtl = true) {
    this.container = container;
    this.callbacks = callbacks;
    this.isRtl = initialRtl;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const probeCanvas = document.createElement('canvas');
    const probeGl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl') ||
      probeCanvas.getContext('experimental-webgl');

    if (!probeGl) {
      throw new Error('WebGL context unavailable');
    }

    this.isSoftwareGl = detectSoftwareGl(probeGl as WebGLRenderingContext);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06080f);
    this.scene.fog = new THREE.FogExp2(0x06080f, 0.03);

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    this.camera.position.set(0, -0.02, width < 768 ? 8.4 : 6.85);

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = this.pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.44;
    roomEnv.dispose();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.minAzimuthAngle = -0.42;
    this.controls.maxAzimuthAngle = 0.42;
    this.controls.minPolarAngle = Math.PI * 0.36;
    this.controls.maxPolarAngle = Math.PI * 0.64;
    this.controls.target.set(0, -0.04, 0);

    this.featureRenderer = new FeatureScreenRenderer();
    this.featureTexture = new THREE.CanvasTexture(this.featureRenderer.canvas);
    this.featureTexture.colorSpace = THREE.SRGBColorSpace;
    this.featureTexture.anisotropy = Math.min(
      this.renderer.capabilities.getMaxAnisotropy(),
      8
    );

    this.setupLighting();
    this.setupProducts();
    this.bindEvents();

    this.raycaster.layers.set(1);

    this.tick();
  }

  private setupLighting() {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0b101b, 0.54);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6eb, 1.0);
    keyLight.position.set(4.5, 6.2, 6.0);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.56);
    fillLight.position.set(-5.5, 3.0, 4.5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 0.72);
    rimLight.position.set(0, 4.0, -6.5);
    this.scene.add(rimLight);
  }

  private setupProducts() {
    const anisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);
    this.rigs = PRODUCTS.map((p, idx) =>
      buildTabletRig(p.id, idx, p.screenshotUrl, p.accentHex, anisotropy)
    );

    this.rigs.forEach((rig, idx) => {
      const startY = (1 - idx) * 1.32 - 0.14;
      rig.root.position.set(idx === 1 ? 0.18 : -0.14, startY, 0);
      rig.lastY = startY;
      this.scene.add(rig.root);
      this.hitProxies.push(rig.hitProxy);
    });
  }

  private bindEvents() {
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
    window.addEventListener('resize', this.handleResize);
  }

  private updatePointerNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (e: PointerEvent) => {
    this.updatePointerNdc(e);

    const now = performance.now();
    if (now - this.lastHoverCheck < 50) return;
    this.lastHoverCheck = now;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitProxies, false);

    const nextHover =
      hits.length > 0 ? ((hits[0].object.userData.productId as ProductId) ?? null) : null;

    if (nextHover !== this.hoveredId) {
      this.hoveredId = nextHover;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
      this.callbacks.onHoverProduct(nextHover);
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = this.pointerDownPos.distanceTo(new THREE.Vector2(e.clientX, e.clientY));
    if (dist > 6) return;

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitProxies, false);

    if (hits.length > 0) {
      const id = hits[0].object.userData.productId as ProductId | undefined;
      if (id) {
        this.callbacks.onSelectProduct(id);
      }
    }
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLostChange?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLostChange?.(false);
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
  };

  public setFocus(focus: ViewFocus) {
    this.currentFocus = focus;
  }

  public setDirection(isRtl: boolean) {
    this.isRtl = isRtl;
  }

  public setActiveFeature(animKey: FeatureAnimKey | null) {
    if (this.activeFeatureKey !== animKey) {
      this.activeFeatureKey = animKey;
      this.featurePulse = animKey ? 1 : 0;
      this.lastFeatureDraw = 0;
    }
  }

  public setFeatureControls(next: Partial<FeatureControlState>) {
    this.featureControls = { ...this.featureControls, ...next };
    this.featurePulse = Math.max(this.featurePulse, 0.45);
    this.lastFeatureDraw = 0;
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.timerId = window.setTimeout(() => {
        if (!this.disposed) {
          this.rafId = requestAnimationFrame(this.tick);
        }
      }, 12);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    const dampLambda = this.reducedMotion ? 30 : 6.2;

    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const aspect = width / height;
    const isPortraitMobile = aspect < 0.85 || width < 768;

    const activeIdx =
      this.currentFocus === 'overview'
        ? -1
        : this.rigs.findIndex((r) => r.id === this.currentFocus);

    // Widen perspective FOV when a single tablet is selected so the left edge looms larger and closer
    const targetFov = this.currentFocus === 'overview' ? 38 : 52;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, dampLambda, delta);
      this.camera.updateProjectionMatrix();
    }

    // Responsive Z framing so mobile and desktop both showcase the angled iPad super large with zero clipping
    const targetCamZ = isPortraitMobile
      ? this.currentFocus === 'overview'
        ? 7.55
        : 5.35
      : this.currentFocus === 'overview'
        ? 6.9
        : 4.55;
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      targetCamZ,
      dampLambda,
      delta
    );

    // Smooth pointer micro-parallax on desktop
    this.smoothParallax.x = THREE.MathUtils.damp(
      this.smoothParallax.x,
      isPortraitMobile ? 0 : this.pointerNdc.x * 0.045,
      4.0,
      delta
    );
    this.smoothParallax.y = THREE.MathUtils.damp(
      this.smoothParallax.y,
      isPortraitMobile ? 0 : this.pointerNdc.y * 0.035,
      4.0,
      delta
    );

    if (this.featurePulse > 0.001) {
      this.featurePulse = THREE.MathUtils.damp(this.featurePulse, 0, 6.0, delta);
    }

    const nowMs = performance.now();
    const shouldRedrawFeature =
      this.activeFeatureKey !== null &&
      this.currentFocus !== 'overview' &&
      nowMs - this.lastFeatureDraw >= 32;

    if (shouldRedrawFeature && this.activeFeatureKey) {
      this.lastFeatureDraw = nowMs;
      this.featureRenderer.render(this.activeFeatureKey, elapsed, this.featureControls);
      this.featureTexture.needsUpdate = true;
    }

    const desktopMediaShift = !isPortraitMobile ? (this.isRtl ? -0.74 : 0.74) : 0;

    for (const rig of this.rigs) {
      const idx = rig.orderIndex;
      const isFocused = this.currentFocus === rig.id;
      const isHovered = this.hoveredId === rig.id;
      const showingLiveFeature = isFocused && this.activeFeatureKey !== null;

      // Swap iPad screen cleanly between live animated feature demo and authentic screenshot
      const desiredMap = showingLiveFeature ? this.featureTexture : rig.baseScreenTexture;
      if (rig.screenMaterial.map !== desiredMap) {
        rig.screenMaterial.map = desiredMap;
        rig.screenMaterial.emissiveMap = desiredMap;
        rig.screenMaterial.needsUpdate = true;
      }

      let targetX = 0;
      let targetY = 0;
      let targetZ = 0;
      let targetRotX = 0;
      let targetRotY = 0;
      let targetScale = 1;

      if (this.currentFocus === 'overview') {
        const overviewGap = isPortraitMobile ? 1.16 : 1.36;
        const overviewOffset = idx === 0 ? overviewGap : idx === 1 ? 0 : -overviewGap;
        targetX = desktopMediaShift * 0.55 + (isPortraitMobile ? (idx === 1 ? 0.08 : -0.06) : (idx === 1 ? 0.16 : -0.14));
        // On portrait mobile, keep all 3 large iPads cleanly between TopBar and bottom copy
        targetY = overviewOffset + (isPortraitMobile ? 0.44 : -0.14);
        targetZ = idx === 1 ? 0.2 : -0.12;
        targetRotX = (idx - 1) * (isPortraitMobile ? 0.03 : 0.045);
        targetRotY = isPortraitMobile
          ? (this.isRtl ? -0.06 : 0.06)
          : (this.isRtl ? -0.14 : 0.14);
        targetScale = isPortraitMobile
          ? 0.81
          : isHovered
            ? 0.88
            : 0.82;
      } else {
        const diff = idx - activeIdx;
        if (diff === 0) {
          // Slight X nudge balances left-close perspective footprint cleanly across 390px screens
          targetX = isPortraitMobile ? 0.04 : desktopMediaShift;
          // Heroic perspective angle: left edge comes large & close (+rotY), right edge recedes back into depth
          targetY = isPortraitMobile ? 0.48 : -0.02;
          targetZ = isPortraitMobile
            ? showingLiveFeature
              ? 1.34
              : 1.3
            : showingLiveFeature
              ? 2.08
              : 2.02;

          // Steady left-close / right-far angle on both mobile & desktop
          const heroAngleY = 0.44;
          const mobileFocusedScale = 0.88;
          const desktopFocusedScale = 1.02;
          if (showingLiveFeature) {
            targetRotX = -0.02 + this.smoothParallax.y * 0.3;
            targetRotY = heroAngleY + this.smoothParallax.x * 0.3;
            targetScale =
              (isPortraitMobile ? mobileFocusedScale : desktopFocusedScale) +
              this.featurePulse * 0.015;
          } else {
            targetRotX = -0.025 + this.smoothParallax.y;
            targetRotY = heroAngleY + this.smoothParallax.x;
            targetScale = isPortraitMobile ? mobileFocusedScale : desktopFocusedScale;
          }
        } else if (diff < 0) {
          targetX = desktopMediaShift * 0.55;
          targetY = Math.abs(diff) * 4.1 + 0.85;
          targetZ = -1.6;
          targetRotX = -0.45;
          targetRotY = 0;
          targetScale = 0.72;
        } else {
          targetX = desktopMediaShift * 0.55;
          targetY = -diff * 4.1 - 0.85;
          targetZ = -1.6;
          targetRotX = 0.45;
          targetRotY = 0;
          targetScale = 0.72;
        }
      }

      rig.root.position.x = THREE.MathUtils.damp(rig.root.position.x, targetX, dampLambda, delta);
      rig.root.position.y = THREE.MathUtils.damp(rig.root.position.y, targetY, dampLambda, delta);
      rig.root.position.z = THREE.MathUtils.damp(rig.root.position.z, targetZ, dampLambda, delta);

      // Subtle aerodynamic pitch from vertical motion velocity during elevator transitions
      const velocityY = delta > 0 ? (rig.root.position.y - rig.lastY) / delta : 0;
      rig.lastY = rig.root.position.y;
      const motionPitch = THREE.MathUtils.clamp(-velocityY * 0.032, -0.22, 0.22);

      rig.root.rotation.x = THREE.MathUtils.damp(
        rig.root.rotation.x,
        targetRotX + motionPitch,
        dampLambda + 1.2,
        delta
      );
      rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, targetRotY, dampLambda, delta);

      const s = THREE.MathUtils.damp(rig.root.scale.x, targetScale, dampLambda, delta);
      rig.root.scale.setScalar(s);

      if (!this.reducedMotion) {
        const phase = idx * 1.85;
        if (showingLiveFeature) {
          // Settle tablet chassis cleanly when user focuses on animated feature inside screen
          rig.floatGroup.position.y = THREE.MathUtils.damp(rig.floatGroup.position.y, 0, 5.0, delta);
          rig.floatGroup.rotation.z = THREE.MathUtils.damp(rig.floatGroup.rotation.z, 0, 5.0, delta);
        } else {
          rig.floatGroup.position.y = Math.sin(elapsed * 1.1 + phase) * 0.034;
          rig.floatGroup.rotation.z = Math.sin(elapsed * 0.75 + phase) * 0.011;
        }
      }

      rig.screenMaterial.emissiveIntensity = isFocused ? 0.94 : isHovered ? 0.88 : 0.8;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    this.scheduleNextFrame();
  };

  public dispose() {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.timerId !== null) clearTimeout(this.timerId);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    window.removeEventListener('resize', this.handleResize);

    this.controls.dispose();
    this.envRenderTarget.dispose();
    this.pmremGenerator.dispose();
    this.featureTexture.dispose();

    for (const rig of this.rigs) {
      for (const tex of rig.textures) tex.dispose();
    }

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
