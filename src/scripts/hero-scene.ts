/**
 * 3D hero (Three.js) – procedurální scéna bez externích 3D souborů:
 * cívka filamentu v barvách značky, ze které se odvíjí vlákno k trysce,
 * a tryska tiskne vázu vrstvu po vrstvě (spirálová dráha, odhalovaná přes drawRange).
 *
 * - myš: jemné natočení scény
 * - scroll: pokračování tisku (odvíjení) a odjezd kamery do další sekce
 * - mimo obrazovku nebo ve skryté kartě se vykreslování pozastaví
 * - na mobilu odlehčená verze (méně segmentů, bez antialiasingu, pixel ratio 1)
 */
import {
  AmbientLight,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three';

export interface HeroSceneOptions {
  canvas: HTMLCanvasElement;
  /** Element, jehož viditelnost řídí pauzu a ze kterého se počítá scroll. */
  container: HTMLElement;
  lite: boolean;
  /** Zavolá se po prvním vykreslení (pro plynulé prolnutí se záložním obrázkem). */
  onReady?: () => void;
}

const COLORS = {
  brand: new Color('#63b521'),
  accent: new Color('#188ef0'),
  dark: new Color('#1d211d'),
  plate: new Color('#2a2f2a'),
  metal: new Color('#b8bfb8'),
};

/** Textura návinu – jemné drážky vlákna na cívce. */
function createWindingTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#63b521';
    ctx.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 8) {
      const g = ctx.createLinearGradient(0, y, 0, y + 8);
      g.addColorStop(0, 'rgba(255,255,255,0.18)');
      g.addColorStop(0.5, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, 64, 8);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Spirálová dráha tisku („vase mode“) – poloměr se mění podle profilu vázy. */
function createPrintPath(turns: number, pointsPerTurn: number, height: number): CatmullRomCurve3 {
  const points: Vector3[] = [];
  const total = turns * pointsPerTurn;
  for (let i = 0; i <= total; i++) {
    const t = i / total;
    const angle = (i / pointsPerTurn) * Math.PI * 2;
    const profile = 0.62 + 0.22 * Math.sin(t * Math.PI * 1.15 + 0.35) - 0.12 * t;
    // jemné „šestiúhelníkové“ zvlnění stěny – odkaz na hexagony 3D FOX
    const hex = 1 + 0.045 * Math.cos(angle * 6);
    const r = profile * hex;
    points.push(new Vector3(Math.cos(angle) * r, t * height, Math.sin(angle) * r));
  }
  return new CatmullRomCurve3(points, false, 'centripetal');
}

/** Krátké uvolnění hlavního vlákna mezi náročnými kroky (kratší „long tasks“). */
const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Sestaví scénu a spustí vykreslování. Pokud WebGL nejde vytvořit, vyhodí výjimku
 * a volající ponechá statický záložní obrázek.
 */
export async function initHeroScene({
  canvas,
  container,
  lite,
  onReady,
}: HeroSceneOptions): Promise<() => void> {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: !lite,
    alpha: true,
    powerPreference: lite ? 'low-power' : 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 2.4, 9.2);
  camera.lookAt(0, 1.1, 0);

  scene.add(new HemisphereLight(0xffffff, 0x404840, 1.4));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new DirectionalLight(0x9fd4ff, 1.1);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const disposables: (BufferGeometry | Material | CanvasTexture)[] = [];
  const track = <T extends BufferGeometry | Material | CanvasTexture>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new Group();
  scene.add(root);

  // --- Cívka ---------------------------------------------------------------
  const spool = new Group();
  spool.position.set(-1.9, 2.55, -0.6);
  spool.rotation.set(0.18, 0.55, Math.PI / 2);
  root.add(spool);

  const flangeMat = track(
    new MeshStandardMaterial({ color: COLORS.dark, roughness: 0.55, metalness: 0.1 }),
  );
  const flangeGeo = track(new CylinderGeometry(1.05, 1.05, 0.08, lite ? 40 : 72));
  const flangeA = new Mesh(flangeGeo, flangeMat);
  flangeA.position.y = 0.36;
  const flangeB = new Mesh(flangeGeo, flangeMat);
  flangeB.position.y = -0.36;
  spool.add(flangeA, flangeB);

  const windingTexture = track(createWindingTexture());
  windingTexture.repeat.set(1, 1.5);
  const windingMat = track(
    new MeshStandardMaterial({ map: windingTexture, roughness: 0.42, metalness: 0.05 }),
  );
  const winding = new Mesh(
    track(new CylinderGeometry(0.86, 0.86, 0.64, lite ? 40 : 72, 1, true)),
    windingMat,
  );
  spool.add(winding);

  const hub = new Mesh(
    track(new CylinderGeometry(0.28, 0.28, 0.82, 32)),
    track(new MeshStandardMaterial({ color: COLORS.metal, roughness: 0.3, metalness: 0.6 })),
  );
  spool.add(hub);

  // modrý akcentový pásek (refill páska)
  const strap = new Mesh(
    track(new TorusGeometry(0.875, 0.022, 8, lite ? 48 : 96)),
    track(new MeshStandardMaterial({ color: COLORS.accent, roughness: 0.4 })),
  );
  strap.rotation.x = Math.PI / 2;
  spool.add(strap);

  await yieldToMain();

  // --- Tisková podložka a tryska --------------------------------------------
  const plate = new Mesh(
    track(new CylinderGeometry(1.45, 1.45, 0.1, lite ? 48 : 96)),
    track(new MeshStandardMaterial({ color: COLORS.plate, roughness: 0.7 })),
  );
  plate.position.set(0.9, -0.05, 0);
  root.add(plate);

  const printGroup = new Group();
  printGroup.position.set(0.9, 0, 0);
  root.add(printGroup);

  const nozzle = new Group();
  const nozzleBody = new Mesh(
    track(new CylinderGeometry(0.16, 0.16, 0.34, 24)),
    track(new MeshStandardMaterial({ color: COLORS.dark, roughness: 0.4, metalness: 0.3 })),
  );
  nozzleBody.position.y = 0.32;
  const nozzleTip = new Mesh(
    track(new CylinderGeometry(0.09, 0.025, 0.16, 24)),
    track(
      new MeshStandardMaterial({ color: new Color('#c9a227'), roughness: 0.25, metalness: 0.8 }),
    ),
  );
  nozzleTip.position.y = 0.08;
  nozzle.add(nozzleBody, nozzleTip);
  printGroup.add(nozzle);

  // --- Tištěný model --------------------------------------------------------
  const turns = lite ? 26 : 44;
  const pointsPerTurn = lite ? 36 : 64;
  const printHeight = 2.05;
  const printPath = createPrintPath(turns, pointsPerTurn, printHeight);
  const tubularSegments = turns * pointsPerTurn;
  const radialSegments = lite ? 4 : 6;
  const layer = printHeight / turns;
  const printGeo = track(
    new TubeGeometry(printPath, tubularSegments, layer * 0.55, radialSegments, false),
  );
  const printMat = track(
    new MeshStandardMaterial({ color: COLORS.brand, roughness: 0.38, metalness: 0.02 }),
  );
  const printed = new Mesh(printGeo, printMat);
  printGroup.add(printed);
  const indicesPerSegment = radialSegments * 6;

  await yieldToMain();

  // --- Vlákno z cívky k trysce (přestavuje se každý snímek) ------------------
  const strandMat = track(new MeshStandardMaterial({ color: COLORS.brand, roughness: 0.35 }));
  let strandGeo: TubeGeometry | undefined;
  const strand = new Mesh(undefined, strandMat);
  root.add(strand);

  const spoolExit = new Vector3();
  const nozzleTop = new Vector3();
  const tmp = new Vector3();

  const updateStrand = (time: number) => {
    // bod odvíjení na obvodu návinu
    tmp.set(0.86, 0, 0);
    winding.localToWorld(spoolExit.copy(tmp));
    root.worldToLocal(spoolExit);
    nozzle.localToWorld(nozzleTop.set(0, 0.5, 0));
    root.worldToLocal(nozzleTop);

    const mid = spoolExit.clone().lerp(nozzleTop, 0.5);
    mid.y += 0.9 + Math.sin(time * 1.3) * 0.06;
    const mid2 = nozzleTop.clone();
    mid2.y += 0.75;
    const curve = new CatmullRomCurve3([spoolExit, mid, mid2, nozzleTop]);
    strandGeo?.dispose();
    strandGeo = new TubeGeometry(curve, lite ? 24 : 48, 0.03, 6, false);
    strand.geometry = strandGeo;
  };

  // --- Interakce -------------------------------------------------------------
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0, scroll: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const scrollProgress = () => {
    const rect = container.getBoundingClientRect();
    const total = rect.height || 1;
    return Math.min(Math.max(-rect.top / total, 0), 1);
  };

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < 520 ? 38 : 32;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  // shadery se přeloží asynchronně (KHR_parallel_shader_compile), bez blokování stránky
  updateStrand(0);
  await renderer.compileAsync(scene, camera);

  // --- Smyčka ----------------------------------------------------------------
  let running = false;
  let visible = true;
  let frame = 0;
  let readyFired = false;
  const start = performance.now();

  const render = (now: number) => {
    const time = (now - start) / 1000;
    smooth.x += (pointer.x - smooth.x) * 0.05;
    smooth.y += (pointer.y - smooth.y) * 0.05;
    smooth.scroll += (scrollProgress() - smooth.scroll) * 0.12;

    // tisk: úvodní „rozjezd“ v čase + pokračování scrollem
    const intro = Math.min(time / 7, 1) * 0.45;
    const progress = Math.min(0.06 + intro + smooth.scroll * 0.55, 1);
    const segments = Math.max(1, Math.floor(progress * tubularSegments));
    printGeo.setDrawRange(0, segments * indicesPerSegment);

    // tryska na konci vytištěné dráhy
    printPath.getPointAt(Math.min(segments / tubularSegments, 1), tmp);
    nozzle.position.set(tmp.x, tmp.y + layer * 0.5, tmp.z);

    // odvíjení: cívka se točí podle délky vytištěného vlákna + jemně v čase
    spool.rotation.y = progress * Math.PI * 10 + time * 0.25;
    windingTexture.offset.y = -progress * 4;

    updateStrand(time);

    // natočení myší + scroll: scéna odjíždí nahoru do další sekce
    root.rotation.y = -0.35 + smooth.x * 0.25 + time * 0.04;
    root.rotation.x = smooth.y * 0.08;
    root.position.y = smooth.scroll * 1.6;
    camera.position.z = 9.2 + smooth.scroll * 1.5;

    renderer.render(scene, camera);
    if (!readyFired) {
      readyFired = true;
      onReady?.();
    }
  };

  const loop = (now: number) => {
    if (!running) return;
    render(now);
    frame = requestAnimationFrame(loop);
  };

  const setRunning = (value: boolean) => {
    if (value === running) return;
    running = value;
    if (running) frame = requestAnimationFrame(loop);
    else cancelAnimationFrame(frame);
  };

  const sync = () => setRunning(visible && document.visibilityState === 'visible');

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    sync();
  });
  intersection.observe(container);
  document.addEventListener('visibilitychange', sync);
  sync();

  return () => {
    setRunning(false);
    intersection.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('pointermove', onPointerMove);
    strandGeo?.dispose();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
  };
}
