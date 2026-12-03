
require("dotenv").config();

const supabase = require("./supabase");

const API_KEY = process.env.CAR_IMAGES_API_KEY;

if (!API_KEY) {
    console.log("Car Images API key is missing in .env");
    process.exit(1);
}

async function updateImages() {
    console.log("Starting image URL update...\n");

    // Get all cars from Supabase
    const { data: cars, error } = await supabase
        .from("cars")
        .select("car_id, brand, model, year, image_url")
        .order("car_id", { ascending: true });

    if (error) {
        console.log("Unable to load cars:", error.message);
        return;
    }

    console.log("Total cars found:", cars.length);

    let updated = 0;
    let skipped = 0;
    let failed = 0;

    for (const car of cars) {

        // Keep existing working image URLs
        if (car.image_url && car.image_url.trim() !== "") {
            console.log("Already has image:", car.brand, car.model);
            skipped++;
            continue;
        }

        try {
            const params = new URLSearchParams({
                make: car.brand,
                model: car.model,
                year: String(car.year),
                width: "800",
                format: "webp",
                key: API_KEY
            });

            const imageURL =
                `https://carimagesapi.com/image?${params.toString()}`;

            const { error: updateError } = await supabase
                .from("cars")
                .update({ image_url: imageURL })
                .eq("car_id", car.car_id);

            if (updateError) {
                console.log("Failed:", car.brand, car.model);
                console.log(updateError.message);
                failed++;
            } else {
                console.log("Updated:", car.brand, car.model);
                updated++;
            }

        } catch (err) {
            console.log("Error:", car.brand, car.model, err.message);
            failed++;
        }
    }

    console.log("\n========== UPDATE SUMMARY ==========");
    console.log("Total cars:", cars.length);
    console.log("New URLs saved:", updated);
    console.log("Already had URLs:", skipped);
    console.log("Failed:", failed);
    console.log("====================================");
}

updateImages();
