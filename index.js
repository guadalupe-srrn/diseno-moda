document.addEventListener('DOMContentLoaded', () => {
  // Estado Completo del Vestido y Accesorio
  const state = {
    event: 'casamiento',
    silhouette: 'princesa',
    length: 'cola',
    fabric: 'saten',
    colorHex: '#FFFFFF',
    colorName: 'Blanco Óptico',
    veil: 'none',
    rhinestones: false,
    laceOverlay: false,
    belt: false
  };

  // Variables 3D
  let scene, camera, renderer, controls;
  let dressGroup, skirtMesh, corsetMesh, veilMesh, beltMesh, rhinestonesMesh, laceMesh;
  let dressMaterial, veilMaterial;

  init3D();
  updateSummary();

  function init3D() {
    const container = document.getElementById('canvas-3d-container');
    const width = container.clientWidth;
    const height = container.clientHeight;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 1000);
    camera.position.set(0, 1.4, 4.8);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2.5;
    controls.maxDistance = 6.5;

    // Luces de Atelier
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xfffdfa, 0.9);
    mainLight.position.set(5, 12, 7);
    scene.add(mainLight);

    const backLight = new THREE.DirectionalLight(0xffffff, 0.4);
    backLight.position.set(-5, 5, -6);
    scene.add(backLight);

    dressGroup = new THREE.Group();
    scene.add(dressGroup);

    // Material del Vestido
    dressMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(state.colorHex),
      roughness: 0.2,
      metalness: 0.1
    });

    // Material del Velo (Transparente)
    veilMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });

    createCroquisMannequin();
    rebuildDress();

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
  }

  // --- Maniquí Estilizado Tipo Boceto de Moda ---
  function createCroquisMannequin() {
    const mannequinMat = new THREE.MeshStandardMaterial({
      color: 0xf5ebd9,
      roughness: 0.7
    });

    // Pecho / Busto Esbelta
    const bustGeo = new THREE.CylinderGeometry(0.24, 0.17, 0.65, 24);
    const bust = new THREE.Mesh(bustGeo, mannequinMat);
    bust.position.y = 1.4;
    dressGroup.add(bust);

    // Cadera / Cintura Alta
    const hipsGeo = new THREE.CylinderGeometry(0.17, 0.22, 0.4, 24);
    const hips = new THREE.Mesh(hipsGeo, mannequinMat);
    hips.position.y = 0.95;
    dressGroup.add(hips);

    // Cuello Estilizado de Alta Costura
    const neckGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.35, 16);
    const neck = new THREE.Mesh(neckGeo, mannequinMat);
    neck.position.y = 1.85;
    dressGroup.add(neck);

    // Cabeza de Boceto / Maniquí
    const headGeo = new THREE.SphereGeometry(0.12, 20, 20);
    headGeo.scale(0.75, 1.3, 0.75);
    const head = new THREE.Mesh(headGeo, mannequinMat);
    head.position.y = 2.15;
    dressGroup.add(head);

    // Base del Atelier
    const standGeo = new THREE.CylinderGeometry(0.025, 0.025, 2.2, 12);
    const standMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const stand = new THREE.Mesh(standGeo, standMat);
    stand.position.y = 0.6;
    dressGroup.add(stand);

    const baseGeo = new THREE.CylinderGeometry(0.45, 0.5, 0.04, 32);
    const base = new THREE.Mesh(baseGeo, standMat);
    base.position.y = -0.5;
    dressGroup.add(base);
  }

  // --- Construcción del Vestido + Accesorios ---
  function rebuildDress() {
    if (skirtMesh) dressGroup.remove(skirtMesh);
    if (corsetMesh) dressGroup.remove(corsetMesh);
    if (veilMesh) dressGroup.remove(veilMesh);
    if (beltMesh) dressGroup.remove(beltMesh);
    if (rhinestonesMesh) dressGroup.remove(rhinestonesMesh);
    if (laceMesh) dressGroup.remove(laceMesh);

    // 1. LARGO DE FALDA Y COLA
    let skirtHeight = 1.35;
    let skirtPosY = 0.42;

    if (state.length === 'midi') {
      skirtHeight = 0.85;
      skirtPosY = 0.67;
    } else if (state.length === 'corto') {
      skirtHeight = 0.55;
      skirtPosY = 0.82;
    }

    // 2. GEOMETRÍA DE LA FALDA
    let topR = 0.18;
    let bottomR = 0.75;

    if (state.silhouette === 'princesa') bottomR = 1.25;
    if (state.silhouette === 'sirena') bottomR = 0.48;
    if (state.silhouette === 'recto') bottomR = 0.3;

    const skirtGeo = new THREE.CylinderGeometry(topR, bottomR, skirtHeight, 32, 1, true);
    skirtMesh = new THREE.Mesh(skirtGeo, dressMaterial);
    skirtMesh.position.y = skirtPosY;
    dressGroup.add(skirtMesh);

    // Añadir Cola si está seleccionada
    if (state.length === 'cola') {
      const trainGeo = new THREE.ConeGeometry(bottomR * 1.1, 0.9, 24, 1, true);
      const trainMesh = new THREE.Mesh(trainGeo, dressMaterial);
      trainMesh.rotation.x = 0.5;
      trainMesh.position.set(0, -0.2, -0.4);
      skirtMesh.add(trainMesh);
    }

    // 3. CORPIÑO / ESCOTE
    const corsetGeo = new THREE.CylinderGeometry(0.245, 0.18, 0.48, 24);
    corsetMesh = new THREE.Mesh(corsetGeo, dressMaterial);
    corsetMesh.position.y = 1.38;
    dressGroup.add(corsetMesh);

    // 4. VELO DE NOVIA / QUINCE
    if (state.veil !== 'none') {
      const veilH = state.veil === 'largo' ? 2.2 : 0.9;
      const veilGeo = new THREE.CylinderGeometry(0.13, 0.6, veilH, 16, 1, true);
      veilMesh = new THREE.Mesh(veilGeo, veilMaterial);
      veilMesh.position.set(0, 2.1 - (veilH / 2), -0.1);
      dressGroup.add(veilMesh);
    }

    // 5. PEDRERÍA Y BRILLOS EN CORPIÑO
    if (state.rhinestones) {
      const rhGeo = new THREE.CylinderGeometry(0.25, 0.22, 0.25, 24);
      const rhMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.1,
        metalness: 0.9
      });
      rhinestonesMesh = new THREE.Mesh(rhGeo, rhMat);
      rhinestonesMesh.position.y = 1.48;
      dressGroup.add(rhinestonesMesh);
    }

    // 6. ENCAJE EN FALDA
    if (state.laceOverlay) {
      const laceGeo = new THREE.CylinderGeometry(topR + 0.01, bottomR + 0.02, skirtHeight, 32, 1, true);
      const laceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5,
        wireframe: true
      });
      laceMesh = new THREE.Mesh(laceGeo, laceMat);
      laceMesh.position.y = skirtPosY;
      dressGroup.add(laceMesh);
    }

    // 7. CINTO DE PEDRERÍA
    if (state.belt) {
      const beltGeo = new THREE.CylinderGeometry(0.185, 0.185, 0.05, 24);
      const beltMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.2, metalness: 0.8 });
      beltMesh = new THREE.Mesh(beltGeo, beltMat);
      beltMesh.position.y = 1.15;
      dressGroup.add(beltMesh);
    }

    updateMaterialProperties();
  }

  // --- Propiedades de Materiales ---
  function updateMaterialProperties() {
    dressMaterial.color.set(state.colorHex);

    if (state.fabric === 'saten') {
      dressMaterial.roughness = 0.18;
      dressMaterial.metalness = 0.1;
      dressMaterial.transparent = false;
      dressMaterial.opacity = 1.0;
    } else if (state.fabric === 'tul') {
      dressMaterial.roughness = 0.5;
      dressMaterial.metalness = 0.0;
      dressMaterial.transparent = true;
      dressMaterial.opacity = 0.75;
    } else if (state.fabric === 'encaje') {
      dressMaterial.roughness = 0.6;
      dressMaterial.metalness = 0.0;
      dressMaterial.transparent = false;
      dressMaterial.opacity = 1.0;
    } else if (state.fabric === 'mate') {
      dressMaterial.roughness = 0.85;
      dressMaterial.metalness = 0.0;
      dressMaterial.transparent = false;
      dressMaterial.opacity = 1.0;
    }
  }

  // --- Event Listeners ---
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const type = e.currentTarget.dataset.type;
      const value = e.currentTarget.dataset.value;

      document.querySelectorAll(`[data-type="${type}"]`).forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      state[type] = value;
      rebuildDress();
      updateSummary();
    });
  });

  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      state.colorHex = e.currentTarget.dataset.color;
      state.colorName = e.currentTarget.dataset.name;

      updateMaterialProperties();
      updateSummary();
    });
  });

  document.getElementById('toggle-rhinestones').addEventListener('change', (e) => {
    state.rhinestones = e.target.checked;
    rebuildDress();
    updateSummary();
  });

  document.getElementById('toggle-lace-overlays').addEventListener('change', (e) => {
    state.laceOverlay = e.target.checked;
    rebuildDress();
    updateSummary();
  });

  document.getElementById('toggle-belt').addEventListener('change', (e) => {
    state.belt = e.target.checked;
    rebuildDress();
    updateSummary();
  });

  function updateSummary() {
    const evento = state.event === 'casamiento' ? 'Novia' : (state.event === 'quince' ? '15 Años' : 'Fiesta/Gala');
    const silueta = state.silhouette.toUpperCase();
    const largo = state.length.toUpperCase();
    let apliques = [];

    if (state.veil !== 'none') apliques.push(`Velo ${state.veil}`);
    if (state.rhinestones) apliques.push('Pedrería');
    if (state.laceOverlay) apliques.push('Encaje');
    if (state.belt) apliques.push('Cinto Dorado');

    const apliquesTexto = apliques.length > 0 ? ` + ${apliques.join(', ')}` : '';

    document.getElementById('design-title').textContent = `Vestido para ${evento}`;
    document.getElementById('design-summary').textContent = 
      `Corte ${silueta} | Largo ${largo} | Tono: ${state.colorName}${apliquesTexto}`;
  }

  document.getElementById('btn-save').addEventListener('click', () => {
    alert(`¡Boceto guardado en amorch!\n\n${document.getElementById('design-title').textContent}\n${document.getElementById('design-summary').textContent}\n\nListo para presentar en tu cita con las diseñadoras.`);
  });
});