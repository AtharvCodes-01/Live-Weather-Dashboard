// HTML Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const message = document.getElementById("message");
const loading = document.getElementById("loading");

const currentWeather = document.getElementById("currentWeather");
const forecastSection = document.getElementById("forecastSection");

// Weather code descriptions and icons
function getWeatherInfo(code) {

    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Thunderstorm", "⛈️"]
    };

    return weather[code] || ["Unknown Weather", "🌤️"];
}


// Show loading
function showLoading() {

    loading.hidden = false;
    message.textContent = "";

    currentWeather.hidden = true;
    forecastSection.hidden = true;

    searchBtn.disabled = true;

}


// Hide loading
function hideLoading() {

    loading.hidden = true;
    searchBtn.disabled = false;

}


// Main weather function
async function getWeather() {

    const city = cityInput.value.trim();

    // Validate input
    if (!city) {

        message.textContent = "Please enter a city name.";
        return;

    }

    showLoading();

    try {

        // STEP 1: Get city coordinates

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {

            throw new Error("City not found. Please enter a valid city.");

        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // STEP 2: Fetch weather information

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {

            throw new Error("Weather service is unavailable.");

        }

        const data = await weatherResponse.json();

        if (data.error) {
            throw new Error(data.reason || "Weather data unavailable.");
        }

        // STEP 3: Display current weather

        displayCurrentWeather(location, data);

        // STEP 4: Display five-day forecast

        displayForecast(data.daily);

        message.textContent = "";

        currentWeather.hidden = false;
        forecastSection.hidden = false;

    }

    catch (error) {

        message.textContent = error.message ||
            "Something went wrong. Please try again.";

    }

    finally {

        hideLoading();

    }

}


// Display current weather
function displayCurrentWeather(location, data) {

    const current = data.current;

    const weatherInfo = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        `${location.name}, ${location.country}`;

    document.getElementById("date").textContent =
        new Date(current.time).toLocaleString();

    // Replace image element with weather emoji
    const oldIcon = document.getElementById("weatherIcon");

    const icon = document.createElement("span");

    icon.id = "weatherIcon";
    icon.className = "weather-emoji";
    icon.textContent = weatherInfo[1];

    oldIcon.replaceWith(icon);

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("weatherDescription").textContent =
        weatherInfo[0];

    document.getElementById("feelsLike").textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("windSpeed").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("pressure").textContent =
        `${Math.round(current.surface_pressure)} hPa`;

}


// Display five-day forecast
function displayForecast(daily) {

    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const weatherInfo = getWeatherInfo(daily.weather_code[i]);

        const date = new Date(daily.time[i] + "T00:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const card = document.createElement("div");

        card.className = "forecast-card";

        const dayHeading = document.createElement("h3");
        dayHeading.textContent = day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weatherInfo[1];

        const temperature = document.createElement("p");
        temperature.textContent =
            `${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°`;

        const condition = document.createElement("p");
        condition.className = "forecast-condition";
        condition.textContent = weatherInfo[0];

        card.append(
            dayHeading,
            icon,
            temperature,
            condition
        );

        forecastContainer.appendChild(card);

    }

}


// Search button event
searchBtn.addEventListener("click", getWeather);


// Search using Enter key
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        getWeather();

    }

});