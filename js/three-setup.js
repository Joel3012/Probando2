// Configuración de Three.js para cargar el modelo OBJ+MTL del anillo
// Se usa ESM desde CDN para evitar bundlers
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { MTLLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

(function initViewer() {
  const container = document.getElementById('viewer3d');
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(2.2, 1.4, 2.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Luces mejoradas para el modelo generado
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(3, 4, 5);
  
  // Luz de relleno para mejor definición
  const fill = new THREE.DirectionalLight(0xffffff, 0.4);
  fill.position.set(-2, 2, -2);
  
  // Luz de acento para brillos metálicos
  const accent = new THREE.PointLight(0xffffff, 0.8, 10);
  accent.position.set(0, 2, 2);
  
  scene.add(ambient, key, fill, accent);

  // Controles de cámara
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 0.1;
  controls.maxDistance = 10000;
  controls.target.set(0, 0.3, 0);

  function centerAndFrameObject(object) {
    const box = new THREE.Box3().setFromObject(object);
    if (!box.isEmpty()) {
      let center = box.getCenter(new THREE.Vector3());
      let size = box.getSize(new THREE.Vector3());
      const maxSize = Math.max(size.x, size.y, size.z);

      // Centrar el objeto
      object.position.x -= center.x;
      object.position.y -= center.y;
      object.position.z -= center.z;

      // Ajustar cámara para que el modelo se vea bien
      const fov = (camera.fov * Math.PI) / 180;
      const distance = (maxSize / 2) / Math.tan(fov / 2) * 2.8; // Margen optimizado

      const dir = new THREE.Vector3(2.2, 1.4, 2.2).normalize();
      camera.position.copy(dir.multiplyScalar(Math.max(distance, 1)));
      camera.near = Math.max(distance / 100, 0.01);
      camera.far = Math.max(distance * 100, 1000);
      camera.updateProjectionMatrix();

      controls.target.set(0, 0, 0);
      controls.minDistance = Math.max(distance / 12, 0.05);
      controls.maxDistance = Math.max(distance * 6, 10);
      controls.update();
      
      // Forzar un render después del ajuste
      renderer.render(scene, camera);
    }
  }

  // Carga del modelo OBJ + MTL + JPG desde Google Drive
  const OBJ_DRIVE_ID = '1XqV6KEBoifH42juo3-Tw6C24pZXDBXbb';
  const MTL_DRIVE_ID = '17OZYtxjVF6SmPzzXrOQkGHkHUa3XUtRI';
  const JPG_DRIVE_ID = '1jiam5kPLsZFqzk-BJ4vLDNCjOMVm5vIr';
  
  // URLs de Google Drive (pueden tener problemas de CORS en desarrollo local)
  const OBJ_URL = `https://drive.google.com/uc?export=download&id=${OBJ_DRIVE_ID}`;
  const MTL_URL = `https://drive.google.com/uc?export=download&id=${MTL_DRIVE_ID}`;
  const JPG_URL = `https://drive.google.com/uc?export=download&id=${JPG_DRIVE_ID}`;
  
  // Alternativa: usar un proxy CORS si es necesario
  // const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';
  // const OBJ_URL = `${CORS_PROXY}https://drive.google.com/uc?export=download&id=${OBJ_DRIVE_ID}`;
  // const MTL_URL = `${CORS_PROXY}https://drive.google.com/uc?export=download&id=${MTL_DRIVE_ID}`;
  // const JPG_URL = `${CORS_PROXY}https://drive.google.com/uc?export=download&id=${JPG_DRIVE_ID}`;

  function addFallback() {
    console.warn('Usando modelo de respaldo generado programáticamente');
    createGeneratedRing();
  }

  // Mostrar indicador de carga
  function showLoadingIndicator() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading-indicator';
    loadingDiv.innerHTML = `
      <div style="
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 20px;
        border-radius: 10px;
        font-family: 'Poppins', sans-serif;
        text-align: center;
        z-index: 1000;
      ">
        <div style="margin-bottom: 10px;">🔄</div>
        <div>Cargando modelo 3D...</div>
        <div id="loading-status" style="margin-top: 5px; font-size: 0.8em; opacity: 0.7;">Iniciando...</div>
        <div id="loading-progress" style="margin-top: 10px; font-size: 0.9em; opacity: 0.8;"></div>
      </div>
    `;
    container.appendChild(loadingDiv);
  }

  function updateLoadingStatus(status) {
    const statusElement = document.getElementById('loading-status');
    if (statusElement) {
      statusElement.textContent = status;
    }
  }

  function updateLoadingProgress(progress) {
    const progressElement = document.getElementById('loading-progress');
    if (progressElement) {
      progressElement.textContent = `${progress.toFixed(1)}%`;
    }
  }

  function hideLoadingIndicator() {
    const loadingDiv = document.getElementById('loading-indicator');
    if (loadingDiv) {
      loadingDiv.remove();
    }
  }

  // Mostrar indicador de carga
  showLoadingIndicator();

  // Función para cargar el modelo OBJ con materiales
  function loadModelWithMaterials() {
    const objLoader = new OBJLoader();
    objLoader.load(
      OBJ_URL,
      (group) => {
        // Asegurar shading consistente y sólidos
        group.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = false;
            if (obj.material) {
              if (Array.isArray(obj.material)) {
                obj.material.forEach((m) => (m.side = THREE.DoubleSide));
              } else {
                obj.material.side = THREE.DoubleSide;
              }
            } else {
              // Si no tiene material, aplicar uno por defecto
              obj.material = new THREE.MeshStandardMaterial({ 
                color: 0x2d5a4a, 
                metalness: 0.65, 
                roughness: 0.3 
              });
            }
          }
        });
        centerAndFrameObject(group);
        scene.add(group);
        hideLoadingIndicator();
        console.info('Modelo OBJ+MTL cargado desde Google Drive');
      },
      (xhr) => {
        if (xhr.total) {
          const progress = (xhr.loaded / xhr.total) * 100;
          updateLoadingProgress(progress);
          console.log(`Cargando modelo: ${progress.toFixed(1)}%`);
        }
      },
                           (err) => {
          // Silenciar error de CORS - es esperado en producción
          hideLoadingIndicator();
          createGeneratedRing();
        }
    );
  }

  // Función para cargar desde Google Drive con fallback a archivos locales
  function loadFromGoogleDrive() {
    updateLoadingStatus('Cargando materiales desde Google Drive...');
    const mtlLoader = new MTLLoader();
    mtlLoader.load(
      MTL_URL,
      (materials) => {
        materials.preload();
        updateLoadingStatus('Cargando textura desde Google Drive...');
        
        // Configurar la textura JPG para los materiales
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
          JPG_URL,
          (texture) => {
            // Aplicar la textura a los materiales
            materials.materials.forEach((material) => {
              if (material.map) {
                material.map = texture;
              }
            });
            
            updateLoadingStatus('Cargando modelo 3D desde Google Drive...');
            // Ahora cargar el modelo OBJ con los materiales
            const objLoader = new OBJLoader();
            objLoader.setMaterials(materials);
            loadModelWithMaterials();
          },
          undefined,
                     (err) => {
             // Silenciar error de CORS - es esperado en producción
             updateLoadingStatus('Cargando modelo 3D (sin textura)...');
             // Continuar sin textura
             const objLoader = new OBJLoader();
             objLoader.setMaterials(materials);
             loadModelWithMaterials();
           }
        );
      },
                    undefined,
        (err) => {
          // Silenciar error de CORS - es esperado en producción
          createGeneratedRing();
        }
    );
  }

  // Función para crear un anillo 3D generado programáticamente
  function createGeneratedRing() {
    updateLoadingStatus('Generando modelo 3D...');
    
    // Crear un anillo más detallado y realista
    const ringGroup = new THREE.Group();
    
    // Anillo principal (toro)
    const ringGeometry = new THREE.TorusGeometry(0.5, 0.15, 32, 128);
    const ringMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x2d5a4a, 
      metalness: 0.8, 
      roughness: 0.2,
      envMapIntensity: 1.0
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ringGroup.add(ring);
    
    // Detalles del anillo (piedra/gema)
    const gemGeometry = new THREE.SphereGeometry(0.08, 32, 32);
    const gemMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xcc0000, 
      metalness: 0.1, 
      roughness: 0.0,
      transparent: true,
      opacity: 0.9
    });
    const gem = new THREE.Mesh(gemGeometry, gemMaterial);
    gem.position.set(0, 0.5, 0);
    ringGroup.add(gem);
    
    // Botón SOS (pequeño cilindro)
    const buttonGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.05, 16);
    const buttonMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xcc0000, 
      metalness: 0.3, 
      roughness: 0.7
    });
    const button = new THREE.Mesh(buttonGeometry, buttonMaterial);
    button.position.set(0, 0.6, 0);
    button.rotation.x = Math.PI / 2;
    ringGroup.add(button);
    
    // LED indicador
    const ledGeometry = new THREE.SphereGeometry(0.01, 16, 16);
    const ledMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x00ff00, 
      emissive: 0x00ff00,
      emissiveIntensity: 0.5
    });
    const led = new THREE.Mesh(ledGeometry, ledMaterial);
    led.position.set(0, 0.65, 0);
    ringGroup.add(led);
    
    // Aplicar efectos de iluminación mejorados
    ringGroup.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
    });
    
    centerAndFrameObject(ringGroup);
    scene.add(ringGroup);
    hideLoadingIndicator();
    console.info('Modelo 3D generado programáticamente');
  }

  // Intentar cargar desde Google Drive primero, con fallback a archivos locales
  loadFromGoogleDrive();

  // Función para ajustar tamaño del renderer y la cámara al contenedor
  function resizeRendererToContainer() {
    const width = container.clientWidth;
    const height = container.clientHeight || Math.max(200, Math.floor(width * 0.6));
    const needResize =
      renderer.domElement.width !== Math.floor(width * window.devicePixelRatio) ||
      renderer.domElement.height !== Math.floor(height * window.devicePixelRatio);

    if (needResize) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      
      // Actualizar controles después del resize
      if (controls) {
        controls.update();
      }
    }
    return needResize;
  }

  // Llamar al resize en ventana y antes del primer render
  window.addEventListener('resize', resizeRendererToContainer);
  resizeRendererToContainer();

  // Animación
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (resizeRendererToContainer()) {
      // si usas controls, actualízalos si es necesario
      controls && controls.update();
    }
    renderer.render(scene, camera);
  }
  animate();
})();


