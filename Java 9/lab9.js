
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

// CAMERA
const camera = new THREE.PerspectiveCamera(
    55, innerWidth / innerHeight, 0.1, 100
)
camera.position.set(7, 6, 10)

// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

// ORBIT CONTROLS
const control = new OrbitControls(camera, renderer.domElement)
control.enableDamping = true

// ==========================================
// GROUND
// ==========================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
        color: 0x453e3e,
        side: THREE.DoubleSide
    })
)

ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

// ==========================================
// MAIN OBJECTS
// ==========================================

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({
        color: 0x4dbbc7,
        roughness: 0.35
    })
)

sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({
        color: 0xe067d4,
        roughness: 0.5
    })
)

cube.castShadow = true
cube.position.set(0, 1.3, 1)

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({
        color: 0xdce067,
        roughness: 0.4
    })
)

torus.castShadow = true
torus.position.set(3, 1.5, 0)

scene.add(sphere, cube, torus)

// ==========================================
// LIGHTS
// ==========================================

// Ambient Light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

// Directional Light
const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(6, 9, 5)
directionalLight.castShadow = true
directionalLight.shadow.bias = -0.0005
directionalLight.shadow.mapSize.set(2048, 2048)
scene.add(directionalLight)

// Point Light
const pointLight = new THREE.PointLight(0xff0000, 50)
pointLight.position.set(-4, 4, 4)
scene.add(pointLight)

// Point Light Helper
const pointHelper = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 8),
    new THREE.MeshBasicMaterial({ color: 0xde8619 })
)

pointHelper.position.copy(pointLight.position)
scene.add(pointHelper)

// ==========================================
// MATERIAL COMPARISON
// ==========================================

const geo = new THREE.SphereGeometry(1, 24, 16)

// Flat Shading
const flatSphere = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
        color: 0x2f9644,
        flatShading: true
    })
)

flatSphere.castShadow = true
flatSphere.position.set(-3, 1, 4)

// Lambert Material
const lambertSphere = new THREE.Mesh(
    geo,
    new THREE.MeshLambertMaterial({
        color: 0x2f9644
    })
)

lambertSphere.castShadow = true
lambertSphere.position.set(0, 1, 4)

// Phong Material
const phongSphere = new THREE.Mesh(
    geo,
    new THREE.MeshPhongMaterial({
        color: 0x2f9644,
        specular: 0xffffff,
        shininess: 60
    })
)

phongSphere.castShadow = true
phongSphere.position.set(3, 1, 4)

scene.add(flatSphere, lambertSphere, phongSphere)

// ==========================================
// SPOT LIGHT
// ==========================================

const spot = new THREE.SpotLight(0x0000ff, 100)

spot.position.set(-6, 8, -4)
spot.angle = Math.PI / 6
spot.penumbra = 0.2
spot.castShadow = true
spot.shadow.mapSize.set(1024, 1024)
spot.shadow.bias = -0.0005

scene.add(spot)
scene.add(spot.target)

// CAMERA HELPER
const spotHelper = new THREE.CameraHelper(spot.shadow.camera)
scene.add(spotHelper)

// ==========================================
// GUI CONTROLS
// ==========================================

const gui = new GUI()

// Ambient Light controls
const ambientFolder = gui.addFolder('Ambient Light')

ambientFolder.add(ambientLight, 'intensity', 0, 3, 0.1)
    .name('Intensity')

// Directional Light controls
const directionalFolder = gui.addFolder('Directional Light')

directionalFolder.add(directionalLight, 'intensity', 0, 5, 0.1)
    .name('Intensity')

directionalFolder.add(directionalLight.position, 'x', -15, 15, 0.5)
    .name('Position X')

directionalFolder.add(directionalLight.position, 'y', 0, 20, 0.5)
    .name('Position Y')

directionalFolder.add(directionalLight.position, 'z', -15, 15, 0.5)
    .name('Position Z')

directionalFolder.add(directionalLight.shadow, 'bias', -0.005, 0.005, 0.0001)
    .name('Shadow Bias')

// Point Light controls
const pointFolder = gui.addFolder('Point Light')

pointFolder.add(pointLight, 'intensity', 0, 100, 1)
    .name('Intensity')

pointFolder.add(pointLight.position, 'x', -15, 15, 0.5)
    .name('Position X')
    .onChange(() => pointHelper.position.copy(pointLight.position))

pointFolder.add(pointLight.position, 'y', 0, 15, 0.5)
    .name('Position Y')
    .onChange(() => pointHelper.position.copy(pointLight.position))

pointFolder.add(pointLight.position, 'z', -15, 15, 0.5)
    .name('Position Z')
    .onChange(() => pointHelper.position.copy(pointLight.position))

// Spot Light controls
const spotFolder = gui.addFolder('Spot Light')

spotFolder.add(spot, 'intensity', 0, 200, 1)
    .name('Intensity')

spotFolder.add(spot.position, 'x', -15, 15, 0.5)
    .name('Position X')

spotFolder.add(spot.position, 'y', 0, 20, 0.5)
    .name('Position Y')

spotFolder.add(spot.position, 'z', -15, 15, 0.5)
    .name('Position Z')

spotFolder.add(spot, 'angle', 0.05, Math.PI / 2, 0.01)
    .name('Cone Angle')

spotFolder.add(spot, 'penumbra', 0, 1, 0.05)
    .name('Penumbra')

spotFolder.add(spot.shadow, 'bias', -0.005, 0.005, 0.0001)
    .name('Shadow Bias')

// ==========================================
// ANIMATION
// ==========================================

function animate() {
    requestAnimationFrame(animate)

    control.update()
    spotHelper.update()

    renderer.render(scene, camera)
}

animate()

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()

    renderer.setSize(innerWidth, innerHeight)
})
