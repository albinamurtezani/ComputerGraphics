
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

// ==========================================
// CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.01,
  10000
)

camera.position.set(0, 4, 10)

// ==========================================
// RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  logarithmicDepthBuffer: true
})

renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

// ==========================================
// ORBIT CONTROLS
// ==========================================

const control = new OrbitControls(camera, renderer.domElement)
control.enableDamping = true

// ==========================================
// LIGHTS
// ==========================================

scene.add(new THREE.AmbientLight(0xffffff, 0.5))

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5)
directionalLight.position.set(5, 7, 4)
scene.add(directionalLight)

// GRID
scene.add(new THREE.GridHelper(40, 40))

// ==========================================
// 4 OBJECTS AT DIFFERENT DEPTHS
// ==========================================

const colors = [
  0xE8431C,
  0x1E40FF,
  0xF5C518,
  0x3ecf8e
]

for (let i = 0; i < 4; i++) {

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.MeshStandardMaterial({
      color: colors[i]
    })
  )

  cube.position.set(-3 + i * 2, 0.75, -i * 3)

  scene.add(cube)
}

// ==========================================
// TWO ALMOST OVERLAPPING PLANES
// ==========================================

const planeA = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({
    color: 0xff0000,
    side: THREE.DoubleSide
  })
)

const planeB = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({
    color: 0x0000ff,
    side: THREE.DoubleSide
  })
)

planeA.position.set(0, 3, -8)
planeB.position.set(0, 3, -8.001)

scene.add(planeA, planeB)

// ==========================================
// DEPTH MATERIAL
// ==========================================

const depthMaterial = new THREE.MeshDepthMaterial()

scene.overrideMaterial = depthMaterial

// ==========================================
// GUI SETTINGS
// ==========================================

const settings = {
  near: camera.near,
  far: camera.far,
  thellesia: true
}

// Update camera depth range
function applyPlanes() {

  camera.near = settings.near
  camera.far = settings.far

  camera.updateProjectionMatrix()
}

// ==========================================
// GUI
// ==========================================

const gui = new GUI()

// Enable / Disable depth visualization
gui.add(settings, 'thellesia')
  .name('Modaliteti i thellesise')
  .onChange((value) => {

    scene.overrideMaterial = value ? depthMaterial : null

  })

// Near clipping plane
gui.add(settings, 'near', 0.01, 5, 0.01)
  .name('Near')
  .onChange(applyPlanes)

// Far clipping plane
gui.add(settings, 'far', 20, 10000, 10)
  .name('Far')
  .onChange(applyPlanes)

// ==========================================
// ANIMATION
// ==========================================

function animate() {

  requestAnimationFrame(animate)

  control.update()

  renderer.render(scene, camera)

}

animate()

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener('resize', () => {

  camera.aspect = window.innerWidth / window.innerHeight

  camera.updateProjectionMatrix()

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  )

})
