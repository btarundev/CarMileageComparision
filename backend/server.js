
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const supabase = require("./supabase");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("AutoCompare Node.js Backend is running!");
});

// Get all cars
app.get("/api/cars", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("cars")
            .select("*")
            .order("car_id", { ascending: true });

        if (error) throw error;

        res.json(data);

    } catch (error) {
        console.error("Error loading cars:", error.message);
        res.status(500).json({
            error: "Unable to load cars"
        });
    }
});

// Get one car by ID
app.get("/api/cars/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("cars")
            .select("*")
            .eq("car_id", req.params.id)
            .single();

        if (error) throw error;

        res.json(data);

    } catch (error) {
        res.status(404).json({
            error: "Car not found"
        });
    }
});

// Search cars
app.get("/api/search", async (req, res) => {
    try {
        const search = req.query.q || "";

        const { data, error } = await supabase
            .from("cars")
            .select("*")
            .or(`brand.ilike.%${search}%,model.ilike.%${search}%`);

        if (error) throw error;

        res.json(data);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Search failed"
        });
    }
});

// Compare two cars
app.post("/api/compare", async (req, res) => {
    try {
        const { car1_id, car2_id } = req.body;

        if (!car1_id || !car2_id) {
            return res.status(400).json({
                error: "Please provide both car IDs"
            });
        }

        if (Number(car1_id) === Number(car2_id)) {
            return res.status(400).json({
                error: "Please select two different cars"
            });
        }

        const { data, error } = await supabase
            .from("cars")
            .select("*")
            .in("car_id", [car1_id, car2_id]);

        if (error) throw error;

        const car1 = data.find(
            car => Number(car.car_id) === Number(car1_id)
        );

        const car2 = data.find(
            car => Number(car.car_id) === Number(car2_id)
        );

        if (!car1 || !car2) {
            return res.status(404).json({
                error: "One or both cars were not found"
            });
        }

        res.json({
            car1: car1,
            car2: car2
        });

    } catch (error) {
        console.error("Comparison error:", error.message);

        res.status(500).json({
            error: "Unable to compare cars"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log("--------------------------------");
    console.log("AutoCompare Node.js Server Started");
    console.log(`Server running at http://127.0.0.1:${PORT}`);
    console.log("--------------------------------");
});

