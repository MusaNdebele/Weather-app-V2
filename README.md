# Weather App V2 #

A weather web app that fetches real-time weather data from the OpenWeatherMap API. I built this project again to learn increase my understanding of APIs and proxy endpoints..

# What I Learnt/still learning #
One of the key things I learnt while building this was **why you should never expose an API key in frontend code**
I received a notification on GitGuardian regarding my repo.
![app screenshot](assets/Screenshot-GitGuardian.png)

# Proxy Endpoints #
If you call an external API directly from the browser, anyone can steal your key.

The solution was to build a **proxy endpoint** using Node.js and Express. Instead of the frontend calling OpenWeatherMap directly, it calls my own server (`/api/weather?city=...`), and the server makes the request to OpenWeatherMap using the API key stored privately in a `.env` file. The frontend never sees the key.

# APIs # 
I learnt how to register and use a third-party REST API (OpenWeatherMap), and how to store sensitive credentials securely using a `.env` file with the `dotenv` package. The `.env` file is listed in `.gitignore` so it is never committed to GitHub.

# fetch, async/await & node-fetch #
On the **frontend** (`app.js`), I used the browser's built-in `fetch()` with `async/await` to call my proxy endpoint and handle the JSON response:

```js
const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
const data = await response.json();
```

On the **backend** (`server.js`), Node.js doesn't have a built-in `fetch`, so I used the `node-fetch` package to make HTTP requests from the server to OpenWeatherMap in the same async/await style.

# Error Handling #
I learnt to check `response.ok` on both the frontend and backend to catch failed requests (e.g. invalid city, bad API key) and show the user a readable error message instead of crashing.

# Tech Stack #

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript ES6](https://img.shields.io/badge/JavaScript-ES6-yellow?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![OpenWeather API](https://img.shields.io/badge/OpenWeather-FF6B00?style=for-the-badge&logo=openstreetmap&logoColor=white)


# How to Run #

1. Clone the repo
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root with your OpenWeatherMap API key:
   ```
   API_KEY=your_api_key_here
   ```
4. Start the server:
   ```bash
   node server.js
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser
