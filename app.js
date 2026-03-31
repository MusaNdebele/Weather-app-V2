// ─── Constants ───────────────────────────────────────────────────────────────
const apiKey = 'ec07478158fa6d49234bb9d1a8063efd';
const MAX_RECENT = 5;

// ─── DOM refs ────────────────────────────────────────────────────────────────
const cityInput      = document.getElementById('cityChoice');
const weatherBtn     = document.getElementById('weatherBtn');
const locationBtn    = document.getElementById('locationBtn');
const themeToggle    = document.getElementById('themeToggle');
const weatherResult  = document.getElementById('weather-result');
const statsGrid      = document.getElementById('stats-grid');
const forecastSection = document.getElementById('forecast-section');
const forecastStrip  = document.getElementById('forecast-strip');
const recentEl       = document.getElementById('recent-searches');
const mainCard       = document.getElementById('main-card');

// ─── Dark / Light Mode ───────────────────────────────────────────────────────
function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    themeToggle.textContent = dark ? '☀️' : '🌙';
}

const savedTheme = localStorage.getItem('theme');
applyTheme(savedTheme === 'dark');

themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
});

// ─── Recent Searches ─────────────────────────────────────────────────────────
function getRecent() {
    return JSON.parse(localStorage.getItem('recentCities') || '[]');
}

function saveRecent(city) {
    let list = getRecent().filter(c => c.toLowerCase() !== city.toLowerCase());
    list.unshift(city);
    if (list.length > MAX_RECENT) list = list.slice(0, MAX_RECENT);
    localStorage.setItem('recentCities', JSON.stringify(list));
    renderRecent();
}

function renderRecent() {
    const list = getRecent();
    recentEl.innerHTML = '';
    list.forEach(city => {
        const pill = document.createElement('button');
        pill.textContent = city;
        pill.className = 'px-3 py-1 text-sm rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors';
        pill.addEventListener('click', () => searchByCity(city));
        recentEl.appendChild(pill);
    });
}

renderRecent();

// ─── Dynamic Background ───────────────────────────────────────────────────────
// All condition-specific class tokens that can be applied to the card
const ALL_CONDITION_CLASSES = [
    'border-yellow-400', 'from-yellow-50', 'to-orange-50', 'dark:from-yellow-900', 'dark:to-orange-900',
    'border-slate-400',  'from-slate-100', 'to-blue-100',  'dark:from-slate-800', 'dark:to-blue-900',
    'border-blue-600',   'from-blue-100',  'to-blue-200',  'dark:from-blue-900',  'dark:to-blue-950',
    'border-blue-400',   'from-blue-50',   'dark:to-blue-950',
    'border-sky-300',    'from-sky-50',    'to-white',     'dark:from-sky-900',   'dark:to-slate-900',
    'border-purple-800', 'from-purple-100','to-gray-200',  'dark:from-purple-950','dark:to-gray-900',
    'border-indigo-200',
    'border-4', 'bg-gradient-to-br', 'bg-white', 'dark:bg-gray-900',
];

const conditionStyles = {
    Clear:        ['border-4','border-yellow-400','bg-gradient-to-br','from-yellow-50','to-orange-50','dark:from-yellow-900','dark:to-orange-900'],
    Clouds:       ['border-4','border-slate-400', 'bg-gradient-to-br','from-slate-100', 'to-blue-100', 'dark:from-slate-800','dark:to-blue-900'],
    Rain:         ['border-4','border-blue-600',  'bg-gradient-to-br','from-blue-100',  'to-blue-200', 'dark:from-blue-900', 'dark:to-blue-950'],
    Drizzle:      ['border-4','border-blue-400',  'bg-gradient-to-br','from-blue-50',   'to-blue-100', 'dark:from-blue-900', 'dark:to-blue-950'],
    Snow:         ['border-4','border-sky-300',   'bg-gradient-to-br','from-sky-50',    'to-white',    'dark:from-sky-900',  'dark:to-slate-900'],
    Thunderstorm: ['border-4','border-purple-800','bg-gradient-to-br','from-purple-100','to-gray-200', 'dark:from-purple-950','dark:to-gray-900'],
};
const defaultConditionClasses = ['border-4','border-indigo-200','bg-white','dark:bg-gray-900'];

function applyConditionStyle(condition) {
    mainCard.classList.remove(...ALL_CONDITION_CLASSES);
    const classes = conditionStyles[condition] || defaultConditionClasses;
    mainCard.classList.add(...classes);
}

// Reset card to default on load
applyConditionStyle(null);

// ─── Search ───────────────────────────────────────────────────────────────────
async function searchByCity(city) {
    cityInput.value = city;
    weatherResult.innerHTML = '<p class="text-gray-500 dark:text-gray-400 animate-pulse">Loading… 🌤️</p>';
    statsGrid.classList.add('hidden');
    forecastSection.classList.add('hidden');

    try {
        const [currentRes, forecastRes] = await Promise.all([
            fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`),
            fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`)
        ]);

        if (!currentRes.ok) throw new Error('City not found 😕 — please check the spelling');
        if (!forecastRes.ok) throw new Error('Could not load forecast data');

        const currentData  = await currentRes.json();
        const forecastData = await forecastRes.json();

        saveRecent(currentData.name);
        displayWeather(currentData);
        displayStats(currentData);
        displayForecast(forecastData);
        applyConditionStyle(currentData.weather[0].main);
    } catch (error) {
        weatherResult.innerHTML = `<p class="text-red-500 font-medium">${error.message}</p>`;
        statsGrid.classList.add('hidden');
        forecastSection.classList.add('hidden');
        applyConditionStyle(null);
    }
}

async function searchByCoords(lat, lon) {
    weatherResult.innerHTML = '<p class="text-gray-500 dark:text-gray-400 animate-pulse">Detecting location… 📍</p>';
    statsGrid.classList.add('hidden');
    forecastSection.classList.add('hidden');

    try {
        const [currentRes, forecastRes] = await Promise.all([
            fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`),
            fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
        ]);

        if (!currentRes.ok) throw new Error('Could not fetch weather for your location');
        if (!forecastRes.ok) throw new Error('Could not load forecast data');

        const currentData  = await currentRes.json();
        const forecastData = await forecastRes.json();

        cityInput.value = currentData.name;
        saveRecent(currentData.name);
        displayWeather(currentData);
        displayStats(currentData);
        displayForecast(forecastData);
        applyConditionStyle(currentData.weather[0].main);
    } catch (error) {
        weatherResult.innerHTML = `<p class="text-red-500 font-medium">${error.message}</p>`;
        statsGrid.classList.add('hidden');
        forecastSection.classList.add('hidden');
        applyConditionStyle(null);
    }
}

// ─── Display: Current Weather ─────────────────────────────────────────────────
function displayWeather(data) {
    const { name, main, weather } = data;
    const iconUrl = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

    weatherResult.innerHTML = `
        <img src="${iconUrl}" alt="${weather[0].description}" class="mx-auto w-16 h-16">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">${name}</h2>
        <p class="capitalize text-gray-600 dark:text-gray-300 mt-1">${weather[0].description}</p>
        <p class="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">${Math.round(main.temp)}°C</p>
    `;
}

// ─── Display: Stats Grid ──────────────────────────────────────────────────────
function displayStats(data) {
    const { main, wind, visibility } = data;

    statsGrid.innerHTML = `
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
            <div class="text-2xl mb-1">🌡️</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Feels Like</p>
            <p class="text-xl font-bold text-gray-800 dark:text-white">${Math.round(main.feels_like)}°C</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
            <div class="text-2xl mb-1">💧</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Humidity</p>
            <p class="text-xl font-bold text-gray-800 dark:text-white">${main.humidity}%</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
            <div class="text-2xl mb-1">💨</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Wind Speed</p>
            <p class="text-xl font-bold text-gray-800 dark:text-white">${Math.round(wind.speed * 3.6)} km/h</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
            <div class="text-2xl mb-1">👁️</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Visibility</p>
            <p class="text-xl font-bold text-gray-800 dark:text-white">${(visibility / 1000).toFixed(1)} km</p>
        </div>
    `;

    statsGrid.classList.remove('hidden');
}

// ─── Display: 5-Day Forecast ──────────────────────────────────────────────────
function displayForecast(data) {
    // Pick one reading per day — prefer midday (12:00), fall back to first of that day
    const days = {};
    data.list.forEach(item => {
        const date = item.dt_txt.split(' ')[0];
        const hour = item.dt_txt.split(' ')[1];
        if (!days[date]) {
            days[date] = item;
        }
        if (hour === '12:00:00') {
            days[date] = item;
        }
    });

    // Skip today's date so we only show future days (up to 5)
    const todayStr = new Date().toISOString().split('T')[0];
    const entries = Object.entries(days)
        .filter(([date]) => date > todayStr)
        .slice(0, 5)
        .map(([, item]) => item);

    forecastStrip.innerHTML = entries.map(item => {
        const dayName = new Date(item.dt * 1000).toLocaleDateString(navigator.language, { weekday: 'short' });
        const icon = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;
        const high = Math.round(item.main.temp_max);
        const low  = Math.round(item.main.temp_min);
        return `
            <div class="flex-shrink-0 flex flex-col items-center bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 shadow-sm min-w-[70px]">
                <p class="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">${dayName}</p>
                <img src="${icon}" alt="${item.weather[0].description}" class="w-10 h-10">
                <p class="text-sm font-bold text-red-500">${high}°</p>
                <p class="text-sm font-bold text-blue-400">${low}°</p>
            </div>
        `;
    }).join('');

    forecastSection.classList.remove('hidden');
}

// ─── Event Listeners ──────────────────────────────────────────────────────────

// Search button click
weatherBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        searchByCity(city);
    } else {
        alert('Please enter a valid city');
    }
});

// Enter key in input
cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            searchByCity(city);
        } else {
            alert('Please enter a valid city');
        }
    }
});

// Use My Location
locationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }
    locationBtn.disabled = true;
    locationBtn.textContent = '📍 Detecting…';
    navigator.geolocation.getCurrentPosition(
        (position) => {
            locationBtn.disabled = false;
            locationBtn.innerHTML = '<span>📍</span> Use My Location';
            searchByCoords(position.coords.latitude, position.coords.longitude);
        },
        () => {
            locationBtn.disabled = false;
            locationBtn.innerHTML = '<span>📍</span> Use My Location';
            alert('Unable to retrieve your location. Please check your browser permissions.');
        }
    );
});