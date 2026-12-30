
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

// CAMERA
const width = innerWidth / 2

const camera = new THREE.PerspectiveCamera(
    55,
    width / innerHeight,
    0.1,
    100
)

camera.position.set(7, 6, 10)

THREE.ColorManagement.enabled = true

// ==========================================
// PAGE STYLE
// ==========================================

document.body.style.margin = '0'
document.body.style.display = 'flex'
document.body.style.overflow = 'hidden'

// ==========================================
// FIRST RENDERER - SRGB
// ==========================================

const renderersRGB = new THREE.WebGLRenderer({
    antialias: true
})

renderersRGB.setSize(width, innerHeight)
renderersRGB.shadowMap.enabled = true
renderersRGB.outputColorSpace = THREE.SRGBColorSpace

renderersRGB.toneMapping = THREE.ReinhardToneMapping
renderersRGB.toneMappingExposure = 5

document.body.appendChild(renderersRGB.domElement)

// ==========================================
// SECOND RENDERER - LINEAR SRGB
// ==========================================

const linearRenderer = new THREE.WebGLRenderer({
    antialias: true
})

linearRenderer.setSize(width, innerHeight)
linearRenderer.shadowMap.enabled = true
linearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace

linearRenderer.toneMapping = THREE.ACESFilmicToneMapping
linearRenderer.toneMappingExposure = 5

document.body.appendChild(linearRenderer.domElement)

// ==========================================
// ORBIT CONTROLS
// ==========================================

const control = new OrbitControls(camera, renderersRGB.domElement)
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
// OBJECTS
// ==========================================

// Sphere
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({
        color: 0xbb4d4d,
        roughness: 0.35
    })
)

sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

// Cube
const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({
        color: 0x60382f,
        roughness: 0.5
    })
)

cube.castShadow = true
cube.position.set(0, 1.3, 1)

// Torus Knot
const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({
        color: 0xe9e14b,
        roughness: 0.4
    })
)

torus.castShadow = true
torus.position.set(3, 1.5, 0)

scene.add(sphere, cube, torus)

// ==========================================
// TWO POINT LIGHTS - LIGHT ADDITION
// ==========================================

const light1 = new THREE.PointLight(0xffffff, 10)

light1.position.set(-2, 4, 2)

const light2 = new THREE.PointLight(0xffffff, 10)

light2.position.set(2, 4, 2)

scene.add(light1, light2)

// ==========================================
// HSV TO RGB CONVERSION
// ==========================================

function hsvToRGB(h, s, v) {

    const c = v * s
    const hp = h / 60

    const x = c * (1 - Math.abs((hp % 2) - 1))

    let r = 0
    let g = 0
    let b = 0

    if (hp < 1) {
        r = c
        g = x
    }
    else if (hp < 2) {
        r = x
        g = c
    }
    else if (hp < 3) {
        g = c
        b = x
    }
    else if (hp < 4) {
        g = x
        b = c
    }
    else if (hp < 5) {
        r = x
        b = c
    }
    else {
        r = c
        b = x
    }

    const m = v - c

    return {
        r: r + m,
        g: g + m,
        b: b + m
    }
}

// ==========================================
// GUI SETTINGS
// ==========================================

const settings = {

    // Color Management
    colorManagement: true,

    // Tone Mapping
    toneMapping: 'Reinhard',

    // Exposure
    exposure: 5,

    // HSV values
    H: 0,
    S: 1,
    V: 1,

    // Light intensities
    light1Intensity: 10,
    light2Intensity: 10
}

// ==========================================
// GUI
// ==========================================

const gui = new GUI()

// ------------------------------------------
// COLOR MANAGEMENT
// ------------------------------------------

const colorFolder = gui.addFolder('Color Management')

colorFolder.add(settings, 'colorManagement')
    .name('Color Management')
    .onChange((value) => {

        THREE.ColorManagement.enabled = value

        updateHSV()
    })

// ------------------------------------------
// TONE MAPPING
// ------------------------------------------

const toneFolder = gui.addFolder('Tone Mapping')

const toneOptions = {
    None: THREE.NoToneMapping,
    Reinhard: THREE.ReinhardToneMapping,
    ACESFilmic: THREE.ACESFilmicToneMapping
}

toneFolder.add(settings, 'toneMapping', Object.keys(toneOptions))
    .name('Tone Mapping')
    .onChange((value) => {

        renderersRGB.toneMapping = toneOptions[value]
        linearRenderer.toneMapping = toneOptions[value]

    })

// Exposure control
toneFolder.add(settings, 'exposure', 0.1, 10, 0.1)
    .name('Exposure')
    .onChange((value) => {

        renderersRGB.toneMappingExposure = value
        linearRenderer.toneMappingExposure = value

    })

// ------------------------------------------
// LIGHT CONTROLS
// ------------------------------------------

const lightFolder = gui.addFolder('Point Lights')

lightFolder.add(settings, 'light1Intensity', 0, 50, 1)
    .name('Light 1 Intensity')
    .onChange((value) => {

        light1.intensity = value

    })

lightFolder.add(settings, 'light2Intensity', 0, 50, 1)
    .name('Light 2 Intensity')
    .onChange((value) => {

        light2.intensity = value

    })

// ------------------------------------------
// HSV COLOR PICKER
// ------------------------------------------

const hsvFolder = gui.addFolder('HSV Color Picker')

function updateHSV() {

    const rgb = hsvToRGB(
        settings.H,
        settings.S,
        settings.V
    )

    sphere.material.color.setRGB(
        rgb.r,
        rgb.g,
        rgb.b,
        THREE.SRGBColorSpace
    )

}

// Hue
hsvFolder.add(settings, 'H', 0, 360, 1)
    .name('Hue')
    .onChange(updateHSV)

// Saturation
hsvFolder.add(settings, 'S', 0, 1, 0.01)
    .name('Saturation')
    .onChange(updateHSV)

// Value
hsvFolder.add(settings, 'V', 0, 1, 0.01)
    .name('Value')
    .onChange(updateHSV)

// ==========================================
// ANIMATION
// ==========================================

function animate() {

    requestAnimationFrame(animate)

    control.update()

    renderersRGB.render(scene, camera)

    linearRenderer.render(scene, camera)

}

animate()

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener('resize', () => {

    const newWidth = window.innerWidth / 2

    camera.aspect = newWidth / window.innerHeight

    camera.updateProjectionMatrix()

    renderersRGB.setSize(newWidth, window.innerHeight)

    linearRenderer.setSize(newWidth, window.innerHeight)

})
