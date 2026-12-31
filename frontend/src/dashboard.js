
const API_URL = window.CLASSROOM_API || 'https://4mk5aifxoj.execute-api.us-east-1.amazonaws.com';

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
    let refreshAgain = false;
    const sending = new Set();
    const retry = document.createElement('button');
    retry.textContent = 'Kết nối lại';
    retry.hidden = true;
    retry.addEventListener('click', refreshDashboard);
    $('lastUpdate').parentElement.appendChild(retry);

    async function getDevice(deviceId) {
        const response = await fetch(
            `${API_URL}/devices/${deviceId}`,
            { cache: 'no-store', signal: AbortSignal.timeout(10000) }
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
                signal: AbortSignal.timeout(10000),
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

    function getState(shadow, key) {
        return shadow?.state?.reported?.[key];
    }

    function syncStatus(type, shadow) {
        const { reported = {}, desired = {} } = shadow?.state || {};
        // A reload loses the local command but not the difference in the shadow.
        const differs = values => Object.entries(values).some(
            ([key, value]) => value !== null && key !== 'welcome' && reported[key] !== value
        );
        if (!sending.has(type) && waiting[type] && !differs(waiting[type])) {
            waiting[type] = null;
        }
        const pending = sending.has(type) || !!waiting[type] || differs(desired);
        setStatus(type === 'ac' ? 'acStatus' : 'lightStatus', reported.power, pending);
        lockDevice(type, pending);
        return reported;
    }

    function setStatus(id, power, isWaiting = false) {
        const element = $(id);

        element.textContent = isWaiting
            ? 'Đang chờ xác nhận'
            : (power ?? 'Chưa xác nhận');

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
        const { power, brightness } = syncStatus('light', shadow);
        $('lightPower').checked = power === 'ON';
        if (brightness != null) $('brightness').value = brightness;
        $('brightnessValue').textContent = brightness == null ? '--' : brightness + '%';
        window.updateClassroomLight?.(power, brightness ?? 0);
    }

    function updateAC(shadow) {
        const { power, temperature, mode } = syncStatus('ac', shadow);
        $('acPower').checked = power === 'ON';
        if (temperature != null) $('acTemperature').value = temperature;
        $('acTemperatureValue').textContent = temperature == null ? '--' : temperature + '°C';
        $('acMode').value = mode ?? '';
        window.updateClassroomAC?.(power, temperature ?? '--', mode ?? 'unknown');
    }

    async function refreshDashboard() {
        if (refreshing) {
            refreshAgain = true;
            return;
        }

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
            retry.hidden = !($('acMode').disabled || $('lightPower').disabled);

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

            $('connectionStatus').textContent = window.CLASSROOM_DEMO ? 'Demo · Dữ liệu mẫu' : 'API trực tuyến';
            $('connectionStatus').classList.add('connected');

            $('lastUpdate').textContent =
                new Date().toLocaleTimeString('vi-VN');

        } catch (error) {
            retry.hidden = false;
            lockDevice('light', true);
            lockDevice('ac', true);
            console.error('Dashboard error:', error);

            $('connectionStatus').textContent = 'Connection Error';
            $('connectionStatus').classList.remove('connected');

        } finally {
            refreshing = false;
            if (refreshAgain) {
                refreshAgain = false;
                void refreshDashboard();
            }
        }
    }

    async function sendCommand(type, deviceId, desired) {
        if (waiting[type] || sending.has(type)) return;
        sending.add(type);
        lockDevice(type, true);
        setStatus(type === 'light' ? 'lightStatus' : 'acStatus', null, true);
        try {
            await updateDevice(deviceId, desired);
            waiting[type] = desired;
        } catch (error) {
            console.error(error);
            alert('Không thể gửi lệnh. Đang đọc lại trạng thái thiết bị.');
        } finally {
            sending.delete(type);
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

    lockDevice('ac', true);
    lockDevice('light', true);
    refreshDashboard();

    setInterval(() => {
        if (!document.hidden) return refreshDashboard();
    }, 3000);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) return refreshDashboard();
    });
}
