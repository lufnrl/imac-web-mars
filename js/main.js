const siteNavigation = document.querySelector(".site-navigation");

if (siteNavigation) {
  const desktop = window.matchMedia("(min-width: 1024px)");
  const syncMenu = () => {
    siteNavigation.open = desktop.matches;
  };

  syncMenu();
  desktop.addEventListener("change", syncMenu);
}

const weatherSection =
  document.querySelector("#weather") ||
  document.querySelector("#today-weather");

if (weatherSection) {
  const insightUrl =
    "https://api.nasa.gov/insight_weather/?api_key=kwBfKkPJcdkcTFRR7Tg6p6qhqqDdcMhMJfWHzP6T&feedtype=json&ver=1.0";

  fetch(insightUrl)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      const sol = data.sol_keys[data.sol_keys.length - 1];
      const weather = data[sol];

      document.querySelector("#weather-status").textContent = "Données mises à jour";
      document.querySelector("#sol").textContent = sol;

      if (weather.AT?.av != null) {
        document.querySelector("#average-temperature").textContent =
          `${weather.AT.av.toFixed(1)}°C`;
      }

      if (weather.AT?.mn != null && weather.AT?.mx != null) {
        document.querySelector("#temperature-range").textContent =
          `↓ ${weather.AT.mn.toFixed(1)}°C · ↑ ${weather.AT.mx.toFixed(1)}°C`;
      }

      if (weather.PRE?.av != null) {
        document.querySelector("#pressure").textContent =
          `${weather.PRE.av.toFixed(1)} Pa`;
      }

      if (weather.HWS?.av != null) {
        document.querySelector("#wind").textContent =
          `${weather.HWS.av.toFixed(1)} m/s`;
      }

      if (weather.First_UTC) {
        document.querySelector("#mars-date").textContent =
          new Date(weather.First_UTC).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long"
          });
      }

      const forecastGrid = document.querySelector("#forecast-grid");

      if (forecastGrid) {
        forecastGrid.replaceChildren();

        data.sol_keys
          .slice(-5, -1)
          .reverse()
          .forEach(nextSol => {
            const nextWeather = data[nextSol];
            const temperature = nextWeather.AT?.av != null
              ? `${nextWeather.AT.av.toFixed(1)}°C`
              : "N/A";

            const date = nextWeather.First_UTC
              ? new Date(nextWeather.First_UTC).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long"
                })
              : "Date indisponible";

            const card = document.createElement("article");
            card.innerHTML = `
              <h3>Sol ${nextSol}</h3>
              <p>${date}</p>
              <p>${temperature}</p>
            `;
            forecastGrid.append(card);
          });
      }
    })
    .catch(error => {
      const status = document.querySelector("#weather-status");
      if (status) status.textContent = `Données indisponibles (${error.message})`;
    });
}

