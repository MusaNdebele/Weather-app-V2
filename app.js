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

//declaring my API key
const apiKey = 'ec07478158fa6d49234bb9d1a8063efd';

//this is a function that fetches weather data using JS's fetch() and await/async
async function weatherBtn(city) {
    
    const weatherResult = document.getElementById('weather-result');
    weatherResult.innerHTML = 'Loading....:)';

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric` //metric means it will be in celcius.
        )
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