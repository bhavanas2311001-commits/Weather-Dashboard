const apiKey = "ecf54c545253d97cae29e0c62a63b584 ";

const loader = document.getElementById("loader");
let currentMarker;

/* ==========================
   LOADER
========================== */

function showLoader() {
    loader.classList.remove("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
}

/* ==========================
   WEATHER DISPLAY
========================== */

function displayWeather(data) {

    document.querySelector(".city-name").textContent =
        data.name;

    document.querySelector(".temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    document.querySelector(".condition").textContent =
        data.weather[0].description;

    document.querySelector(".feels-like").textContent =
        `Feels Like ${Math.round(data.main.feels_like)}°C`;

    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind").textContent =
        `${data.wind.speed} m/s`;

    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;

    document.getElementById("visibility").textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    generateInsight(data);

    setDynamicBackground(data.weather[0].main);
}

/* ==========================
   WEATHER INSIGHT
========================== */

function generateInsight(data) {

    const temp = data.main.temp;
    const weather = data.weather[0].main;
    const humidity = data.main.humidity;

    let insight = "🌤 Pleasant weather conditions.";

    if (temp > 35) {
        insight = "🥤 Stay hydrated. It's quite hot today.";
    }
    else if (weather === "Rain") {
        insight = "☔ Carry an umbrella.";
    }
    else if (humidity > 80) {
        insight = "💧 Humidity is very high today.";
    }
    else if (weather === "Clear") {
        insight = "☀️ Great weather for outdoor activities.";
    }

    document.getElementById("insight").textContent =
        insight;
}

/* ==========================
   BACKGROUND
========================== */

function setDynamicBackground(weather) {

    if (document.body.classList.contains("dark")) {
        return;
    }

    switch (weather) {

        case "Clear":
            document.body.style.background =
                "linear-gradient(135deg,#f6d365,#fda085)";
            break;

        case "Clouds":
            document.body.style.background =
                "linear-gradient(135deg,#bdc3c7,#2c3e50)";
            break;

        case "Rain":
            document.body.style.background =
                "linear-gradient(135deg,#3a6073,#16222a)";
            break;

        case "Thunderstorm":
            document.body.style.background =
                "linear-gradient(135deg,#232526,#414345)";
            break;

        default:
            document.body.style.background =
                "linear-gradient(135deg,#4facfe,#00f2fe)";
    }
}

/* ==========================
   GET WEATHER
========================== */

async function getWeather(cityName) {

    const city =
        cityName ||
        document.getElementById("city").value.trim();

    if (!city) return;

    showLoader();

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
        );

        const data = await response.json();

        if (data.cod != 200) {
            throw new Error(data.message);
        }

        displayWeather(data);
        saveSearch(data.name);

        getForecast(
            data.coord.lat,
            data.coord.lon
        );

        updateMap(
            data.coord.lat,
            data.coord.lon
        );

    } catch (error) {

        alert(error.message);

    } finally {

        hideLoader();
    }
}

/* ==========================
   LOCATION WEATHER
========================== */

function getLocationWeather() {

    navigator.geolocation.getCurrentPosition(

        async position => {

            showLoader();

            try {

                const lat =
                    position.coords.latitude;

                const lon =
                    position.coords.longitude;

                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
                );

                const data =
                    await response.json();

                displayWeather(data);

                getForecast(lat, lon);

                updateMap(lat, lon);

            } catch (error) {

                console.log(error);

            } finally {

                hideLoader();
            }
        }
    );
}

/* ==========================
   FORECAST
========================== */

async function getForecast(lat, lon) {

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
        );

        const data =
            await response.json();

        displayHourlyForecast(data);

        displayDailyForecast(data);

    } catch (error) {

        console.log(error);
    }
}

/* ==========================
   HOURLY FORECAST
========================== */

function displayHourlyForecast(data) {

    const container =
        document.getElementById("hourlyForecast");

    container.innerHTML = "";

    data.list.slice(0, 8).forEach(item => {

        const card =
            document.createElement("div");

        card.className = "hour-card";

        const time =
            new Date(item.dt * 1000)
            .toLocaleTimeString([], {
                hour: "numeric"
            });

        card.innerHTML = `
            <h4>${time}</h4>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
            <p>${Math.round(item.main.temp)}°C</p>
        `;

        container.appendChild(card);
    });
}

/* ==========================
   DAILY FORECAST
========================== */

function displayDailyForecast(data) {

    const container =
        document.getElementById("dailyForecast");

    container.innerHTML = "";

    const daily =
        data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

    daily.forEach(item => {

        const card =
            document.createElement("div");

        card.className = "day-card";

        const day =
            new Date(item.dt * 1000)
            .toLocaleDateString(
                "en-US",
                { weekday: "short" }
            );

        card.innerHTML = `
            <h4>${day}</h4>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
            <p>${Math.round(item.main.temp)}°C</p>
            <small>${item.weather[0].main}</small>
        `;

        container.appendChild(card);
    });
}

/* ==========================
   MAP
========================== */

const map =
    L.map("map")
    .setView([20.5937, 78.9629], 5);

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "© OpenStreetMap"
    }
).addTo(map);

function updateMap(lat, lon) {

    map.setView([lat, lon], 8);

    if (currentMarker) {
        map.removeLayer(currentMarker);
    }

    currentMarker =
        L.marker([lat, lon]).addTo(map);
}

/* ==========================
   MAP CLICK
========================== */

map.on("click", async function (e) {

    const lat = e.latlng.lat;
    const lon = e.latlng.lng;

    showLoader();

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
        );

        const data =
            await response.json();

        displayWeather(data);

        getForecast(lat, lon);

        updateMap(lat, lon);

    } catch (error) {

        console.log(error);

    } finally {

        hideLoader();
    }
});

/* ==========================
   DARK MODE
========================== */

/* ==========================
   DARK MODE
========================== */

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        themeBtn.innerHTML = "☀️ Light Mode";

    }else{

        themeBtn.innerHTML = "🌙 Dark Mode";

    }

});

/* ==========================
   ENTER KEY SEARCH
========================== */

document
.getElementById("city")
.addEventListener("keypress", e => {

    if(e.key === "Enter"){
        getWeather();
    }
});

/* ==========================
   DEFAULT CITY
========================== */
function saveSearch(city){

    let searches =
    JSON.parse(localStorage.getItem("weatherSearches")) || [];

    searches = searches.filter(item =>
        item.toLowerCase() !== city.toLowerCase()
    );

    searches.unshift(city);

    if(searches.length > 5){
        searches.pop();
    }

    localStorage.setItem(
        "weatherSearches",
        JSON.stringify(searches)
    );

    displayRecentSearches();
}

window.onload = () => {
    getWeather("Madurai");
};

function displayRecentSearches(){

    const container =
    document.getElementById("recentSearches");

    const searches =
    JSON.parse(localStorage.getItem("weatherSearches")) || [];

    if(searches.length === 0){

        container.innerHTML =
        "No recent searches";

        return;
    }

    container.innerHTML = "";

    searches.forEach(city => {

        const btn =
        document.createElement("button");

        btn.textContent = city;

        btn.style.margin = "5px";
        btn.style.padding = "8px 12px";
        btn.style.border = "none";
        btn.style.borderRadius = "10px";
        btn.style.cursor = "pointer";

        btn.onclick = () => {
            getWeather(city);
        };

        container.appendChild(btn);

    });

}