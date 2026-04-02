//this is basically the logic behind the movement of the API from its source to the frontend of the web/app.
require('dotenv').config();

const express = require('express');
const fetch = require('node-fetch');
const { error } = require('node:console');

const app = express();
const PORT = process.env.PORT || 3000;

//this is to serve the frontend files
app.use(express.static(__dirname));

//this is what's called proxy endpoint - where frontend gets the API key, instead from OpenWeatherMap directly.
app.get('/api/weather', async (req, res) => {
    const city = req.query.city;

    if (!city) {
        return res.status(400).json({ error: 'City is required' });
    }

    try {
        const apiKey = process.env.API_KEY;
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );

        if (!response.ok) {
            return res.status(response.status).json({ error: 'City is not found :( '});
        };

        const data = await response.json();
        //this forwards the weather data to the frontend
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'City is not found  :('});
    }
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`)
});
