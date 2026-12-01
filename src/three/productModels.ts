import * as THREE from 'three';
import type { ProductId } from '../data/products';
import { loadScreenshotTexture } from './screenTextures';

export interface ProductTabletRig {
  id: ProductId;
  orderIndex: number;
  root: THREE.Group;
  floatGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  screenMaterial: THREE.MeshStandardMaterial;
  baseScreenTexture: THREE.Texture;
  textures: THREE.Texture[];
  lastY: number;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Generates a rounded-corner display plane with normalized planar UV coordinates [0..1]
 * so the real app screenshot maps cleanly inside the iPad-style curved display bezel.
 */
function createRoundedScreenGeometry(
  width: number,
  height: number,
  radius: number
): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ShapeGeometry(shape, 18);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uvs[i * 2] = (px + width / 2) / width;
    uvs[i * 2 + 1] = (py + height / 2) / height;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function createAntiGlareScreenMaterial(tex: THREE.Texture): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.86,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.03,
  });
}

/**
 * Sleek iPad Pro-inspired machined aluminum unibody floating tablet
 * with generously curved corners, slim chamfered edge, rounded display, and stylus detail.
 */
export function buildTabletRig(
  id: ProductId,
  orderIndex: number,
  screenshotUrl: string,
  accentHex: string,
  anisotropy: number
): ProductTabletRig {
  const root = new THREE.Group();
  const floatGroup = new THREE.Group();
  root.add(floatGroup);

  const textures: THREE.Texture[] = [];

  const bodyW = 2.04;
  const bodyH = 1.32;
  const bodyDepth = 0.032;
  const cornerRadius = 0.095;

  // Natural Titanium / Space Gray anodized aluminum shell
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x737d8c,
    roughness: 0.34,
    metalness: 0.82,
    envMapIntensity: 0.48,
  });

  const darkRimMat = new THREE.MeshStandardMaterial({
    color: 0x1b2029,
    roughness: 0.45,
    metalness: 0.65,
    envMapIntensity: 0.32,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x06080d,
    roughness: 0.72,
    metalness: 0.05,
    envMapIntensity: 0.08,
  });

  // 1. Machined Rounded Aluminum Chassis with smooth beveled chamfers
  const chassisShape = createRoundedRectShape(bodyW, bodyH, cornerRadius);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: bodyDepth,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.011,
    bevelSegments: 6,
    curveSegments: 20,
  });
  chassisGeo.center();
  const chassis = new THREE.Mesh(chassisGeo, titaniumMat);
  floatGroup.add(chassis);

  // 2. Precision dark anodized display gasket separating metal body from glass front
  const gasketShape = createRoundedRectShape(bodyW - 0.018, bodyH - 0.018, cornerRadius - 0.008);
  const gasketGeo = new THREE.ExtrudeGeometry(gasketShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 3,
    curveSegments: 16,
  });
  gasketGeo.center();
  const gasket = new THREE.Mesh(gasketGeo, darkRimMat);
  gasket.position.z = bodyDepth * 0.5 + 0.008;
  floatGroup.add(gasket);

  // 3. Uniform Slim Black Glass Bezel
  const bezelGeo = new THREE.ShapeGeometry(
    createRoundedRectShape(bodyW - 0.036, bodyH - 0.036, cornerRadius - 0.014),
    18
  );
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.z = bodyDepth * 0.5 + 0.0145;
  floatGroup.add(bezel);

  // 4. Rounded-Corner Anti-Glare Liquid Display showing authentic screenshot
  const screenTex = loadScreenshotTexture(screenshotUrl, anisotropy);
  textures.push(screenTex);
  const screenMat = createAntiGlareScreenMaterial(screenTex);
  const lcdGeo = createRoundedScreenGeometry(bodyW - 0.115, bodyH - 0.115, cornerRadius - 0.028);
  const lcd = new THREE.Mesh(lcdGeo, screenMat);
  lcd.position.z = bodyDepth * 0.5 + 0.0155;
  floatGroup.add(lcd);

  // 5. Top-edge magnetic Stylus (subtle product accent ring)
  const stylus = new THREE.Group();
  stylus.position.set(0.05, bodyH * 0.5 + 0.024, 0);

  const stylusBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 1.05, 20),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.35,
      metalness: 0.25,
      envMapIntensity: 0.28,
    })
  );
  stylusBody.rotation.z = Math.PI / 2;
  stylus.add(stylusBody);

  const stylusAccent = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0158, 0.0158, 0.035, 20),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex),
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );
  stylusAccent.rotation.z = Math.PI / 2;
  stylusAccent.position.x = 0.42;
  stylus.add(stylusAccent);

  const stylusTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.015, 0.065, 20),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 })
  );
  stylusTip.rotation.z = -Math.PI / 2;
  stylusTip.position.x = 0.555;
  stylus.add(stylusTip);

  floatGroup.add(stylus);

  // 6. Front landscape camera sensor lens dot
  const camDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.013, 20),
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.3,
      metalness: 0.6,
    })
  );
  camDot.position.set(0, bodyH * 0.5 - 0.037, bodyDepth * 0.5 + 0.0152);
  floatGroup.add(camDot);

  // 7. Side volume & power machined aluminum pills
  const sideBtnGeo = new THREE.BoxGeometry(0.08, 0.014, 0.016);
  const powerBtn = new THREE.Mesh(sideBtnGeo, titaniumMat);
  powerBtn.position.set(-0.72, bodyH * 0.5 + 0.011, 0);
  floatGroup.add(powerBtn);

  const volA = new THREE.Mesh(sideBtnGeo, titaniumMat);
  volA.position.set(-0.56, bodyH * 0.5 + 0.011, 0);
  floatGroup.add(volA);

  // 8. Invisible hit proxy on layer 1 for raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.16, bodyH + 0.18, 0.35),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.layers.set(1);
  hitProxy.userData.productId = id;
  root.add(hitProxy);

  return {
    id,
    orderIndex,
    root,
    floatGroup,
    hitProxy,
    screenMaterial: screenMat,
    baseScreenTexture: screenTex,
    textures,
    lastY: 0,
  };
}
