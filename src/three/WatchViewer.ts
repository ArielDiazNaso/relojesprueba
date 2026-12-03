import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  Spherical,
  SRGBColorSpace,
  TOUCH,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import type { PartId } from '../config/watch';
import type { WatchModel } from './types';

export interface AnchorScreen {
  part: PartId;
  x: number;
  y: number;
  /** false si queda fuera de cuadro. */
  onScreen: boolean;
  /** true si la etiqueta queda del lado de atrás del reloj respecto de la cámara. */
  behind: boolean;
}

export interface WatchViewerOptions {
  reducedMotion: boolean;
  onSelect?: (part: PartId | null) => void;
  onHover?: (part: PartId | null) => void;
  /** Cada cuadro: posiciones de las etiquetas y valor de despiece actual. */
  onFrame?: (anchors: AnchorScreen[], explode: number) => void;
  /** El usuario tocó o arrastró el reloj (sirve para cortar la demo). */
  onUserInteract?: () => void;
  /** Corrimiento horizontal del reloj en pantallas anchas, como fracción del ancho (0 = centrado). */
  horizontalShift: number;
  /** Acercamiento del reloj armado (1 = encuadre normal). Se diluye con el despiece para que las piezas entren. */
  frameScale?: number;
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Visor 3D del reloj. No depende de React: el componente lo crea, le pasa callbacks y lo destruye.
 * El estado animable está en `params` para que GSAP pueda interpolarlo directamente.
 */
export class WatchViewer {
  readonly params = { explode: 0 };

  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera: PerspectiveCamera;
  private controls: OrbitControls;
  private envTexture: Texture;
  private raycaster = new Raycaster();
  private pointer = new Vector2();
  private model: WatchModel | null = null;
  private pivot: Object3D;
  private resizeObserver: ResizeObserver;
  private intersection: IntersectionObserver;
  private raf = 0;
  private visible = true;
  private disposed = false;
  private startTime = performance.now();
  private lastTime = performance.now();
  private selected: PartId | null = null;
  private hovered: PartId | null = null;
  private pointerDown: { x: number; y: number; t: number } | null = null;
  private needsHoverCheck = false;
  private chrono = { running: false, elapsed: 0 };
  private rotor = { angle: 0, velocity: 0 };
  private lastAzimuth = 0;
  private materialsByPart = new Map<PartId, Set<Material>>();
  private baseFov = 30;
  private orbitTween: gsap.core.Tween | null = null;

  constructor(
    private container: HTMLElement,
    private options: WatchViewerOptions,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.className = 'viewer-canvas';
    container.appendChild(this.renderer.domElement);

    this.camera = new PerspectiveCamera(this.baseFov, 1, 1, 1200);
    this.envTexture = this.makeStudioEnvironment();
    this.scene.environment = this.envTexture;

    // Luz de recorte para que el esmalte y las agujas tengan brillo especular definido
    const key = new DirectionalLight('#ffffff', 1.4);
    key.position.set(-40, 70, 60);
    const rim = new DirectionalLight('#ffe9d2', 0.45);
    rim.position.set(60, -20, -40);
    this.scene.add(key, rim);

    // El pivote gira el reloj de costado a medida que se despieza, para que se vea la pila de piezas
    this.pivot = new Group();
    this.pivot.name = 'pivote';
    this.scene.add(this.pivot);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 55;
    this.controls.maxDistance = 260;
    this.controls.rotateSpeed = 0.7;
    this.controls.zoomSpeed = 0.8;
    this.controls.target.set(0, 0, -6);
    this.controls.autoRotate = !options.reducedMotion;
    this.controls.autoRotateSpeed = 0.55;
    this.setCameraSpherical(Math.PI * 0.16, Math.PI * 0.4, 185);

    // En pantallas táctiles: un dedo desplaza la página, dos dedos giran y hacen zoom
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.controls.touches = { ONE: null, TWO: TOUCH.DOLLY_ROTATE };
      this.renderer.domElement.style.touchAction = 'pan-y';
    }
    this.controls.addEventListener('start', this.handleControlStart);
    this.lastAzimuth = this.controls.getAzimuthalAngle();

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.handlePointerDown);
    el.addEventListener('pointerup', this.handlePointerUp);
    el.addEventListener('pointermove', this.handlePointerMove);
    el.addEventListener('pointerleave', this.handlePointerLeave);
    el.addEventListener('wheel', this.handleWheel, { passive: true });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.intersection = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.start();
    });
    this.intersection.observe(container);
    document.addEventListener('visibilitychange', this.handleVisibility);

    this.resize();
    this.start();
  }

  /* ------------------------------------------------------------------ */
  /* API pública                                                         */
  /* ------------------------------------------------------------------ */

  setModel(model: WatchModel) {
    if (this.model) {
      this.pivot.remove(this.model.root);
      this.model.dispose();
    }
    this.model = model;
    this.pivot.add(model.root);
    this.indexMaterials(model);
    this.applyExplode(this.params.explode);
    this.applySelection(true);
  }

  get maxAnisotropy() {
    return this.renderer.capabilities.getMaxAnisotropy();
  }

  stopOrbit() {
    this.orbitTween?.kill();
    this.orbitTween = null;
  }

  setExplode(value: number) {
    this.params.explode = clamp01(value);
  }

  setSelected(part: PartId | null) {
    this.selected = part;
    this.applySelection(false);
  }

  getSelected() {
    return this.selected;
  }

  setAutoRotate(on: boolean) {
    this.controls.autoRotate = on && !this.options.reducedMotion;
  }

  startChrono() {
    this.chrono.running = true;
  }

  resetChrono() {
    this.chrono.running = false;
    this.chrono.elapsed = 0;
  }

  /** Lleva la cámara a una posición esférica alrededor del centro. Devuelve el tween para encadenarlo. */
  orbitTo(azimuth: number, polar: number, radius: number, duration = 1.6) {
    const s = new Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    const state = { theta: s.theta, phi: s.phi, radius: s.radius };
    // Tomar el camino corto alrededor del reloj
    let target = azimuth;
    while (target - state.theta > Math.PI) target -= Math.PI * 2;
    while (target - state.theta < -Math.PI) target += Math.PI * 2;
    this.orbitTween?.kill();
    this.orbitTween = gsap.to(state, {
      theta: target,
      phi: polar,
      radius,
      duration: this.options.reducedMotion ? 0 : duration,
      ease: 'power2.inOut',
      onUpdate: () => this.setCameraSpherical(state.theta, state.phi, state.radius),
      onComplete: () => {
        this.orbitTween = null;
      },
    });
    return this.orbitTween;
  }

  dispose() {
    this.disposed = true;
    this.stopOrbit();
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    document.removeEventListener('visibilitychange', this.handleVisibility);
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.handlePointerDown);
    el.removeEventListener('pointerup', this.handlePointerUp);
    el.removeEventListener('pointermove', this.handlePointerMove);
    el.removeEventListener('pointerleave', this.handlePointerLeave);
    el.removeEventListener('wheel', this.handleWheel);
    this.controls.removeEventListener('start', this.handleControlStart);
    this.controls.dispose();
    this.model?.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    el.remove();
  }

  /* ------------------------------------------------------------------ */
  /* Escena                                                              */
  /* ------------------------------------------------------------------ */

  /** Entorno de estudio: caja oscura con tiras de luz, convertido en mapa de reflejos (PMREM). */
  private makeStudioEnvironment(): Texture {
    const env = new Scene();
    const room = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: '#121418', side: BackSide }));
    room.scale.set(60, 44, 60);
    env.add(room);
    const panel = (w: number, h: number, pos: [number, number, number], intensity: number, color: string) => {
      const m = new Mesh(
        new PlaneGeometry(w, h),
        new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide }),
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    panel(34, 9, [0, 20, 6], 5, '#ffffff'); // cenital alargada
    panel(7, 32, [-24, 2, 8], 3.6, '#eef3ff'); // tira izquierda fría
    panel(7, 32, [24, -2, -4], 2.8, '#f6f4f0'); // tira derecha neutra
    panel(22, 14, [0, -8, 26], 0.9, '#ffffff'); // relleno frontal suave
    panel(8, 2, [10, -18, -10], 1.1, '#ffc988'); // contraluz ámbar, apenas
    const pmrem = new PMREMGenerator(this.renderer);
    const texture = pmrem.fromScene(env, 0.035).texture;
    pmrem.dispose();
    env.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
      }
    });
    return texture;
  }

  private setCameraSpherical(theta: number, phi: number, radius: number) {
    const offset = new Vector3().setFromSpherical(new Spherical(radius, phi, theta));
    this.camera.position.copy(this.controls.target).add(offset);
    this.camera.lookAt(this.controls.target);
  }

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // En vertical se abre el campo de visión para mantener el ancho visible
    const vFov =
      aspect >= 1
        ? this.baseFov
        : Math.min(58, (2 * Math.atan(Math.tan((this.baseFov * Math.PI) / 360) / Math.pow(aspect, 0.85)) * 180) / Math.PI);
    this.camera.fov = vFov;
    // En escritorio el texto ocupa la izquierda: se corre el centro óptico hacia la derecha
    // sin recortar el lienzo (las piezas pueden volar por detrás del texto).
    const shift = aspect > 1.15 ? Math.round(w * this.options.horizontalShift) : 0;
    if (shift > 0) this.camera.setViewOffset(w + shift * 2, h, 0, 0, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  /* ------------------------------------------------------------------ */
  /* Bucle                                                               */
  /* ------------------------------------------------------------------ */

  private start() {
    if (this.raf || this.disposed) return;
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    this.raf = 0;
    if (this.disposed || !this.visible || document.hidden) return;
    const dt = Math.min(0.05, (time - this.lastTime) / 1000);
    this.lastTime = time;
    const elapsed = (time - this.startTime) / 1000;

    this.controls.update(dt);

    // El rotor gana impulso cuando se gira el reloj, como en la muñeca
    const az = this.controls.getAzimuthalAngle();
    let dAz = az - this.lastAzimuth;
    if (dAz > Math.PI) dAz -= Math.PI * 2;
    if (dAz < -Math.PI) dAz += Math.PI * 2;
    this.lastAzimuth = az;
    this.rotor.velocity += dAz * 10;
    this.rotor.velocity *= Math.pow(0.35, dt);
    if (!this.options.reducedMotion) this.rotor.velocity += 0.12 * dt * Math.sin(elapsed * 0.4);
    this.rotor.angle += this.rotor.velocity * dt;

    if (this.chrono.running) this.chrono.elapsed += dt;

    const e = this.params.explode;
    this.applyExplode(e);
    // Con el despiece, el reloj gira de costado y la cámara se aleja un poco
    this.pivot.rotation.y = -smoothstep(e) * 0.32;
    this.pivot.rotation.x = smoothstep(e) * 0.1;
    const frame = 1 + ((this.options.frameScale ?? 1) - 1) * (1 - smoothstep(e));
    const zoom = frame / (1 + smoothstep(e) * (this.camera.aspect < 1 ? 0.55 : 0.3));
    if (Math.abs(this.camera.zoom - zoom) > 1e-4) {
      this.camera.zoom = zoom;
      this.camera.updateProjectionMatrix();
    }

    this.model?.update?.({
      now: new Date(),
      elapsed,
      chrono: this.chrono.elapsed,
      rotorAngle: this.rotor.angle,
      reducedMotion: this.options.reducedMotion,
    });

    this.fadeMaterials(dt);
    if (this.needsHoverCheck) this.checkHover();

    this.renderer.render(this.scene, this.camera);
    this.options.onFrame?.(this.projectAnchors(), e);

    this.raf = requestAnimationFrame(this.tick);
  };

  private applyExplode(e: number) {
    if (!this.model) return;
    for (const node of this.model.nodes) {
      const [a, b] = node.range;
      const t = smoothstep(clamp01((e - a) / (b - a)));
      node.object.position.copy(node.base).addScaledVector(node.offset, t);
    }
  }

  private projectAnchors(): AnchorScreen[] {
    if (!this.model) return [];
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const v = new Vector3();
    const center = new Vector3();
    this.pivot.getWorldPosition(center);
    const camDistCenter = this.camera.position.distanceTo(center);
    return this.model.anchors.map(({ part, object }) => {
      object.getWorldPosition(v);
      const behind = this.camera.position.distanceTo(v) > camDistCenter + 4;
      v.project(this.camera);
      const x = ((v.x + 1) / 2) * w;
      const y = ((1 - v.y) / 2) * h;
      const onScreen = v.z < 1 && x > 8 && x < w - 8 && y > 8 && y < h - 8;
      return { part, x, y, onScreen, behind };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Selección y resaltado                                               */
  /* ------------------------------------------------------------------ */

  private indexMaterials(model: WatchModel) {
    this.materialsByPart.clear();
    const owner = new Map<Material, PartId>();
    model.root.traverse((o) => {
      const mesh = o as Mesh;
      const part = o.userData.part as PartId | undefined;
      if (!mesh.isMesh || !part) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const next = list.map((m) => {
        const prev = owner.get(m);
        if (prev && prev !== part) {
          // Material compartido entre piezas (pasa en modelos externos): se clona para atenuarlas por separado
          const clone = m.clone();
          owner.set(clone, part);
          return clone;
        }
        owner.set(m, part);
        return m;
      });
      mesh.material = Array.isArray(mesh.material) ? next : next[0];
      for (const m of next) {
        if (!this.materialsByPart.has(part)) this.materialsByPart.set(part, new Set());
        this.materialsByPart.get(part)!.add(m);
        m.userData.baseTransparent ??= m.transparent;
        m.userData.baseOpacity ??= m.opacity;
        m.userData.baseDepthWrite ??= m.depthWrite;
        m.userData.targetOpacity = m.userData.baseOpacity;
      }
    });
  }

  private applySelection(immediate: boolean) {
    for (const [part, mats] of this.materialsByPart) {
      const dim = this.selected !== null && part !== this.selected;
      for (const m of mats) {
        m.userData.targetOpacity = dim ? 0.12 : m.userData.baseOpacity;
        if (immediate) m.opacity = m.userData.targetOpacity;
      }
    }
  }

  private fadeMaterials(dt: number) {
    const k = 1 - Math.pow(0.0005, dt);
    for (const mats of this.materialsByPart.values()) {
      for (const m of mats) {
        const target = m.userData.targetOpacity as number;
        if (Math.abs(m.opacity - target) < 0.002) {
          m.opacity = target;
        } else {
          m.opacity += (target - m.opacity) * k;
        }
        const faded = m.opacity < (m.userData.baseOpacity as number) - 0.001;
        const transparent = faded || (m.userData.baseTransparent as boolean);
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
        m.depthWrite = faded ? false : (m.userData.baseDepthWrite as boolean);
      }
    }
  }

  private pick(clientX: number, clientY: number): PartId | null {
    if (!this.model) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.model.root, true);
    for (const hit of hits) {
      const part = hit.object.userData.part as PartId | undefined;
      if (!part) continue;
      // Con una pieza seleccionada, las atenuadas no tapan a la elegida
      if (this.selected && part !== this.selected) {
        const visibleSelected = hits.find((h) => h.object.userData.part === this.selected);
        if (visibleSelected) return this.selected;
      }
      return part;
    }
    return null;
  }

  private lastPointer = { x: 0, y: 0 };

  private checkHover() {
    this.needsHoverCheck = false;
    const part = this.pick(this.lastPointer.x, this.lastPointer.y);
    if (part !== this.hovered) {
      this.hovered = part;
      this.renderer.domElement.style.cursor = part ? 'pointer' : 'grab';
      this.options.onHover?.(part);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Eventos                                                             */
  /* ------------------------------------------------------------------ */

  private handleControlStart = () => {
    this.controls.autoRotate = false;
    this.stopOrbit();
    this.options.onUserInteract?.();
  };

  private handleWheel = () => {
    this.controls.autoRotate = false;
    this.options.onUserInteract?.();
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDown = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private handlePointerUp = (e: PointerEvent) => {
    const down = this.pointerDown;
    this.pointerDown = null;
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (moved > 6 || performance.now() - down.t > 500) return;
    const part = this.pick(e.clientX, e.clientY);
    const next = part === this.selected ? null : part;
    this.options.onUserInteract?.();
    this.options.onSelect?.(next);
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.lastPointer = { x: e.clientX, y: e.clientY };
    this.needsHoverCheck = true;
  };

  private handlePointerLeave = () => {
    if (this.hovered) {
      this.hovered = null;
      this.options.onHover?.(null);
    }
  };

  private handleVisibility = () => {
    if (!document.hidden) this.start();
  };
}
