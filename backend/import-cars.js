
require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const supabase = require("./supabase");

// CSV file location
const csvPath = path.join(
    __dirname,
    "luxury_super_hyper_cars_100.csv"
);

// Convert values into numbers
function getNumber(value) {
    const match = String(value || "").match(/\d+(\.\d+)?/);

    return match ? Number(match[0]) : null;
}

// Convert Indian price into rupees
function getPrice(value) {
    const text = String(value || "").toLowerCase();

    const number = getNumber(text);

    if (number === null) {
        return null;
    }

    if (text.includes("crore")) {
        return number * 10000000;
    }

    if (text.includes("lakh")) {
        return number * 100000;
    }

    return number;
}

// Main import function
async function importCars() {
    try {
        console.log("Starting car dataset import...");

        // Check CSV file
        if (!fs.existsSync(csvPath)) {
            throw new Error("CSV file not found: " + csvPath);
        }

        // Read CSV file
        const csvText = fs.readFileSync(csvPath, "utf8");

        const records = parse(csvText, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true
        });

        console.log("CSV records found:", records.length);

        // Convert CSV records into Supabase format
        const cars = records.map(row => {
            const city = row["City Mileage/Range"];
            const highway = row["Highway Mileage/Range"];

            const mileageText =
                String(city || "") + " " + String(highway || "");

            const mileageUnit = mileageText.toLowerCase().includes("km/l")
                ? "km/l"
                : "km range";

            return {
                brand: row["Brand"],
                model: row["Model"],
                year: getNumber(row["Year"]),
                fuel_type: row["Fuel"],
                transmission: row["Transmission"],
                engine_cc: getNumber(row["Engine"]),
                city_mileage: getNumber(city),
                highway_mileage: getNumber(highway),
                mileage_unit: mileageUnit,
                ex_showroom_price_inr: getPrice(row["Price"]),
                horsepower: getNumber(row["Horsepower"]),
                top_speed: row["Top Speed"],
                acceleration_0_100: row["0-100 km/h"],
                category: row["Category"],
                image_url: null
            };
        });

        // Insert cars into Supabase
        // This does not delete existing records.
        const { data, error } = await supabase
            .from("cars")
            .insert(cars)
            .select("car_id");

        if (error) {
            throw error;
        }

        console.log("--------------------------------");
        console.log("Cars imported successfully!");
        console.log("Total cars imported:", data.length);
        console.log("--------------------------------");

    } catch (error) {
        console.error("Import failed:", error.message);
    }
}

// Run import
importCars();
