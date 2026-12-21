const siteNavigation = document.querySelector(".site-navigation");

if (siteNavigation) {
  const desktop = window.matchMedia("(min-width: 768px)");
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
      if (document.querySelector("#weather-status")) {
        document.querySelector("#weather-status").innerText = "";
      }

      const sol = data.sol_keys[data.sol_keys.length - 1];
      const weather = data[sol];

      document.querySelector("#sol").innerText = sol;

      const windDirection = weather.WD?.most_common?.compass_point;
      if (windDirection && document.querySelector("#wind-direction")) {
        document.querySelector("#wind-direction").innerText = windDirection;
      }

      if (weather.AT?.av != null && document.querySelector("#average-temperature")) {
        document.querySelector("#average-temperature").innerText =
          `${weather.AT.av.toFixed(1)}°C`;
      }

      if (weather.AT?.mn != null && weather.AT?.mx != null && document.querySelector("#temperature-range")) {
        document.querySelector("#temperature-range").innerText =
          `↓ ${weather.AT.mn.toFixed(1)}°C\n↑ ${weather.AT.mx.toFixed(1)}°C`;
      }

      if (weather.PRE?.av != null && document.querySelector("#pressure")) {
        document.querySelector("#pressure").innerText =
          `${weather.PRE.av.toFixed(1)} Pa`;
      }

      if (weather.HWS?.av != null && document.querySelector("#wind")) {
        document.querySelector("#wind").innerText =
          `${weather.HWS.av.toFixed(1)} m/s`;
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
              <p class= "card-date">${date}</p>
              <p class="card-temperature">${temperature}</p>
            `;
            forecastGrid.append(card);
          });
      }
    })
    .catch(error => console.error("Impossible de charger la météo Mars:", error));
}

const imageSection = document.querySelector("#image");

if (imageSection) {
  const galleryUrl =
    "https://images-api.nasa.gov/search?q=insight";

  fetch(galleryUrl)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      const randomIndex = Math.floor(Math.random() * data.collection.items.length);
      const randomImg = data.collection.items[randomIndex];
      const imgDescription = randomImg.data[0].description;

      const urlRegex = /https?:\/\/[^\s]+/g;
      const url = imgDescription.match(urlRegex);
      const plainText = imgDescription.replace(urlRegex, "").trim();

      console.log(url + " " + plainText);

      const title = document.querySelector("#title");
      const imageHTML = document.querySelector("#random-img");
      const captionHTML = document.querySelector("#caption");
      const link = document.querySelector("#url");

      imageHTML.src = randomImg.links[1].href;
      imageHTML.alt = randomImg.data[0].title;
      title.innerText = randomImg.data[0].title;
      captionHTML.innerText = plainText;
      link.href = url;

      // const gallery = document.querySelector("#gallery");
      // data.collection.items
      //   .forEach(picture => {
      //     const imgUrl = picture.links?.[1]?.href;
      //     if (!imgUrl) return;

      //     const image = document.createElement("img");
      //     image.src = imgUrl;
      //     gallery.append(image);
      //   })
    })
    .catch(error => console.error("Impossible de charger les images:", error));
}