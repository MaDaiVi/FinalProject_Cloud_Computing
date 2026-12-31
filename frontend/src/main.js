import './style.css';
import { initDashboard } from './dashboard.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9d9e8);

const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);
camera.position.set(11, 9, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.querySelector('#app').appendChild(renderer.domElement);
initDashboard();

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.5, 0);
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 7;
controls.maxDistance = 25;


scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(5, 12, 8);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);


function createBox(name, width, height, depth, x, y, z, color) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.75
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);
    return mesh;
}

createBox('Floor', 12, 0.25, 9, 0, -0.125, 0, 0xc5b9a5);


createBox('Back wall', 12, 4, 0.2, 0, 2, -4.5, 0xe8edf2);


createBox('Left wall', 0.2, 4, 9, -6, 2, 0, 0xdce6ef);

createBox('Right wall', 0.2, 4, 9, 6, 2, 0, 0xdce6ef);

createBox('Teacher platform', 3, 0.25, 1.2, 0, 0.25, -3.5, 0x9cabb9);

createBox('Blackboard', 5, 1.5, 0.12, 0, 2.2, -4.32, 0x234b49);


createBox('Board frame', 5.2, 1.7, 0.08, 0, 2.2, -4.42, 0x795b3c);

function createDesk(x, z, index) {
    createBox(`Desk ${index}`, 1.5, 0.12, 0.85, x, 1.25, z, 0xc18b54);

    const legPositions = [
        [-0.62, -0.32],
        [0.62, -0.32],
        [-0.62, 0.32],
        [0.62, 0.32]
    ];

    legPositions.forEach(([dx, dz]) => {
        createBox(
            `Desk leg ${index}`,
            0.08, 1.15, 0.08,
            x + dx, 0.63, z + dz,
            0x555b62
        );
    });

    createBox(`Chair seat ${index}`, 0.85, 0.12, 0.65, x, 0.75, z + 1.1, 0x4d7895);
    createBox(`Chair back ${index}`, 0.85, 0.8, 0.1, x, 1.15, z + 1.42, 0x4d7895);
}

let deskIndex = 1;

for (const z of [-1.8, 0.4, 2.6]) {
    for (const x of [-2.5, 2.5]) {
        createDesk(x, z, deskIndex++);
    }
}

createBox('Teacher desk', 2.2, 0.15, 0.9, 0, 1, -2.5, 0x805b3c);
createBox('Teacher desk leg', 0.15, 0.9, 0.15, -0.85, 0.5, -2.5, 0x555b62);
createBox('Teacher desk leg', 0.15, 0.9, 0.15, 0.85, 0.5, -2.5, 0x555b62);

const lightGroup = new THREE.Group();
lightGroup.name = 'Classroom-Light-01';

const lampMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff4ce,
    emissive: 0xffe6a0,
    emissiveIntensity: 1.5
});

for (const x of [-3, 0, 3]) {
    const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.08, 0.5),
        lampMaterial
    );

    lamp.position.set(x, 3.8, 0);
    lightGroup.add(lamp);
}

scene.add(lightGroup);

const classroomLight = new THREE.PointLight(0xffe6b0, 35, 15);
classroomLight.position.set(0, 3.5, 0);
scene.add(classroomLight);

window.updateClassroomLight = function (power, brightness) {
    const isOn = power === 'ON';
    const level = Math.max(0, Math.min(100, Number(brightness ?? 70)));

    classroomLight.intensity = isOn
        ? 35 * (level / 100)
        : 0;

    lampMaterial.emissiveIntensity = isOn
        ? 1.5 * (level / 100)
        : 0;

    lampMaterial.color.set(isOn ? 0xfff4ce : 0x777777);
    lampMaterial.emissive.set(isOn ? 0xffe6a0 : 0x000000);
};

const acGroup = new THREE.Group();
acGroup.name = 'Classroom-AC-01';

const acMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5f7fa,
    roughness: 0.4,
    emissive: 0x000000
});

const acBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.55, 0.5),
    acMaterial
);

acBody.position.set(0, 3.15, -4.25);
acGroup.add(acBody);

const acVent = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.08, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x59636e })
);

acVent.position.set(0, 2.9, -4.15);
acGroup.add(acVent);

scene.add(acGroup);
// ############################################
const airflowCount = 36;

const airflowGeometry = new THREE.BufferGeometry();
const airflowPositions = new Float32Array(airflowCount * 3);

const airflowSpeeds = new Float32Array(airflowCount);

for (let i = 0; i < airflowCount; i++) {
    airflowPositions[i * 3] = (Math.random() - 0.5) * 1.7;
    airflowPositions[i * 3 + 1] = 2.55 + Math.random() * 0.5;
    airflowPositions[i * 3 + 2] = -3.95;

    airflowSpeeds[i] = 0.8 + Math.random() * 0.7;
}

airflowGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(airflowPositions, 3)
);

const airflowMaterial = new THREE.PointsMaterial({
    color: 0x67e8f9,
    size: 0.09,
    transparent: true,
    opacity: 0.8,
    depthWrite: false
});

const airflowParticles = new THREE.Points(
    airflowGeometry,
    airflowMaterial
);

airflowParticles.visible = false;
scene.add(airflowParticles);

let currentACMode = 'cool';
let airflowSpeed = 1;
let airflowParticleCount = 36;

function updateAirflowMode(power, mode) {
    const isOn = power === 'ON';
    currentACMode = mode || 'cool';

    if (!isOn) {
        airflowParticles.visible = false;
        return;
    }

    airflowParticles.visible = true;

    switch (currentACMode) {
        case 'cool':
            airflowMaterial.color.set(0x38bdf8);
            airflowMaterial.size = 0.10;
            airflowMaterial.opacity = 0.9;

            airflowSpeed = 1.8;
            airflowParticleCount = 36;
            break;

        case 'dry':
            airflowMaterial.color.set(0xc4b5fd);
            airflowMaterial.size = 0.075;
            airflowMaterial.opacity = 0.7;

            airflowSpeed = 0.65;
            airflowParticleCount = 20;
            break;

        case 'fan':
            airflowMaterial.color.set(0xffffff);
            airflowMaterial.size = 0.09;
            airflowMaterial.opacity = 0.95;

            airflowSpeed = 2.5;
            airflowParticleCount = 30;
            break;

        case 'auto':
            airflowMaterial.color.set(0x67e8f9);
            airflowMaterial.size = 0.09;
            airflowMaterial.opacity = 0.8;

            airflowSpeed = 1.4;
            airflowParticleCount = 32;
            break;

        default:
            airflowParticles.visible = false;
            return;
    }

    airflowGeometry.setDrawRange(0, airflowParticleCount);
}

function animateAirflow(deltaTime) {
    if (!airflowParticles.visible) return;

    const positions = airflowGeometry.attributes.position.array;
    const time = performance.now() * 0.001;

    for (let i = 0; i < airflowParticleCount; i++) {
        const index = i * 3;

        if (currentACMode === 'cool') {
            positions[index + 2] +=
                airflowSpeeds[i] * airflowSpeed * deltaTime;

            positions[index + 1] -=
                0.35 * airflowSpeed * deltaTime;

            positions[index] +=
                Math.sin(time * 2 + i) * 0.25 * deltaTime;

        } else if (currentACMode === 'dry') {
            positions[index + 2] +=
                airflowSpeeds[i] * airflowSpeed * deltaTime;

            positions[index + 1] -=
                0.65 * airflowSpeed * deltaTime;

            positions[index] +=
                Math.sin(time + i) * 0.12 * deltaTime;

        } else if (currentACMode === 'fan') {
            positions[index + 2] +=
                airflowSpeeds[i] * airflowSpeed * deltaTime;

            positions[index] +=
                Math.sin(time * 4 + i) * 0.7 * deltaTime;

            positions[index + 1] +=
                Math.cos(time * 3 + i) * 0.25 * deltaTime;

        } else {
            positions[index + 2] +=
                airflowSpeeds[i] * airflowSpeed * deltaTime;

            positions[index + 1] -=
                0.25 * airflowSpeed * deltaTime;
        }

        if (
            positions[index + 2] > 3.5 ||
            positions[index + 1] < 0.5 ||
            Math.abs(positions[index]) > 3
        ) {
            positions[index] = (Math.random() - 0.5) * 1.7;
            positions[index + 1] = 2.55 + Math.random() * 0.5;
            positions[index + 2] = -3.95;
        }
    }

    airflowGeometry.attributes.position.needsUpdate = true;
}
// ##########################################################

const acScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.18, 0.035),
    new THREE.MeshBasicMaterial({ color: 0x263b53 })
);

acScreen.position.set(0.65, 3.17, -3.98);
scene.add(acScreen);

const acTemperatureCanvas = document.createElement('canvas');
acTemperatureCanvas.width = 256;
acTemperatureCanvas.height = 128;

const acContext = acTemperatureCanvas.getContext('2d');

const acTemperatureTexture = new THREE.CanvasTexture(
    acTemperatureCanvas
);

const acTemperatureLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.15),
    new THREE.MeshBasicMaterial({
        map: acTemperatureTexture,
        transparent: true
    })
);

acTemperatureLabel.position.set(0.65, 3.17, -3.955);
scene.add(acTemperatureLabel);

window.updateClassroomAC = function(power, temperature, mode) {
    const isOn = power === 'ON';

    acMaterial.color.set(isOn ? 0xe0f2fe : 0x9ca3af);
    acMaterial.emissive.set(isOn ? 0x164e63 : 0x000000);
    acMaterial.emissiveIntensity = isOn ? 0.35 : 0;

    updateAirflowMode(power, mode);

    acContext.clearRect(0, 0, 256, 128);

    acContext.fillStyle = '#263b53';
    acContext.fillRect(0, 0, 256, 128);

    acContext.fillStyle = isOn ? '#67e8f9' : '#9ca3af';
    acContext.font = 'bold 65px Arial';
    acContext.textAlign = 'center';
    acContext.textBaseline = 'middle';

    acContext.fillText(
        isOn ? `${temperature ?? 26}°C` : 'OFF',
        128,
        64
    );

    acTemperatureTexture.needsUpdate = true;
};

const temperatureSensor = createBox(
    'Classroom-Temperature-01',
    0.35, 0.35, 0.2,
    -5.75, 2.5, -3,
    0xe85d5d
);

const humiditySensor = createBox(
    'Classroom-Humidity-01',
    0.35, 0.35, 0.2,
    -5.75, 2, -3,
    0x398bd4
);

const grid = new THREE.GridHelper(30, 30, 0x718096, 0xb5c0cc);
grid.position.y = -0.27;
scene.add(grid);

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const deltaTime = Math.min(clock.getDelta(), 0.05);
     
    controls.update();
    animateAirflow(deltaTime);
    renderer.render(scene, camera);
}

animate();


window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});
