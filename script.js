const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const statusMessage = document.getElementById('status-message');
const weatherCard = document.getElementById('weather-card');

const cityNameEl = document.getElementById('city-name');
const weatherDescEl = document.getElementById('weather-desc');
const temperatureEl = document.getElementById('temperature');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');

const recentSearchesEl = document.getElementById('recent-searches');
const clearHistoryBtn = document.getElementById('clear-history-btn');

const STORAGE_KEY = 'recentWeatherCities';
const MAX_RECENT = 5;

const weatherCodes = {
0: 'سماء صافية',
1: 'صافي غالباً',
2: 'غائم جزئياً',
3: 'غائم',
45: 'ضباب',
48: 'ضباب متجمد',
51: 'رذاذ خفيف',
53: 'رذاذ معتدل',
55: 'رذاذ كثيف',
61: 'أمطار خفيفة',
63: 'أمطار معتدلة',
65: 'أمطار غزيرة',
71: 'ثلوج خفيفة',
73: 'ثلوج معتدلة',
75: 'ثلوج كثيفة',
80: 'زخات مطر خفيفة',
81: 'زخات مطر معتدلة',
82: 'زخات مطر عنيفة',
95: 'عاصفة رعدية'
};

function getRecentCities() {
const stored = localStorage.getItem(STORAGE_KEY);
return stored ? JSON.parse(stored) : [];
}

function saveCityToLocalStorage(cityName) {
let cities = getRecentCities();
cities = cities.filter((c) => c.toLowerCase() !== cityName.toLowerCase());
cities.unshift(cityName);

if (cities.length > MAX_RECENT) {
cities.pop();
}

localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
renderRecentCities();
}

function renderRecentCities() {
const cities = getRecentCities();
recentSearchesEl.innerHTML = '';

if (cities.length === 0) {
recentSearchesEl.innerHTML = '<span class="empty-recent">لا توجد عمليات بحث سابقة</span>';
clearHistoryBtn.classList.add('hidden');
return;
}

clearHistoryBtn.classList.remove('hidden');

cities.forEach((city) => {
const btn = document.createElement('button');
btn.className = 'recent-item';
btn.textContent = city;
btn.addEventListener('click', () => {
cityInput.value = city;
fetchWeather(city);
});
recentSearchesEl.appendChild(btn);
});
}

async function fetchWeather(city) {
statusMessage.className = 'status-message loading';
statusMessage.textContent = 'جاري جلب البيانات...';
weatherCard.classList.add('hidden');

try {
const geoUrl =
'https://geocoding-api.open-meteo.com/v1/search?name=' +
encodeURIComponent(city) +
'&count=1&language=en&format=json';
const geoResponse = await fetch(geoUrl);
if (!geoResponse.ok) throw new Error('فشل الاتصال بخدمة البحث عن المدن.');
const geoData = await geoResponse.json();
if (!geoData.results || geoData.results.length === 0) {
  throw new Error('لم يتم العثور على المدينة. تأكد من صحة الاسم.');
}

const location = geoData.results[0];
const latitude = location.latitude;
const longitude = location.longitude;
const name = location.name;
const country = location.country;

const weatherUrl =
  'https://api.open-meteo.com/v1/forecast?latitude=' +
  latitude +
  '&longitude=' +
  longitude +
  '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m';
const weatherResponse = await fetch(weatherUrl);
if (!weatherResponse.ok) throw new Error('فشل جلب بيانات الطقس.');

const weatherData = await weatherResponse.json();
const current = weatherData.current;

cityNameEl.textContent = country ? name + '، ' + country : name;
weatherDescEl.textContent = weatherCodes[current.weather_code] || 'حالة الطقس غير محددة';
temperatureEl.textContent = Math.round(current.temperature_2m);
humidityEl.textContent = current.relative_humidity_2m + '%';
windSpeedEl.textContent = current.wind_speed_10m + ' كم/س';

statusMessage.textContent = '';
weatherCard.classList.remove('hidden');

saveCityToLocalStorage(name);
} catch (error) {
statusMessage.className = 'status-message';
statusMessage.textContent = error.message;
}
}

searchForm.addEventListener('submit', (e) => {
e.preventDefault();
const city = cityInput.value.trim();
if (city) {
fetchWeather(city);
}
});