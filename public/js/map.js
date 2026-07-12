// MongoDB stores coordinates as [longitude, latitude]
const coordinates = listing.geometry.coordinates;

// Leaflet uses [latitude, longitude]
const lat = coordinates[1];
const lng = coordinates[0];

// Create map
const map = L.map("map").setView([lat, lng], 10);

// OpenStreetMap tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
}).addTo(map);


const redIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Marker with popup
L.marker([lat, lng], { icon: redIcon })
    .addTo(map)
    .bindPopup(`
        <h5>${listing.title}</h5>
        <p>Exact location will be provided after booking.</p>
    `)
    .openPopup();