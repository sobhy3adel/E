import * as THREE from 'three';

function finalizeTexture(tex: THREE.Texture, anisotropy: number): THREE.Texture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads a real screenshot image as an sRGB Three.js texture with mipmaps & anisotropy
 */
export function loadScreenshotTexture(
  url: string,
  anisotropy: number
): THREE.Texture {
  const loader = new THREE.TextureLoader();
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Soft feathered radial ambient-occlusion contact shadow for studio grounding
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 36, 256, 256, 250);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Satin dark photography studio floor pool (clean, zero cartoon grids)
 */
export function createStudioFloorTexture(anisotropy: number): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(512, 512, 60, 512, 512, 512);
  grad.addColorStop(0, '#161b26');
  grad.addColorStop(0.45, '#0f131c');
  grad.addColorStop(0.85, '#090c12');
  grad.addColorStop(1, '#090c12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy);
}

/**
 * High-res realistic chiclet keyboard + glass trackpad deck texture for the Laptop
 */
export function createKeyboardDeckTexture(anisotropy: number): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  // Space-gray anodized aluminum deck
  ctx.fillStyle = '#252b36';
  ctx.fillRect(0, 0, 1024, 680);

  // Recessed keyboard well
  ctx.fillStyle = '#181c24';
  ctx.beginPath();
  ctx.roundRect(76, 48, 872, 340, 18);
  ctx.fill();

  // Key rows
  const rowHeights = [34, 48, 48, 48, 48, 52];
  let curY = 66;
  rowHeights.forEach((rh, rIdx) => {
    const cols = rIdx === 0 ? 14 : rIdx === 5 ? 9 : 14;
    const totalW = 840;
    const gap = 8;
    let curX = 92;

    for (let c = 0; c < cols; c++) {
      let kw = (totalW - gap * (cols - 1)) / cols;
      if (rIdx === 5 && c === 4) {
        kw = 260;
      } else if (rIdx === 5) {
        kw = (totalW - 260 - gap * (cols - 1)) / (cols - 1);
      }

      ctx.fillStyle = '#0d1017';
      ctx.beginPath();
      ctx.roundRect(curX, curY, kw, rh, 6);
      ctx.fill();

      // Subtle keycap top highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();

      curX += kw + gap;
    }
    curY += rh + 8;
  });

  // Large precision glass trackpad
  ctx.fillStyle = '#202631';
  ctx.beginPath();
  ctx.roundRect(302, 418, 420, 224, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.stroke();

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy);
}

/**
 * Crisp realistic printed A4 Science Exam Model sheet texture
 */
export function createExamFolioCoverTexture(anisotropy: number): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 700;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 700);

  // Subtle paper grain border
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 664);

  // Header band
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(36, 36, 440, 74);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(36, 36, 10, 74);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Outfit, sans-serif';
  ctx.fillText('PPT SCIENCE EXAM · MODEL A', 60, 72);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px Outfit, sans-serif';
  ctx.fillText('Name: _______________________   Score: ___ / 30', 60, 96);

  // Clean question rows
  for (let i = 0; i < 6; i++) {
    const y = 148 + i * 82;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(42, y, 360 - (i % 2) * 50, 10);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(54, y + 22, 165, 8);
    ctx.fillRect(245, y + 22, 165, 8);
    ctx.fillRect(54, y + 40, 165, 8);
    ctx.fillRect(245, y + 40, 165, 8);
  }

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy);
}
