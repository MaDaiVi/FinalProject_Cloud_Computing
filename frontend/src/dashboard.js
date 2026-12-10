
const API_URL = 'https://4mk5aifxoj.execute-api.us-east-1.amazonaws.com';

const DEVICES = {
    light: 'Classroom-Light-01',
    ac: 'Classroom-AC-01',
    temperature: 'Classroom-Temperature-01',
    humidity: 'Classroom-Humidity-01'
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

    async function getDevice(deviceId) {
        const response = await fetch(
            `${API_URL}/devices/${deviceId}`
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
                    state: {
                        desired
                    }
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

    function setStatus(id, power) {
        const element = $(id);
        element.textContent = power === 'ON' ? 'ON' : 'OFF';
        element.classList.toggle('active', power === 'ON');
    }

    async function refreshDashboard() {
        try {
            const [light, ac, temperature, humidity] = await Promise.all([
                getDevice(DEVICES.light),
                getDevice(DEVICES.ac),
                getDevice(DEVICES.temperature),
                getDevice(DEVICES.humidity)
            ]);

            const lightPower = getState(light, 'power');
            const brightness = getState(light, 'brightness');

            const acPower = getState(ac, 'power');
            const acTemperature = getState(ac, 'temperature');
            const acMode = getState(ac, 'mode');

            const temperatureValue = getState(temperature, 'temperature');
            const humidityValue = getState(humidity, 'humidity');

            $('lightPower').checked = lightPower === 'ON';
            $('brightness').value = brightness ?? 70;
            $('brightnessValue').textContent = `${brightness ?? 70}%`;
            setStatus('lightStatus', lightPower);
            try {
                window.updateClassroomLight?.(lightPower, brightness);
            } catch (error) {
                console.error('Lỗi đồng bộ đèn 3D:', error);
            }

            $('acPower').checked = acPower === 'ON';
            $('acTemperature').value = acTemperature ?? 26;
            $('acTemperatureValue').textContent = `${acTemperature ?? 26}°C`;
            $('acMode').value = acMode ?? 'cool';
            setStatus('acStatus', acPower);
            window.updateClassroomAC?.(acPower, acTemperature, acMode);

            $('temperatureValue').textContent =
                temperatureValue != null ? `${temperatureValue} °C` : '-- °C';

            $('humidityValue').textContent =
                humidityValue != null ? `${humidityValue} %` : '-- %';

            $('connectionStatus').textContent = 'AWS Connected';
            $('connectionStatus').classList.add('connected');
            $('lastUpdate').textContent = new Date().toLocaleTimeString('vi-VN');

        } catch (error) {
            console.error('Dashboard error:', error);
            $('connectionStatus').textContent = 'Connection Error';
            $('connectionStatus').classList.remove('connected');
        }
    }

    $('lightPower').addEventListener('change', async (event) => {
        try {
            await updateDevice(DEVICES.light, {
                power: event.target.checked ? 'ON' : 'OFF'
            });
            await refreshDashboard();
        } catch (error) {
            console.error(error);
            alert('Không thể điều khiển đèn. Vui lòng thử lại.');
            await refreshDashboard();
        }
    });

    $('brightness').addEventListener('change', async (event) => {
        try {
            await updateDevice(DEVICES.light, {
                brightness: Number(event.target.value)
            });
            $('brightnessValue').textContent = `${event.target.value}%`;
        } catch (error) {
            console.error(error);
            alert('Không thể thay đổi độ sáng.');
            await refreshDashboard();
        }
    });

    $('acPower').addEventListener('change', async (event) => {
        try {
            await updateDevice(DEVICES.ac, {
                power: event.target.checked ? 'ON' : 'OFF'
            });
            await refreshDashboard();
        } catch (error) {
            console.error(error);
            alert('Không thể điều khiển điều hòa.');
            await refreshDashboard();
        }
    });

    $('acTemperature').addEventListener('change', async (event) => {
        try {
            await updateDevice(DEVICES.ac, {
                temperature: Number(event.target.value)
            });
            $('acTemperatureValue').textContent = `${event.target.value}°C`;
        } catch (error) {
            console.error(error);
            alert('Không thể thay đổi nhiệt độ điều hòa.');
            await refreshDashboard();
        }
    });

    $('acMode').addEventListener('change', async (event) => {
        try {
            await updateDevice(DEVICES.ac, {
                mode: event.target.value
            });
        } catch (error) {
            console.error(error);
            alert('Không thể thay đổi chế độ điều hòa.');
            await refreshDashboard();
        }
    });

    refreshDashboard();

    // Đồng bộ trạng thái định kỳ mỗi 10 giây
    setInterval(refreshDashboard, 10000);
}
