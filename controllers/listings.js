const Listing = require("../models/listing");

module.exports.index = async (req, res) => {
    const search = req.query.search;

    let allListings;

    if (search) {
        allListings = await Listing.find({
            $or: [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { country: { $regex: search, $options: "i" } },
            ],
        });
    } else {
        allListings = await Listing.find({});
    }

    res.render("listings/index.ejs", {
        allListings,
        search: search || "",
    });
};

module.exports.myListings = async (req, res) => {
    const listings = await Listing.find({
        owner: req.user._id,
    });

    res.render("listings/myListings.ejs", { listings });
};

module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req,res)=>{
    let {id} = req.params;
     const listing =  await Listing.findById(id)
     .populate({
      path : "reviews",
      populate: {
        path: "author"
      },
     })
     .populate("owner"); 
     if (!listing) {
            req.flash("error", "Listing you requested for does not exist!");
           return res.redirect("/listings");
        }
     res.render("listings/show.ejs",{listing}); 
};

module.exports.createListing = async (req, res, next) => {
    try {
        let url = req.file.path;
        let filename = req.file.filename;

        const newListing = new Listing(req.body.listing);

        // Create search query (avoid duplicate country)
        let searchQuery = newListing.location.trim();

        if (
            newListing.country &&
            !searchQuery.toLowerCase().includes(newListing.country.toLowerCase())
        ) {
            searchQuery += `, ${newListing.country}`;
        }

        // Fetch coordinates from OpenStreetMap Nominatim
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
            {
                headers: {
                    "User-Agent": "WanderLust/1.0",
                },
            }
        );

        const data = await response.json();

        if (!data || data.length === 0) {
            req.flash("error", "Location not found. Please enter a valid location and country.");
            return res.redirect("/listings/new");
        }

        newListing.geometry = {
            type: "Point",
            coordinates: [
                parseFloat(data[0].lon), // longitude
                parseFloat(data[0].lat), // latitude
            ],
        };

        newListing.owner = req.user._id;
        newListing.image = { url, filename };

        await newListing.save();

        req.flash("success", "New Listing Created!");
        res.redirect("/listings");
    } catch (err) {
        console.error(err);
        req.flash("error", "Unable to fetch location. Please try again.");
        res.redirect("/listings/new");
    }
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace(
        "/upload",
        "/upload/h_300,w_250,e_blur"
    );

    res.render("listings/edit.ejs", { listing, originalImageUrl});
};

module.exports.updateListing = async (req, res) => {
    try {
        let { id } = req.params;

        let listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        listing.set(req.body.listing);

       // Update coordinates (avoid duplicate country)
        let searchQuery = listing.location.trim();

        if (
            listing.country &&
            !searchQuery.toLowerCase().includes(listing.country.toLowerCase())
        ) {
            searchQuery += `, ${listing.country}`;
        }

        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
            {
                headers: {
                    "User-Agent": "WanderLust/1.0",
                },
            }
        );

        const data = await response.json();

        if (data.length > 0) {
            listing.geometry = {
                type: "Point",
                coordinates: [
                    parseFloat(data[0].lon),
                    parseFloat(data[0].lat),
                ],
            };
        } else {
            req.flash("error", "Location not found.");
            return res.redirect(`/listings/${id}/edit`);
        }

        if (typeof req.file !== "undefined") {
            listing.image = {
                url: req.file.path,
                filename: req.file.filename,
            };
        }

        await listing.save();

        req.flash("success", "Listing Updated!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.error(err);
        req.flash("error", "Unable to update listing. Please try again.");
        res.redirect("/listings");
    }
};
module.exports.destroyListing = async (req, res)=>{
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};