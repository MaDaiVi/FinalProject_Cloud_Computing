const API_URL = window.CLASSROOM_API || '';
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

    const demo=!API_URL;
    const sample = [
        {power:'ON',brightness:70},{power:'ON',temperature:24,mode:'cool'},
        {temperature:27.5},{humidity:62}
    ].map(reported=>({state:{reported,desired:{}}}));
    const actions=document.createElement('div');
    actions.innerHTML='<button id="photo">Lưu ảnh 3D</button>'+(demo?'<button id="offline">Ngắt mô phỏng</button>':'');
    dashboard.prepend(actions);
    actions.querySelectorAll('button').forEach(b=>b.style.cssText='cursor:pointer;padding:8px 12px;border:0;border-radius:5px;margin:4px;background:#d5eeff;color:#123');
    $('photo').onclick=()=>window.saveScene();
    let offline=false, busy=false;
    const ids=Object.values(DEVICES);
    const inputs=[['lightPower','brightness'],['acPower','acTemperature','acMode']];
    const lock=(i,value)=>inputs[i].forEach(id=>$(id).disabled=value);
    const waiting=[null,null];
    function paint(i,{state}){
        const r=state.reported||{};
        const target={...state.desired,...waiting[i]};
        const pending=Object.entries(target).some(([k,v])=>r[k]!==v);
        if(!pending) waiting[i]=null;
        const power=r.power;
        lock(i,pending);
        const status=$(i?'acStatus':'lightStatus');
        status.textContent=pending?'Đang chờ xác nhận':(power==='ON'&&i?(r.mode||'ON').toUpperCase():power||'Chưa rõ');
        status.style.color=pending?'#dc8713':'';
        $(inputs[i][0]).checked=power==='ON';
        if(i===0){
            $('brightnessValue').textContent=(r.brightness??'--')+'%';
            $('brightness').value=r.brightness??70;
            window.updateClassroomLight(power,r.brightness);
        }else{
            $('acMode').value=r.mode??'cool';
            $('acTemperature').value=r.temperature??24;
            $('acTemperature').disabled=pending||r.mode==='fan';
            $('acTemperatureValue').textContent=r.mode==='fan'?'—':(r.temperature??'--')+'°C';
            window.updateClassroomAC(power,r.temperature,r.mode);
        }
    }
    async function api(i,opts={}){
        const res=await fetch(API_URL+'/devices/'+ids[i],{cache:'no-store',...opts});
        if(!res.ok) throw Error(String(res.status));
        return res.json();
    }
    async function refresh(){
        if(busy)return;
        busy=true;
        try{
            const data=demo?sample:await Promise.all(ids.map((_,i)=>api(i)));
            paint(0,data[0]);paint(1,data[1]);
            $('temperatureValue').textContent=(data[2].state.reported?.temperature??'--')+' °C';
            $('humidityValue').textContent=(data[3].state.reported?.humidity??'--')+' %';
            $('connectionStatus').textContent=demo?(offline?'Demo · Mất kết nối':'Demo · Dữ liệu mẫu'):'API trực tuyến';
        }catch{
            $('connectionStatus').textContent='Mất kết nối API';
            inputs.forEach((_,i)=>lock(i,true));
        }finally{busy=false}
    }
    function ack(){
        if(offline)return;
        sample.slice(0,2).forEach(({state})=>Object.assign(state.reported,state.desired));
        refresh();
    }
    if(demo)$('offline').onclick=()=>{
        offline=!offline;
        $('offline').textContent=offline?'Kết nối lại':'Ngắt mô phỏng';
        ack();refresh();
    };
    async function send(i,desired){
        if(busy){return}
        busy=true;waiting[i]=desired;lock(i,true);
        $(i?'acStatus':'lightStatus').textContent='Đang chờ xác nhận';
        try{
            if(demo){
                Object.assign(sample[i].state.desired,desired);
                setTimeout(ack,1200);
            }else await api(i,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:{desired}})});
        }catch(e){
            if(/^4\d\d$/.test(e.message))waiting[i]=null;
            $('connectionStatus').textContent='Chưa xác nhận được lệnh';
        }finally{busy=false;refresh()}
    }
    inputs.forEach((row,i)=>row.forEach((id,j)=>{
        $(id).onchange=({target:t})=>send(i,j===0?{power:t.checked?'ON':'OFF'}:
            j===2?{mode:t.value}:{[i?'temperature':'brightness']:Number(t.value)});
    }));
    refresh();
    if(!demo)setInterval(refresh,3000);
}
