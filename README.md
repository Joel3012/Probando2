# EcuSeguro

Sitio web informativo del proyecto EcuSeguro: anillo inteligente y plataforma comunitaria para mejorar la seguridad ciudadana en Ecuador.

## Estructura final

```
P3Practica2RomeroJhonny/
├── assets/
│   ├── images/
│   │   ├── app1.svg
│   │   ├── app2.svg
│   │   └── app3.svg
│   └── models/
│       └── anillo.glb
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── three-setup.js
├── contacto.html
├── emprendimiento.html
├── index.html
├── presentacion.html
└── README.md
```

## Requisitos

- Navegador moderno.

## Ejecutar en local

- Opción simple: abrir `index.html` con doble clic.
- Recomendado si hay problemas de CORS con GLB: servir carpeta con un servidor estático.
  - Python 3: `python -m http.server 5173` y abrir `http://localhost:5173`
  - Node.js: `npx serve -l 5173` y abrir `http://localhost:5173`

## Despliegue

- Vercel (estático):
  1. Crear proyecto nuevo e importar esta carpeta.
  2. Framework: Other. Build Command: (vacío). Output Directory: `/`.
  3. Deploy. Verifica que `assets/models/anillo.glb` esté presente.

- InfinityFree:
  1. Crear cuenta/dominio.
  2. Subir el contenido de esta carpeta al directorio `htdocs`.

## Cumplimiento 3P

- Secciones: Presentación, Emprendimiento, Contacto.
- Navegación responsive y clara.
- Visor 3D con Three.js (rotación y zoom) cargando `assets/models/anillo.glb`.
- Diseño con buena jerarquía, contraste y tipografías.
- Optimización: imágenes ligeras y carga del GLB centrada.

## Créditos

- Equipo: EcuSeguro (nombres del grupo).
- Tecnologías: HTML5, CSS3, JavaScript, Three.js.
