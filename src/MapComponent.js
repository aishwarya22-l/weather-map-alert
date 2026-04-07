import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./MapComponent.css";

const API_KEY = "a3d135d16380f199e6dc955930fc4376";
// Replace with your Air Quality API Key

const customIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1673/1673221.png",
  iconSize: [35, 35],
});

const MapClickHandler = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
};

const SearchBar = ({ onSearch, map }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = async () => {
    if (!searchQuery || !map) return;

    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchQuery)}&limit=1&appid=${API_KEY}`;

    try {
      const response = await axios.get(url);
      const data = response.data;

      if (data.length > 0) {
        const { lat, lon } = data[0];
        map.setView([lat, lon], 10);
        onSearch({ lat, lon });
      } else {
        alert("Location not found!");
      }
    } catch (error) {
      console.error("Error fetching location:", error);
    }
  };

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search location..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      <button onClick={handleSearch}>Search</button>
    </div>
  );
};

const MapComponent = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [aqiData, setAqiData] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);
  const [lastNotifiedCountry, setLastNotifiedCountry] = useState(null);
  const [map, setMap] = useState(null);

  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("🌍 Location Selection", {
          body: "Please click your respective place in the country.",
          icon: "https://cdn-icons-png.flaticon.com/512/1673/1673221.png",
        });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new Notification("🌍 Location Selection", {
              body: "Please click your respective place in the country.",
              icon: "https://cdn-icons-png.flaticon.com/512/1673/1673221.png",
            });
          }
        });
      }
    }
  }, []);

  const handleMapClick = (latlng) => {
    const { lat, lng } = latlng;
    setMarkerPosition({ lat, lng });

    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`)
      .then((response) => {
        const weatherData = response.data;
        setWeatherData(weatherData);

        const temp = weatherData.main.temp;
        const humidity = weatherData.main.humidity;
        const country = weatherData.sys?.country || "Unknown";
        const city = weatherData.name || "Unknown";
        const windSpeed = weatherData.wind.speed;
        const rain = weatherData.rain?.["1h"] || 0;

        if (temp > 35 && lastNotifiedCountry !== country) {
          showNotification(`🔥 Heat Warning in ${country}`, "Avoid direct sunlight and stay hydrated.");
          setLastNotifiedCountry(country);
        }
        if (temp > 30 && lastNotifiedCountry !== country) {
          showNotification(`🔥 Heat Warning in ${country}`, "Avoid charging devices in extreme heat.");
          setLastNotifiedCountry(country);
        }
        if (rain > 15) {
          showNotification(`🌧 Rainfall detected! ${country}`, "Risk of flooding—relocate to a safer area immediately.");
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
        if (humidity > 70 && lastNotifiedCountry !== country) {
          showNotification(`🦟 Mosquito Alert in ${city}`, "High mosquito activity! Use repellents and nets.");
          setLastNotifiedCountry(country);
        }

        return axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`);
      })
      .then((response) => {
        setForecastData(response.data.list.slice(0, 5));
      })
      .catch((error) => {
        console.error("Error fetching weather data:", error);
      });

    axios
      .get(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${API_KEY}`)
      .then((response) => {
        setAqiData(response.data.list[0]);
      })
      .catch((error) => {
        console.error("Error fetching AQI data:", error);
      });
  };

  return (
    <div className="map-container">
      {map && <SearchBar onSearch={handleMapClick} map={map} />}
      <MapContainer center={[20.5937, 78.9629]} zoom={5} minZoom={3} maxZoom={18} className="map" whenCreated={setMap}>
   

        <MapClickHandler onLocationSelect={handleMapClick} />

        {markerPosition && weatherData && (
          <Marker position={[markerPosition.lat, markerPosition.lng]} icon={customIcon}>
            <Popup>
              <h3>{weatherData.name || "Unknown Location"}</h3>
              <p>🌡 Temperature: {weatherData.main.temp}°C</p>
              <p>☁ {weatherData.weather[0].description}</p>
              <p>💧 Humidity: {weatherData.main.humidity}%</p>

              {aqiData && (
                <>
                  <h4>🌍 Air Quality Index:</h4>
                  <p>AQI Level: {aqiData.main.aqi}</p>
                </>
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
