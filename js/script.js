const API_KEY = "72b60c81ecbc7636ab258fb226d3ea30";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const themeBtn = document.getElementById("themeBtn");

const weatherBox = document.getElementById("weatherResult");
const forecastContainer = document.getElementById("forecast");

// API

async function fetchWeather(city) {
    const res = await fetch(
       `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=ua`
    );

    const data = await res.json();
    console.log(data)
    console.log(res,res.ok)
    if(res.ok != true) {
        throw new Error(data.message);
   }
    return data;
} 
    async function fetchForecast(city) {
    const res = await fetch(
       `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=ua`
    );

    const data = await res.json();
    console.log(data)
    return data.list;
 }



// UI

function renderWeather(weatherObject) {
    weatherBox.innerHTML = `
        <h2>${weatherObject.name}</h2> 
        <img src="https://openweathermap.org/img/wn/${weatherObject.weather[0].icon}@2x.png">
        <h3>${Math.round(weatherObject.main.temp)}°C</h3>
        <p>${weatherObject.weather[0].description}%</p>
        <p>💧 ${weatherObject.main.humidity}%</p>
        <p>💨 ${weatherObject.wind.speed} m/s</p>
        `;        
}

function renderForecast(list) {
    forecastContainer.innerHTML = "";
    console.log(list)
    const days = list.filter((_, i) => i % 8 === 0);

    days.forEach(day => {
        const el = document.createElement("div");
        el.className = "forecast-day";

        el.innerHTML = `
        <p>${new Date(day.dt * 1000).toLocaleDateString()}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
        <p>${Math.round(day.main.temp)}°C</p>
        `;

        forecastContainer.appendChild(el);
    });
}

// Logic

async function handleSearch(city) {
    try {
        weatherBox.innerHTML = "Loading...";
        console.log("start")
        const weather = await fetchWeather(city);
        const forecast = await fetchForecast (city);
        console.log (weather, forecast)
        renderWeather(weather);
        renderForecast(forecast);

        setBackground(weather.weather[0].main);
        localStorage.setItem("city", city);
    } catch(err) {
        weatherBox.innerHTML = err.message;
        console.log(err)
    }
    
}

// Geolocation

geoBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(async pos => {
        const {latitude, longitude} = pos.coords;

        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
        );

        const data = await res.json();

        renderWeather(data);
        setBackground(data.weather[0].main);
    });
});

//Theme

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

//Background

function setBackground(type) {
    const app = document.querySelector(".app");

    const map = {
        Rain: "linear-gradient(#4e54c8,#8f94fb)",
        Clear: "linear-gradient(#fceabb,#f8b500)",
        Clouds: "linear-gradient(#bdc3c7,#2c3e50)",
    };

    app.style.background = map[type] || "";
}

//Events

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) handleSearch(city);
});

window.addEventListener("load", () => {
    const savedCity = localStorage.getItem("city");
    if (savedCity) handleSearch (savedCity);
});

