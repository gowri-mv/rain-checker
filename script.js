const API_KEY="ee8fca4dd6ca6ec509464d9f78e99243"; 
let currentWeatherData=null;
let darkMode=false;
let tempChart=null;


function normalizeCityName(city){ return city.normalize("NFD").replace(/[\u0300-\u036f]/g,""); }

async function checkWeather(){
    const city=document.getElementById("cityInput").value.trim();
    if(!city){ alert("Enter a city"); return; }
    try{
        const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
        if(!res.ok){ alert("City not found"); return; }
        const data=await res.json();
        currentWeatherData=data;

        const weather=data.weather[0].main.toLowerCase();
        document.querySelectorAll(".rain-drop").forEach(e=>e.remove());
        let message="", boxClass="", safety=100;

        if(weather.includes("rain")){ message=`🌧 Rain in ${city}`; boxClass="rain"; createRainEffect(); safety=20; }
        else if(weather.includes("cloud")){ message=`☁️ Cloudy in ${city}`; boxClass="clouds"; safety=60; }
        else{ message=`☀️ Sunny in ${city}`; boxClass="clear"; safety=100; }

        document.getElementById("result").innerHTML=`<div class="weather-box ${boxClass}">
            <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
            <br>${message}<br>🌡 ${data.main.temp}°C | 💧 ${data.main.humidity}% | 🌬 ${data.wind.speed} m/s
        </div>`;

        localStorage.setItem("lastCity",city);
    }catch(e){ console.error(e); alert("Error fetching data"); }
}


function getLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(async pos=>{
            const lat=pos.coords.latitude, lon=pos.coords.longitude;
            const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
            const data=await res.json();
            document.getElementById("cityInput").value=data.name;
            checkWeather();
        });
    } else alert("Geolocation not supported");
}

function createRainEffect(){ for(let i=0;i<100;i++){ let drop=document.createElement("div"); drop.className="rain-drop"; drop.style.left=Math.random()*window.innerWidth+"px"; drop.style.animationDuration=(0.5+Math.random()*0.5)+"s"; document.body.appendChild(drop); }}

function toggleDarkMode(){ darkMode=!darkMode; document.body.classList.toggle("dark-mode",darkMode); }

async function showTemperature(){
    if(!currentWeatherData){ alert("Fetch weather first"); return; }
    const city=currentWeatherData.name;
    const res=await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
    const data=await res.json();

    const times=[], temps=[];
    data.list.slice(0,12).forEach(item=>{
        times.push(new Date(item.dt*1000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}));
        temps.push(item.main.temp);
    });

    document.getElementById("featureDisplay").innerHTML=`<canvas id="tempChart"></canvas>`;
    const ctx=document.getElementById("tempChart").getContext('2d');

    if(tempChart) tempChart.destroy();
    tempChart=new Chart(ctx,{
        type:'line',
        data:{ labels:times, datasets:[{label:'Temperature (°C)', data:temps, borderColor:'rgba(75,192,192,1)', backgroundColor:'rgba(75,192,192,0.2)', fill:true}]},
        options:{ responsive:true, plugins:{legend:{display:true}}}
    });
}

async function showHumidity(){
    if(!currentWeatherData){ alert("Fetch weather first"); return; }
    const city=currentWeatherData.name;
    const res=await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
    const data=await res.json();

    const times=[], humidity=[];
    data.list.slice(0,12).forEach(item=>{
        times.push(new Date(item.dt*1000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}));
        humidity.push(item.main.humidity);
    });

    document.getElementById("featureDisplay").innerHTML=`<canvas id="tempChart"></canvas>`;
    const ctx=document.getElementById("tempChart").getContext('2d');
    if(tempChart) tempChart.destroy();
    tempChart=new Chart(ctx,{
        type:'line',
        data:{ labels:times, datasets:[{label:'Humidity (%)', data:humidity, borderColor:'rgba(54,162,235,1)', backgroundColor:'rgba(54,162,235,0.2)', fill:true}]},
        options:{ responsive:true, plugins:{legend:{display:true}}}
    });
}

async function showWind(){
    if(!currentWeatherData){ alert("Fetch weather first"); return; }
    const city=currentWeatherData.name;
    const res=await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
    const data=await res.json();

    const times=[], wind=[];
    data.list.slice(0,12).forEach(item=>{
        times.push(new Date(item.dt*1000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}));
        wind.push(item.wind.speed);
    });

    document.getElementById("featureDisplay").innerHTML=`<canvas id="tempChart"></canvas>`;
    const ctx=document.getElementById("tempChart").getContext('2d');
    if(tempChart) tempChart.destroy();
    tempChart=new Chart(ctx,{
        type:'line',
        data:{ labels:times, datasets:[{label:'Wind Speed (m/s)', data:wind, borderColor:'rgba(255,159,64,1)', backgroundColor:'rgba(255,159,64,0.2)', fill:true}]},
        options:{ responsive:true, plugins:{legend:{display:true}}}
    });
}

async function showForecast(){
    if(!currentWeatherData){ alert("Fetch weather first"); return; }
    const city=currentWeatherData.name;
    const res=await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
    const data=await res.json();

    let html="<h3>📅 5-Day Forecast</h3><div class='forecast-grid'>";
    const daily={};
    data.list.forEach(item=>{
        const date=item.dt_txt.split(" ")[0];
        if(!daily[date] && item.dt_txt.includes("12:00:00")) daily[date]=item;
    });
    Object.keys(daily).forEach(date=>{
        const f=daily[date];
        html+=`<div class='forecast-card'><h4>${date}</h4>
        <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}@2x.png">
        <p>${f.weather[0].main}</p>
        <p>🌡 ${f.main.temp}°C | 💧 ${f.main.humidity}% | 🌬 ${f.wind.speed} m/s</p></div>`;
    });
    html+="</div>";
    document.getElementById("featureDisplay").innerHTML=html;
}

function showSafety(){
    if(!currentWeatherData){ alert("Fetch weather first"); return; }
    const weather=currentWeatherData.weather[0].main.toLowerCase();
    let safety=100;
    if(weather.includes("rain")) safety=20;
    else if(weather.includes("cloud")) safety=60;

    document.getElementById("featureDisplay").innerHTML=`<h3>🎉 Parade Safety Meter</h3>
        <p>${safety}% safe to parade</p>
        <div style="background:#ddd;width:100%;border-radius:10px;">
            <div style="width:${safety}%;background:#4caf50;height:20px;border-radius:10px;"></div>
        </div>`;
}

function shareWhatsApp(){ window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(document.getElementById("result").innerText)}`,"_blank"); }
function shareTwitter(){ window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(document.getElementById("result").innerText)}`,"_blank"); }

window.onload=()=>{
    const lastCity=localStorage.getItem("lastCity");
    if(lastCity){ document.getElementById("cityInput").value=lastCity; checkWeather(); }
};
