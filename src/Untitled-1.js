//const API_KEY = "a3d135d16380f199e6dc955930fc4376";

 <MapContainer 
        center={[20.5937, 78.9629]} 
        zoom={5} 
        minZoom={3} 
        maxZoom={18} 
        className="map"
        attributionControl={false} // Removes extra attributions
        zoomControl={true} // Keeps zoom control visible
        maxBounds={[
          [-90, -180], // Southwest corner (lat, lng)
          [90, 180],   // Northeast corner (lat, lng) - Adjusted lat
        ]}
        maxBoundsViscosity={1} // Prevents dragging map out of bounds
      ></MapContainer>


    import React, { useState, useEffect } from "react"; // Import useEffect here
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./MapComponent.css"; // Import the CSS file
import { CRS } from "leaflet";

// Custom marker icon
const customIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1673/1673221.png",
  iconSize: [35, 35],
});

// Mosquito risk icon
const mosquitoIconUrl = "https://cdn-icons-png.flaticon.com/512/2913/2913739.png";

const API_KEY = "a3d135d16380f199e6dc955930fc4376"; // Replace with your OpenWeatherMap API Key

const MapClickHandler = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
};

const MapComponent = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [markerPosition, setMarkerPosition] = useState(null);
  const [warning, setWarning] = useState("");
  const [mosquitoRisk, setMosquitoRisk] = useState(false);
  const [lastNotifiedCountry, setLastNotifiedCountry] = useState(null);

  // Move useEffect here
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const showNotification = (title, message) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body: message, icon: "https://cdn-icons-png.flaticon.com/512/1673/1673221.png" });
    }
  };

  const handleMapClick = (latlng) => {
    const { lat, lng } = latlng;

    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`)
      .then((response) => {
        setWeatherData(response.data);
        setMarkerPosition({ lat, lng });

        const temp = response.data.main.temp;
        const humidity = response.data.main.humidity;
        const country = response.data.sys?.country || "Unknown";
        const name = response.data.name || "Unknown"
        const wind = response.data.wind.speed;
        const rain = response.data.rain?.["1h"];

        setWeatherData(response.data);
        setMarkerPosition({ lat, lng });

        // 🔥 Heat Warning
        if (temp > 30 && lastNotifiedCountry !== country) {
          showNotification(`🔥 Heat Warning in ${country}`, "Avoid charging devices in extreme heat.");
          setLastNotifiedCountry(country);
        }
        if (wind > 14) {
          showNotification(`🌪 Storm Warning! Avoid travel. ${country}`);
          setLastNotifiedCountry(country);
        }
        if (rain > 50) {
          showNotification(`🌧 Severe rainfall detected! Risk of flooding—relocate to a safer area immediately. ${country}`);
          setLastNotifiedCountry(country);
        }

        // 🦟 Mosquito Alert
        if (humidity > 75 && lastNotifiedCountry !== country) {
          showNotification(`🦟 Mosquito Alert in ${name}`, "High mosquito activity! Use repellents and nets.");
          setLastNotifiedCountry(country);
        }

        return axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`);
      })
      .then((response) => {
        setForecastData(response.data.list.slice(0, 5)); // Get next 5 forecasts
      })
      .catch((error) => {
        console.error("Error fetching weather data:", error);
      });
  };

  return (
    <div className="map-container">
      <MapContainer
        center={[0, 30]}
        zoom={5}
        minZoom={3}
        maxZoom={18}
        className="map"
        attributionControl={false} // Removes extra attributions
        zoomControl={true} // Keeps zoom control visible
        maxBounds={[
          [-90, -180], // Southwest corner (lat, lng)
          [90, 180], // Northeast corner (lat, lng) - Adjusted lat
        ]}
        maxBoundsViscosity={1} // Prevents dragging map out of bounds
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />

        <MapClickHandler onLocationSelect={handleMapClick} />

        {markerPosition && weatherData && (
          <Marker position={[markerPosition.lat, markerPosition.lng]} icon={customIcon}>
            <Popup>
              <h3>{weatherData.name || "Unknown Location"}</h3>
              <p>🌡 Temperature: {weatherData.main.temp}°C</p>
              <p>☁ {weatherData.weather[0].description}</p>
              <p>💧 Humidity: {weatherData.main.humidity}%</p>

              {warning && <p className="warning-message">⚠ WARNING: <br />{warning}</p>}

              {/* Mosquito Risk Image */}
              {mosquitoRisk && (
                <div className="mosquito-warning">
                  <img src={mosquitoIconUrl} alt="Mosquito Risk" className="mosquito-icon" />
                  <p>🚨 High mosquito activity! Protect yourself from bites.</p>
                </div>
              )}

              <h4>🔮 5-Day Forecast:</h4>
              <ul>
                {forecastData.length > 0 ? (
                  forecastData.map((forecast, index) => (
                    <li key={index}>
                      📅 {new Date(forecast.dt * 1000).toLocaleDateString()}: {forecast.main.temp}°C, {forecast.weather[0].description}
                    </li>
                  ))
                ) : (
                  <li>No forecast available.</li>
                )}
              </ul>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
import React, { useState, useEffect } from "react";
import axios from "axios";

const API_KEY = "YOUR_OPENWEATHER_API_KEY";

const MapComponent = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [markerPosition, setMarkerPosition] = useState(null);
  const [lastNotifiedCountry, setLastNotifiedCountry] = useState(null);
  const [clothingAdvice, setClothingAdvice] = useState("");
  const [foodAdvice, setFoodAdvice] = useState("");

  // Request Notification Permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const showNotification = (title, message) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { 
        body: message, 
        icon: "https://cdn-icons-png.flaticon.com/512/1673/1673221.png" 
      });
    }
  };

  // Function to provide clothing recommendations
  const getClothingSuggestion = (temp, humidity, weather) => {
    if (temp < 10) return "🧥 Wear a thick winter coat, gloves, and a beanie.";
    if (temp >= 10 && temp <= 20) return "🧥 A light jacket with jeans is comfortable.";
    if (temp > 25) return "👕 Wear a cotton t-shirt, shorts, and sunglasses.";
    if (weather.includes("rain")) return "☔ Don't forget a raincoat and waterproof shoes!";
    if (humidity > 75) return "👚 Choose breathable cotton and loose clothing.";
    return "👗 Wear comfortable clothing suited for the weather.";
  };

  // Function to provide food recommendations
  const getFoodSuggestion = (temp, humidity, weather) => {
    if (temp < 10) return "🍜 Enjoy hot soup, tea, or a warm bowl of ramen!";
    if (temp >= 10 && temp <= 20) return "🍲 Try warm meals like grilled sandwiches or pasta.";
    if (temp > 30) return "🍉 Stay hydrated! Eat fresh fruits, salads, and cold smoothies.";
    if (weather.includes("rain")) return "☕ Hot coffee, fried snacks, or spicy soup are perfect!";
    if (humidity > 75) return "🥗 Opt for light, refreshing meals like salads or yogurt.";
    return "🍛 Enjoy a balanced meal suitable for the weather!";
  };

  const handleMapClick = (latlng) => {
    const { lat, lng } = latlng;

    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`)
      .then((response) => {
        const weatherData = response.data;
        setWeatherData(weatherData);
        setMarkerPosition({ lat, lng });

        const temp = weatherData.main.temp;
        const humidity = weatherData.main.humidity;
        const country = weatherData.sys?.country || "Unknown";
        const city = weatherData.name || "Unknown";
        const windSpeed = weatherData.wind.speed;
        const rain = weatherData.rain?.["1h"] || 0;
        const weatherDesc = weatherData.weather[0]?.description || "";

        // Get clothing and food recommendations
        const clothing = getClothingSuggestion(temp, humidity, weatherDesc);
        const food = getFoodSuggestion(temp, humidity, weatherDesc);
        setClothingAdvice(clothing);
        setFoodAdvice(food);

        // Send Notifications based on weather conditions
        if (temp > 35 && lastNotifiedCountry !== country) {
          showNotification(`🔥 Heat Warning in ${country}`, "Avoid direct sunlight and stay hydrated.");
          setLastNotifiedCountry(country);
        }
        if (windSpeed > 14) {
          showNotification(`🌪 Storm Warning!`, `Strong winds detected in ${city}. Avoid unnecessary travel.`);
          setLastNotifiedCountry(country);
        }
        if (rain > 50) {
          showNotification(`🌧 Severe Rainfall Alert!`, `Flooding risk in ${city}. Stay indoors.`);
          setLastNotifiedCountry(country);
        }
        if (humidity > 75 && lastNotifiedCountry !== country) {
          showNotification(`🦟 Mosquito Alert in ${city}`, "High mosquito activity! Use repellents and nets.");
          setLastNotifiedCountry(country);
        }

        return axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`);
      })
      .then((response) => {
        setForecastData(response.data.list.slice(0, 5)); // Get next 5 forecasts
      })
      .catch((error) => {
        console.error("Error fetching weather data:", error);
      });
  };

  return (
    <div>
      <h2>Weather & Food Recommendations</h2>
      {weatherData && (
        <div>
          <p>📍 Location: {weatherData.name}, {weatherData.sys?.country}</p>
          <p>🌡 Temperature: {weatherData.main.temp}°C</p>
          <p>💧 Humidity: {weatherData.main.humidity}%</p>
          <p>🌬 Wind Speed: {weatherData.wind.speed} m/s</p>
          <p>🌤 Weather: {weatherData.weather[0]?.description}</p>
          <p>👕 Clothing Suggestion: {clothingAdvice}</p>
          <p>🍽 Food Suggestion: {foodAdvice}</p>
        </div>
      )}
    </div>
  );
};

export default MapComponent;
