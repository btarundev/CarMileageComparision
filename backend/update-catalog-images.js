require("dotenv").config();

const supabase = require("./supabase");

const API_KEY = process.env.CAR_IMAGES_API_KEY;
const API_SECRET = process.env.CAR_IMAGES_API_SECRET;

const API_BASE = "https://carimagesapi.com/api/v1";
const TARGET_YEAR = 2024;

// Wait between API requests to avoid hitting rate limits
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Make names easier to compare
function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]/g, "");
}

// Make an authenticated catalogue request
async function catalogRequest(path) {
    const url = new URL(`${API_BASE}${path}`);
    url.searchParams.set("api_key", API_KEY);

    const response = await fetch(url, {
        headers: {
            "X-Api-Secret": API_SECRET
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || `API request failed: ${response.status}`
        );
    }

    return data;
}

// Choose the closest generation that actually has an image
function chooseGeneration(generations) {
    const available = (generations || []).filter(generation => {
        return generation.images &&
            (
                generation.images.sizes?.["800"]?.webp ||
                generation.images.webp
            );
    });

    if (available.length === 0) {
        return null;
    }

    // Prefer a generation whose year range includes 2024
    const matchingYear = available.find(generation => {
        const start = Number(generation.year_start || 0);
        const end = generation.year_end
            ? Number(generation.year_end)
            : 9999;

        return start <= TARGET_YEAR && TARGET_YEAR <= end;
    });

    if (matchingYear) {
        return matchingYear;
    }

    // Otherwise choose the generation with the nearest start year
    available.sort((a, b) => {
        const yearA = Number(a.year_start || 0);
        const yearB = Number(b.year_start || 0);

        return Math.abs(yearA - TARGET_YEAR) -
            Math.abs(yearB - TARGET_YEAR);
    });

    return available[0];
}

async function updateImages() {
    if (!API_KEY || !API_SECRET) {
        console.log("Missing CarImagesAPI credentials in .env");
        process.exit(1);
    }

    console.log("Starting catalogue image check...\n");

    // Get all cars from Supabase
    const { data: cars, error } = await supabase
        .from("cars")
        .select("*");

    if (error) {
        console.log("Supabase error:", error.message);
        return;
    }

    if (!cars || cars.length === 0) {
        console.log("No cars found in Supabase.");
        return;
    }

    console.log(`Cars found: ${cars.length}`);

    // Load available brands
    const makeResponse = await catalogRequest("/makes");
    const makes = makeResponse.data || [];

    const updated = [];
    const unavailable = [];
    const modelCache = new Map();
    const detailCache = new Map();

    for (const car of cars) {
        try {
            console.log(
                `Checking: ${car.brand} ${car.model}`
            );

            // Find exact brand in catalogue
            const make = makes.find(item =>
                normalize(item.name) === normalize(car.brand)
            );

            if (!make) {
                unavailable.push(
                    `${car.brand} ${car.model} - Brand not found`
                );
                continue;
            }

            // Load model list once per brand
            if (!modelCache.has(make.slug)) {
                await wait(1100);

                const modelResponse = await catalogRequest(
                    `/makes/${make.slug}/models`
                );

                modelCache.set(
                    make.slug,
                    modelResponse.data || []
                );
            }

            const models = modelCache.get(make.slug);

            // Only accept an exact normalized model-name match
            const model = models.find(item =>
                normalize(item.name) === normalize(car.model)
            );

            if (!model) {
                unavailable.push(
                    `${car.brand} ${car.model} - Exact model not found`
                );
                continue;
            }

            // Load model details once per brand/model
            const cacheKey = `${make.slug}/${model.slug}`;

            if (!detailCache.has(cacheKey)) {
                await wait(1100);

                const detail = await catalogRequest(
                    `/makes/${make.slug}/models/${model.slug}`
                );

                detailCache.set(cacheKey, detail);
            }

            const detail = detailCache.get(cacheKey);

            const generation = chooseGeneration(
                detail.generations
            );

            if (!generation) {
                unavailable.push(
                    `${car.brand} ${car.model} - No catalogue image`
                );
                continue;
            }

            const imageURL =
                generation.images.sizes?.["800"]?.webp ||
                generation.images.webp;

            if (!imageURL) {
                unavailable.push(
                    `${car.brand} ${car.model} - Image URL missing`
                );
                continue;
            }

            // Save the confirmed catalogue image URL
            const { error: updateError } = await supabase
                .from("cars")
                .update({ image_url: imageURL })
                .eq("car_id", car.car_id);

            if (updateError) {
                unavailable.push(
                    `${car.brand} ${car.model} - Supabase update failed`
                );

                console.log(updateError.message);
                continue;
            }

            updated.push(`${car.brand} ${car.model}`);

            console.log("Image updated.");

        } catch (error) {
            unavailable.push(
                `${car.brand} ${car.model} - ${error.message}`
            );

            console.log("Error:", error.message);
        }
    }

    console.log("\n========== IMAGE CHECK REPORT ==========");

    console.log(`Total cars: ${cars.length}`);
    console.log(`Images updated: ${updated.length}`);
    console.log(`Images not confirmed: ${unavailable.length}`);

    console.log("\nCars with confirmed images:");

    updated.forEach(name => console.log("✓", name));

    console.log("\nCars without confirmed catalogue images:");

    unavailable.forEach(name => console.log("-", name));

    console.log("\nImage check completed.");
}

updateImages().catch(error => {
    console.error("Image update failed:", error.message);
});