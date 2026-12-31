
const API_URL = 'https://4mk5aifxoj.execute-api.us-east-1.amazonaws.com';

const DEVICES = {
    light: 'Classroom-Light-01',
    ac: 'Classroom-AC-01',
    temperature: 'Classroom-Temperature-01',
    humidity: 'Classroom-Humidity-01'
};

const waiting = {
    light: null,
    ac: null
};

export function initDashboard() {
    const app = document.querySelector('#app');

    const dashboard = document.createElement('div');
    dashboard.id = 'dashboard';

    dashboard.innerHTML = `
        <header class="topbar">
            <div>
                <h1>CLASSROOM DIGITAL TWIN</h1>
                <p>Smart Classroom Monitoring System</p>
            </div>
            <div class="connection">
                <span class="status-dot"></span>
                <span id="connectionStatus">Connecting...</span>
            </div>
        </header>

        <aside class="sidebar">
            <section class="panel">
                <h2>Environmental Monitoring</h2>

                <div class="sensor-grid">
                    <div class="sensor-card">
                        <span class="sensor-icon">🌡️</span>
                        <p>Temperature</p>
                        <strong id="temperatureValue">-- °C</strong>
                        <small>Classroom sensor</small>
                    </div>

                    <div class="sensor-card">
                        <span class="sensor-icon">💧</span>
                        <p>Humidity</p>
                        <strong id="humidityValue">-- %</strong>
                        <small>Classroom sensor</small>
                    </div>
                </div>
            </section>

            <section class="panel">
                <h2>Device Control</h2>

                <div class="device-card">
                    <div class="device-heading">
                        <span>💡 Lighting System</span>
                        <span id="lightStatus" class="device-status">--</span>
                    </div>

                    <label class="switch-row">
                        <span>Power</span>
                        <input type="checkbox" id="lightPower">
                    </label>

                    <label class="range-row">
                        <span>Brightness <strong id="brightnessValue">70%</strong></span>
                        <input type="range" id="brightness" min="0" max="100" value="70">
                    </label>
                </div>

                <div class="device-card">
                    <div class="device-heading">
                        <span>❄️ Air Conditioner</span>
                        <span id="acStatus" class="device-status">--</span>
                    </div>

                    <label class="switch-row">
                        <span>Power</span>
                        <input type="checkbox" id="acPower">
                    </label>

                    <label class="range-row">
                        <span>Temperature <strong id="acTemperatureValue">26°C</strong></span>
                        <input type="range" id="acTemperature" min="16" max="30" value="26">
                    </label>

                    <label class="select-row">
                        <span>Mode</span>
                        <select id="acMode">
                            <option value="cool">Cool</option>
                            <option value="dry">Dry</option>
                            <option value="fan">Fan</option>
                            <option value="auto">Auto</option>
                        </select>
                    </label>
                </div>
            </section>

            <div class="last-update">
                Last update: <span id="lastUpdate">Waiting for data...</span>
            </div>
        </aside>
    `;

    app.appendChild(dashboard);

    const $ = (id) => document.getElementById(id);

    let refreshing = false;

    async function getDevice(deviceId) {
        const response = await fetch(
            `${API_URL}/devices/${deviceId}`,
            { cache: 'no-store' }
        );

        if (!response.ok) {
            throw new Error(`GET ${deviceId}: HTTP ${response.status}`);
        }

        return response.json();
    }

    async function updateDevice(deviceId, desired) {
        const response = await fetch(
            `${API_URL}/devices/${deviceId}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    state: { desired }
                })
            }
        );

        if (!response.ok) {
            throw new Error(`PUT ${deviceId}: HTTP ${response.status}`);
        }

        return response.json();
    }

    function getState(shadow, type) {
        return shadow?.state?.reported?.[type]
            ?? shadow?.state?.desired?.[type];
    }

    function isReported(shadow, desired) {
        const reported = shadow?.state?.reported || {};

        return Object.entries(desired).every(
            ([key, value]) => reported[key] === value
        );
    }

    function setStatus(id, power, isWaiting = false) {
        const element = $(id);

        element.textContent = isWaiting
            ? 'WAITING...'
            : (power === 'ON' ? 'ON' : 'OFF');

        element.classList.toggle('active', !isWaiting && power === 'ON');
        element.classList.toggle('pending', isWaiting);
    }

    function lockDevice(type, locked) {
        const controls = type === 'light'
            ? ['lightPower', 'brightness']
            : ['acPower', 'acTemperature', 'acMode'];

        controls.forEach(id => {
            $(id).disabled = locked;
        });
    }

    function updateLight(shadow) {
        const reported = shadow?.state?.reported || {};
        const pending = waiting.light;

        if (pending && isReported(shadow, pending)) {
            waiting.light = null;
        }

        const isWaiting = waiting.light !== null;

        const power = reported.power
            ?? getState(shadow, 'power');

        const brightness = isWaiting
            ? waiting.light.brightness ?? getState(shadow, 'brightness')
            : getState(shadow, 'brightness');

        $('lightPower').checked = power === 'ON';
        $('brightness').value = brightness ?? 70;
        $('brightnessValue').textContent = `${brightness ?? 70}%`;

        setStatus('lightStatus', power, isWaiting);
        lockDevice('light', isWaiting);

        window.updateClassroomLight?.(
            reported.power ?? power,
            reported.brightness ?? brightness
        );
    }

    function updateAC(shadow) {
        const reported = shadow?.state?.reported || {};
        const pending = waiting.ac;

        if (pending && isReported(shadow, pending)) {
            waiting.ac = null;
        }

        const isWaiting = waiting.ac !== null;

        const power = reported.power
            ?? getState(shadow, 'power');

        const temperature = isWaiting
            ? waiting.ac.temperature ?? getState(shadow, 'temperature')
            : getState(shadow, 'temperature');

        const mode = isWaiting
            ? waiting.ac.mode ?? getState(shadow, 'mode')
            : getState(shadow, 'mode');

        $('acPower').checked = power === 'ON';
        $('acTemperature').value = temperature ?? 26;
        $('acTemperatureValue').textContent = `${temperature ?? 26}°C`;
        $('acMode').value = mode ?? 'cool';

        setStatus('acStatus', power, isWaiting);
        lockDevice('ac', isWaiting);

        window.updateClassroomAC?.(
            reported.power ?? power,
            reported.temperature ?? temperature,
            reported.mode ?? mode
        );
    }

    async function refreshDashboard() {
        if (refreshing) return;

        refreshing = true;

        try {
            const [light, ac, temperature, humidity] = await Promise.all([
                getDevice(DEVICES.light),
                getDevice(DEVICES.ac),
                getDevice(DEVICES.temperature),
                getDevice(DEVICES.humidity)
            ]);

            updateLight(light);
            updateAC(ac);

            const temperatureValue = getState(temperature, 'temperature');
            const humidityValue = getState(humidity, 'humidity');

            $('temperatureValue').textContent =
                temperatureValue != null
                    ? `${temperatureValue} °C`
                    : '-- °C';

            $('humidityValue').textContent =
                humidityValue != null
                    ? `${humidityValue} %`
                    : '-- %';

            $('connectionStatus').textContent = 'AWS Connected';
            $('connectionStatus').classList.add('connected');

            $('lastUpdate').textContent =
                new Date().toLocaleTimeString('vi-VN');

        } catch (error) {
            console.error('Dashboard error:', error);

            $('connectionStatus').textContent = 'Connection Error';
            $('connectionStatus').classList.remove('connected');

        } finally {
            refreshing = false;
        }
    }

    async function sendCommand(type, deviceId, desired) {
        if (waiting[type] !== null) return;

        try {
            await updateDevice(deviceId, desired);

            // PUT thành công chỉ có nghĩa AWS đã nhận lệnh.
            // Tiếp tục chờ reported xác nhận.
            waiting[type] = desired;

            lockDevice(type, true);

            setStatus(
                type === 'light' ? 'lightStatus' : 'acStatus',
                null,
                true
            );

            await refreshDashboard();

        } catch (error) {
            console.error(error);

            alert('Không thể gửi lệnh điều khiển. Vui lòng kiểm tra kết nối.');

            await refreshDashboard();
        }
    }

    $('lightPower').addEventListener('change', event => {
        sendCommand(
            'light',
            DEVICES.light,
            { power: event.target.checked ? 'ON' : 'OFF' }
        );
    });

    $('brightness').addEventListener('change', event => {
        sendCommand(
            'light',
            DEVICES.light,
            { brightness: Number(event.target.value) }
        );
    });

    $('acPower').addEventListener('change', event => {
        sendCommand(
            'ac',
            DEVICES.ac,
            { power: event.target.checked ? 'ON' : 'OFF' }
        );
    });

    $('acTemperature').addEventListener('change', event => {
        sendCommand(
            'ac',
            DEVICES.ac,
            { temperature: Number(event.target.value) }
        );
    });

    $('acMode').addEventListener('change', event => {
        sendCommand(
            'ac',
            DEVICES.ac,
            { mode: event.target.value }
        );
    });

    refreshDashboard();

    setInterval(refreshDashboard, 3000);
}
