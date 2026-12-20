import './style.css';
import { initDashboard } from './dashboard.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ===============================
// 1. KHỞI TẠO SCENE
// ===============================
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


// Điều khiển xoay và phóng to mô hình
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.5, 0);
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 7;
controls.maxDistance = 25;

// ===============================
// 2. ÁNH SÁNG
// ===============================
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(5, 12, 8);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

// ===============================
// 3. HÀM TẠO KHỐI HỘP
// ===============================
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

// ===============================
// 4. SÀN VÀ TƯỜNG LỚP HỌC
// ===============================
createBox('Floor', 12, 0.25, 9, 0, -0.125, 0, 0xc5b9a5);

// Tường phía sau
createBox('Back wall', 12, 4, 0.2, 0, 2, -4.5, 0xe8edf2);

// Tường bên trái
createBox('Left wall', 0.2, 4, 9, -6, 2, 0, 0xdce6ef);

// Tường bên phải (để mở một phần tầm nhìn)
createBox('Right wall', 0.2, 4, 9, 6, 2, 0, 0xdce6ef);

// Bục giảng
createBox('Teacher platform', 3, 0.25, 1.2, 0, 0.25, -3.5, 0x9cabb9);

// Bảng
createBox('Blackboard', 5, 1.5, 0.12, 0, 2.2, -4.32, 0x234b49);

// Viền bảng
createBox('Board frame', 5.2, 1.7, 0.08, 0, 2.2, -4.42, 0x795b3c);

// ===============================
// 5. BÀN VÀ GHẾ HỌC SINH
// ===============================
function createDesk(x, z, index) {
    // Mặt bàn
    createBox(`Desk ${index}`, 1.5, 0.12, 0.85, x, 1.25, z, 0xc18b54);

    // Chân bàn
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

    // Ghế phía sau bàn
    createBox(`Chair seat ${index}`, 0.85, 0.12, 0.65, x, 0.75, z + 1.1, 0x4d7895);
    createBox(`Chair back ${index}`, 0.85, 0.8, 0.1, x, 1.15, z + 1.42, 0x4d7895);
}

// Tạo 6 bộ bàn ghế
let deskIndex = 1;

for (const z of [-1.8, 0.4, 2.6]) {
    for (const x of [-2.5, 2.5]) {
        createDesk(x, z, deskIndex++);
    }
}

// Bàn giáo viên
createBox('Teacher desk', 2.2, 0.15, 0.9, 0, 1, -2.5, 0x805b3c);
createBox('Teacher desk leg', 0.15, 0.9, 0.15, -0.85, 0.5, -2.5, 0x555b62);
createBox('Teacher desk leg', 0.15, 0.9, 0.15, 0.85, 0.5, -2.5, 0x555b62);

// ===============================
// 6. HỆ THỐNG ĐÈN
// ===============================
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
// Ánh sáng chiếu toàn bộ phòng học
const classroomLight = new THREE.PointLight(0xffe6b0, 35, 15);
classroomLight.position.set(0, 3.5, 0);
scene.add(classroomLight);

// Đồng bộ trạng thái đèn với mô hình 3D
window.updateClassroomLight = function (power, brightness) {
    const isOn = power === 'ON';
    const level = Math.max(0, Math.min(100, Number(brightness ?? 70)));

    // Điều chỉnh ánh sáng trong phòng
    classroomLight.intensity = isOn
        ? 35 * (level / 100)
        : 0;

    // Điều chỉnh độ phát sáng của bóng đèn
    lampMaterial.emissiveIntensity = isOn
        ? 1.5 * (level / 100)
        : 0;

    // Đổi màu bóng đèn khi bật/tắt
    lampMaterial.color.set(isOn ? 0xfff4ce : 0x777777);
    lampMaterial.emissive.set(isOn ? 0xffe6a0 : 0x000000);
};

// ===============================
// 7. ĐIỀU HÒA
// ===============================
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
// Màn hình nhiệt độ trên điều hòa
const acScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.18, 0.035),
    new THREE.MeshBasicMaterial({ color: 0x263b53 })
);

acScreen.position.set(0.65, 3.17, -3.98);
scene.add(acScreen);

// Chữ nhiệt độ hiển thị trên màn hình 3D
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

// Hàm đồng bộ điều hòa với AWS
const flows = Array.from({length: 7}, (_,i) => {
    const line = createBox('Airflow', .035,.035,1, (i-3)*.31, 2.6,-3.4,0xffffff);
    line.visible=false;
    line.material.transparent=true;
    line.rotation.x=.32;
    return line;
});
let airflowSpeed=0;
window.updateClassroomAC = function(power, temperature, mode) {
    const isOn = power === 'ON';

    const [color,speed] = {cool:[0x58caff,1], dry:[0xffb443,.48], fan:[0x45e4ae,1.7], auto:[0xbd9aff,.8]}[mode] ?? [0xffffff,0];
    airflowSpeed = isOn ? speed : 0;
    flows.forEach(line=>{line.visible=isOn;line.material.color.set(color)});
    acMaterial.color.set(isOn ? color : 0x9ca3af);
    acMaterial.emissive.set(isOn ? 0x164e63 : 0x000000);
    acMaterial.emissiveIntensity = isOn ? 0.35 : 0;

    acContext.clearRect(0, 0, 256, 128);

    acContext.fillStyle = '#263b53';
    acContext.fillRect(0, 0, 256, 128);

    acContext.fillStyle = isOn ? '#' + color.toString(16).padStart(6,'0') : '#9ca3af';
    acContext.font = 'bold 37px Arial';
    acContext.textAlign = 'center';
    acContext.textBaseline = 'middle';

    acContext.fillText(
        isOn ? `${mode?.toUpperCase()} ${mode==="fan"?"":temperature+"°C"}` : 'OFF',
        128,
        64
    );

    acTemperatureTexture.needsUpdate = true;
};

// ===============================
// 8. CẢM BIẾN NHIỆT ĐỘ
// ===============================
const temperatureSensor = createBox(
    'Classroom-Temperature-01',
    0.35, 0.35, 0.2,
    -5.75, 2.5, -3,
    0xe85d5d
);

// Cảm biến độ ẩm
const humiditySensor = createBox(
    'Classroom-Humidity-01',
    0.35, 0.35, 0.2,
    -5.75, 2, -3,
    0x398bd4
);

// ===============================
// 9. MẶT ĐẤT VÀ LƯỚI THAM CHIẾU
// ===============================
const grid = new THREE.GridHelper(30, 30, 0x718096, 0xb5c0cc);
grid.position.y = -0.27;
scene.add(grid);

// ===============================
// 10. ANIMATION LOOP
// ===============================
function animate() {
    requestAnimationFrame(animate);
    if(airflowSpeed) flows.forEach((line,i)=>{
        const phase=(performance.now()*.00055*airflowSpeed+i*.28)%1;
        line.position.z=-3.4+phase*2.5;
        line.position.y=2.75-phase*.85;
        line.material.opacity=.78*(1-phase);
    });
    controls.update();
    renderer.render(scene, camera);
}

initDashboard();
animate();

// ===============================
// 11. RESPONSIVE
// ===============================
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

window.saveScene=()=>{
    renderer.render(scene,camera);
    const out=document.createElement('canvas');
    out.width=1440; out.height=960;
    const ctx=out.getContext('2d');
    ctx.fillStyle='#132537';ctx.fillRect(0,0,1440,960);
    const src=renderer.domElement, k=Math.min(1440/src.width,850/src.height);
    ctx.drawImage(src,(1440-src.width*k)/2,0,src.width*k,src.height*k);
    ctx.fillStyle='white';ctx.font='24px Arial';
    ctx.fillText(document.querySelector('#connectionStatus').textContent+'   •   '+document.querySelector('#acStatus').textContent+'   •   '+new Date().toISOString(),30,892);
    ctx.fillText(location.origin,30,933);
    const link=document.createElement('a');link.href=out.toDataURL();link.download='classroom-scene.png';link.click();
};
