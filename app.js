//this is a basic click event listener, wenever the button is pressed
document.getElementById("weatherBtn").addEventListener('click', () => {
    //declaring the input of the user
    const city = document.getElementById("cityChoice").value.trim();

    //a function to fetch the weather data
    if (city) {
        weatherBtn(city);
    } else {
        alert("Please enter a valic city");
    }
})

//this is a function that fetches weather data using JS's fetch() and await/async
async function weatherBtn(city) {
    
    const weatherResult = document.getElementById('weather-result');
    weatherResult.innerHTML = 'Loading....:)';

    try {
        const response = await fetch(
            `/api/weather?city=${encodeURIComponent(city)}` //here i am calling the server, not openWeathermap directly - this way, my API key is not exposed
        );
        if (!response.ok) {
            throw new Error('City not found :(');
        }
        const data = await response.json();
        displayWeather(data);
    } catch (error) {
        weatherResult.innerHTML = `<p style="color: red;">${error.message}</p>`;
    }
};

//this is a function to display the weather using all 
function displayWeather(data) {
  const { name, main, weather } = data;
  const iconUrl = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

  //this extracts the city name, temp & weather description from the API response
  document.getElementById('weather-result').innerHTML = `
    <h2>${name}</h2>
    <img src="${iconUrl}" alt="${weather[0].description}">
    <p style="text-transform: capitalize;">${weather[0].description}</p>
    <p> Temperature: ${main.temp} °C</p>
  `;
};