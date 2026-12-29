
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x222233)

const camera = new THREE.PerspectiveCamera(
  75, innerWidth / innerHeight, 0.1, 100
)
camera.position.set(0, 5, 9)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))

const sun = new THREE.DirectionalLight(0xffffff, 3)
sun.position.set(4, 6, 5)
scene.add(sun)

scene.add(new THREE.GridHelper(20, 20))

const control = new OrbitControls(camera, renderer.domElement)

const pickables = []

const colors = [
  0x00FFFF,
  0xFF00FF,
  0xFFA500,
  0x800080
]

// TODO 1: Different geometries
for (let i = 0; i < 4; i++) {
  let geometry

  if (i === 0) {
    geometry = new THREE.ConeGeometry(0.6, 1.2, 32)
  } else if (i === 1) {
    geometry = new THREE.SphereGeometry(0.6, 32, 16)
  } else if (i === 2) {
    geometry = new THREE.CylinderGeometry(0.5, 0.5, 1.2, 32)
  } else {
    geometry = new THREE.TorusGeometry(0.5, 0.2, 16, 50)
  }

  const material = new THREE.MeshStandardMaterial({
    color: colors[i],
    emissive: 0x000000
  })

  const mesh = new THREE.Mesh(geometry, material)

  mesh.name = 'Objekti' + (i + 1)
  mesh.position.set(-4 + i * 3, 0.5, 0)

  scene.add(mesh)
  pickables.push(mesh)
}

// Save original positions and scales
const startPositions = pickables.map(
  obj => obj.position.clone()
)

const startScales = pickables.map(
  obj => obj.scale.clone()
)

// Raycaster
const pointer = new THREE.Vector2()
const raycaster = new THREE.Raycaster()

function updatePointers(event) {
  const rect = renderer.domElement.getBoundingClientRect()

  const px = event.clientX - rect.left
  const py = event.clientY - rect.top

  pointer.x = (2 * px) / rect.width - 1
  pointer.y = 1 - (2 * py) / rect.height
}

let selected = null
let dragging = false

renderer.domElement.addEventListener('pointerdown', (event) => {
  updatePointers(event)

  raycaster.setFromCamera(pointer, camera)

  const hits = raycaster.intersectObjects(pickables)

  if (selected) {
    selected.material.emissive.setHex(0x000000)
  }

  selected = hits.length > 0 ? hits[0].object : null

  if (selected) {
    selected.material.emissive.setHex(0x882200)
    dragging = true
    control.enabled = false
  }
})

const plane = new THREE.Plane(
  new THREE.Vector3(0, 1, 0), 0
)

const intersect = new THREE.Vector3()

renderer.domElement.addEventListener('pointermove', (event) => {
  if (!dragging || !selected) return

  updatePointers(event)

  raycaster.setFromCamera(pointer, camera)

  if (raycaster.ray.intersectPlane(plane, intersect)) {
    selected.position.x = intersect.x
    selected.position.z = intersect.z
  }
})

renderer.domElement.addEventListener('pointerup', () => {
  dragging = false
  control.enabled = true
})

renderer.domElement.addEventListener('pointerleave', () => {
  dragging = false
  control.enabled = true
})

// GUI
const gui = new GUI()

// TODO 2: Reset position and scale
gui.add({
  reset() {
    for (let i = 0; i < pickables.length; i++) {
      pickables[i].position.copy(startPositions[i])
      pickables[i].scale.copy(startScales[i])
      pickables[i].material.emissive.setHex(0x000000)
    }

    selected = null
  }
}, 'reset').name('Rivendos Objektet')

// TODO 3: Background color
const settings = {
  backgroundColor: '#222233'
}

gui.addColor(settings, 'backgroundColor')
  .name('Ngjyra e Sfondit')
  .onChange((value) => {
    scene.background.set(value)
  })

// Animation loop
function loop() {
  requestAnimationFrame(loop)

  control.update()
  renderer.render(scene, camera)
}

loop()

// Responsive window
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()

  renderer.setSize(innerWidth, innerHeight)
})
