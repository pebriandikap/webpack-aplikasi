import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getStoriesWithLocation } from "../../data/api.js";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const MapPage = () => {
  const render = async () => `
    <section class="map-page container" style="padding: 20px;">
      <h1>Peta Cerita Pengguna</h1>
      <p>Temukan lokasi dan cerita pengguna lainnya di seluruh Indonesia.</p>
      <div id="map" style="height: 500px; margin-top: 20px; border-radius: 8px; overflow: hidden;"></div>
      <ul id="storyList" class="story-list" style="margin-top: 20px; list-style:none; padding:0;"></ul>
    </section>
  `;

  const afterRender = async () => {
    const stories = await getStoriesWithLocation();

    const map = L.map("map").setView([-2.5489, 118.0149], 5);

    const osm = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: "&copy; OpenStreetMap contributors" }
    );

    const satellite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, etc.",
      }
    );

    osm.addTo(map);

    const baseLayers = { OpenStreetMap: osm, Satellite: satellite };
    L.control.layers(baseLayers).addTo(map);

    const markers = {};
    const storyList = document.getElementById("storyList");

    stories.forEach((story) => {
      if (story.lat && story.lon) {
        const marker = L.marker([story.lat, story.lon]).addTo(map);

        marker.bindPopup(`
          <strong>${story.name}</strong><br/>
          ${story.description}<br/>
          <small><em>${new Date(story.createdAt).toLocaleString()}</em></small><br/>
          <img src="${story.photoUrl}" alt="Foto ${story.name}" width="120" style="margin-top:5px;border-radius:6px;"/>
        `);

        const li = document.createElement("li");
        li.classList.add("story-item");
        li.dataset.id = story.id;
        li.style.marginBottom = "15px";
        li.style.padding = "10px";
        li.style.border = "1px solid #ddd";
        li.style.borderRadius = "6px";
        li.style.background = "#fafafa";

        li.innerHTML = `
          <strong>${story.name}</strong><br/>
          <span>${story.description}</span><br/>
          <small><em>${new Date(story.createdAt).toLocaleString()}</em></small>
          <div><img src="${story.photoUrl}" alt="Gambar ${story.name}" width="100" style="margin-top:5px;border-radius:6px;"/></div>
        `;

        storyList.appendChild(li);
        markers[story.id] = marker;
      }
    });

    storyList.addEventListener("click", (e) => {
      const li = e.target.closest(".story-item");
      if (li && markers[li.dataset.id]) {
        const marker = markers[li.dataset.id];
        map.setView(marker.getLatLng(), 10);
        marker.openPopup();
      }
    });
  };

  return { render, afterRender };
};

export default MapPage;
