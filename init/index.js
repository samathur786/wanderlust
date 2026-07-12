const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main().then(()=>{
    console.log("connected to DB");
})
.catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await Listing.deleteMany({});

    const listingsWithGeometry = [];

    for (const obj of initData.data) {
        let searchQuery = obj.location.trim();

        if (
            obj.country &&
            !searchQuery.toLowerCase().includes(obj.country.toLowerCase())
        ) {
            searchQuery += `, ${obj.country}`;
        }

        console.log(`Fetching: ${searchQuery}`);

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
                {
                    headers: {
                        "User-Agent": "WanderLust/1.0",
                    },
                }
            );

            const data = await response.json();

            let geometry = {
                type: "Point",
                coordinates: [0, 0],
            };

            if (data.length > 0) {
                geometry = {
                    type: "Point",
                    coordinates: [
                        parseFloat(data[0].lon),
                        parseFloat(data[0].lat),
                    ],
                };
            }

            listingsWithGeometry.push({
                ...obj,
                owner: "6a4b51556ab24aafc003af78",
                geometry,
            });

            // Small delay to avoid rate limiting
            await new Promise((resolve) => setTimeout(resolve, 1000));

        } catch (err) {
            console.log(`Failed: ${searchQuery}`);
        }
    }

    await Listing.insertMany(listingsWithGeometry);

    console.log("Data was initialized");
};

initDB()
    .then(() => {
        mongoose.connection.close();
    })
    .catch((err) => {
        console.log(err);
    });