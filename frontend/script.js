const API_URL = "https://carmileagecomparision.onrender.com/api";

let allCars = [];

let cityChart = null;
let highwayChart = null;
let priceChart = null;


// ======================================
// FORMAT FUNCTIONS
// ======================================

function formatPrice(price) {
    const amount = Number(price);

    if (!Number.isFinite(amount)) {
        return "Not available";
    }

    return "₹" + amount.toLocaleString("en-IN");
}

function formatValue(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }

    return value;
}


// ======================================
// LOAD CARS FROM BACKEND
// ======================================

async function loadCars() {
    const status = document.getElementById("status");
    const carList = document.getElementById("carList");

    try {
        status.textContent = "Loading cars...";

        const response = await fetch(`${API_URL}/cars`);

        if (!response.ok) {
            throw new Error("Unable to load cars.");
        }

        allCars = await response.json();

        populateDropdowns(allCars);
        populateBrandFilter(allCars);
        displayCars(allCars);

        status.textContent =
            `Successfully loaded ${allCars.length} cars!`;

    } catch (error) {
        console.error(error);

        status.textContent =
            "Cannot connect to backend. Please start Node.js server.";

        carList.textContent = "Unable to load cars.";
    }
}


// ======================================
// COMPARISON DROPDOWNS
// ======================================

function populateDropdowns(cars) {
    const car1 = document.getElementById("car1");
    const car2 = document.getElementById("car2");

    car1.innerHTML = '<option value="">Select First Car</option>';
    car2.innerHTML = '<option value="">Select Second Car</option>';

    cars.forEach(car => {
        const option1 = document.createElement("option");

        option1.value = car.car_id;
        option1.textContent =
            `${car.brand} ${car.model} (${car.year})`;

        const option2 = option1.cloneNode(true);

        car1.appendChild(option1);
        car2.appendChild(option2);
    });
}


// ======================================
// BRAND FILTER
// ======================================

function populateBrandFilter(cars) {
    const brandFilter = document.getElementById("brandFilter");

    brandFilter.innerHTML =
        '<option value="All">All Brands</option>';

    const brands = [...new Set(
        cars.map(car => car.brand).filter(Boolean)
    )].sort();

    brands.forEach(brand => {
        const option = document.createElement("option");

        option.value = brand;
        option.textContent = brand;

        brandFilter.appendChild(option);
    });
}


// ======================================
// IMAGE FALLBACK
// ======================================

function showImageFallback(container) {
    container.innerHTML = `
        <div class="image-unavailable">
            <span style="font-size:35px;">🚘</span>
            <span>Image unavailable</span>
        </div>
    `;
}


// ======================================
// CREATE CAR IMAGE
// ======================================


function createCarImage(car) {
    const container = document.createElement("div");

    container.className = "car-image-wrap";

    const imageUrl = String(car.image_url || "").trim();

    if (!imageUrl) {
        console.error("Missing image URL:", car.brand, car.model);
        showImageFallback(container);
        return container;
    }

    const image = document.createElement("img");

    image.src = imageUrl;
    image.alt = `${car.brand} ${car.model} ${car.year}`;
    image.className = "car-image";
    image.loading = "lazy";

    image.onerror = function () {
        console.error(
            "CAR IMAGE FAILED:",
            car.brand,
            car.model,
            imageUrl
        );

        showImageFallback(container);
    };

    container.appendChild(image);

    return container;
}



// ============================ ==========
// CREATE EXPLORE CAR CARD
// ======================================

function createCarCard(car) {
    const card = document.createElement("div");

    card.className = "car-card";

    card.appendChild(createCarImage(car));

    const title = document.createElement("h3");

    title.textContent = `${car.brand} ${car.model}`;

    const category = document.createElement("span");

    category.className = "car-category";
    category.textContent = formatValue(car.category);

    const year = document.createElement("p");

    year.textContent = `Year: ${formatValue(car.year)}`;

    const fuel = document.createElement("p");

    fuel.textContent = `Fuel: ${formatValue(car.fuel_type)}`;

    const transmission = document.createElement("p");

    transmission.textContent =
        `Transmission: ${formatValue(car.transmission)}`;

    const engine = document.createElement("p");

    engine.textContent =
        `Engine: ${formatValue(car.engine_cc)} CC`;

    const city = document.createElement("p");

    city.textContent =
        `City: ${formatValue(car.city_mileage)} ${formatValue(car.mileage_unit)}`;

    const highway = document.createElement("p");

    highway.textContent =
        `Highway/Range: ${formatValue(car.highway_mileage)} ${formatValue(car.mileage_unit)}`;

    const price = document.createElement("p");

    price.className = "car-price";
    price.textContent =
        formatPrice(car.ex_showroom_price_inr);

    card.append(
        title,
        category,
        year,
        fuel,
        transmission,
        engine,
        city,
        highway,
        price
    );

    return card;
}


// ======================================
// DISPLAY ALL CAR CARDS
// ======================================

function displayCars(cars) {
    const carList = document.getElementById("carList");

    const carCount = document.getElementById("carCount");

    carList.innerHTML = "";

    carCount.textContent =
        `Showing ${cars.length} of ${allCars.length} cars`;

    if (cars.length === 0) {
        carList.textContent = "No cars match your search.";
        return;
    }

    cars.forEach(car => {
        carList.appendChild(createCarCard(car));
    });
}


// ======================================
// SEARCH AND FILTER
// ======================================

function filterCars() {
    const search = document
        .getElementById("searchInput")
        .value.trim()
        .toLowerCase();

    const selectedBrand =
        document.getElementById("brandFilter").value;

    const selectedFuel =
        document.getElementById("fuelFilter").value;

    const filteredCars = allCars.filter(car => {
        const brand = String(car.brand || "").toLowerCase();

        const model = String(car.model || "").toLowerCase();

        const fuel = String(car.fuel_type || "");

        const matchesSearch =
            brand.includes(search) ||
            model.includes(search);

        const matchesBrand =
            selectedBrand === "All" ||
            car.brand === selectedBrand;

        const matchesFuel =
            selectedFuel === "All" ||
            fuel === selectedFuel;

        return matchesSearch && matchesBrand && matchesFuel;
    });

    displayCars(filteredCars);
}


// ======================================
// CREATE COMPARISON RESULT CARD
// ======================================

function createResultCard(car) {
    const card = document.createElement("div");

    card.className = "result-card";

    card.appendChild(createCarImage(car));

    const title = document.createElement("h3");

    title.textContent = `${car.brand} ${car.model}`;

    card.appendChild(title);

    const specifications = [
        ["Year", car.year],
        ["Fuel", car.fuel_type],
        ["Transmission", car.transmission],
        ["Engine", `${formatValue(car.engine_cc)} CC`],
        [
            "City Mileage/Range",
            `${formatValue(car.city_mileage)} ${formatValue(car.mileage_unit)}`
        ],
        [
            "Highway Mileage/Range",
            `${formatValue(car.highway_mileage)} ${formatValue(car.mileage_unit)}`
        ],
        ["Price", formatPrice(car.ex_showroom_price_inr)]
    ];

    specifications.forEach(item => {
        const paragraph = document.createElement("p");

        paragraph.textContent =
            `${item[0]}: ${formatValue(item[1])}`;

        card.appendChild(paragraph);
    });

    return card;
}


// ======================================
// COMPARISON RESULT
// ======================================

function showWinner(car1, car2, results) {
    const winnerBox = document.createElement("div");

    winnerBox.className = "winner";

    const heading = document.createElement("h3");

    heading.textContent = "Comparison Result";

    const message = document.createElement("p");

    if (
        car1.fuel_type !== car2.fuel_type ||
        car1.mileage_unit !== car2.mileage_unit
    ) {
        message.textContent =
            "Different fuel types or measurement units cannot be directly compared.";
    } else {
        const value1 = Number(car1.highway_mileage);

        const value2 = Number(car2.highway_mileage);

        if (!Number.isFinite(value1) || !Number.isFinite(value2)) {
            message.textContent =
                "Mileage information is not available for a reliable comparison.";
        } else if (value1 > value2) {
            message.textContent =
                `${car1.brand} ${car1.model} has the higher listed highway mileage/range.`;
        } else if (value2 > value1) {
            message.textContent =
                `${car2.brand} ${car2.model} has the higher listed highway mileage/range.`;
        } else {
            message.textContent =
                "Both cars have the same listed highway mileage/range.";
        }
    }

    winnerBox.append(heading, message);

    results.appendChild(winnerBox);
}


// ======================================
// COMPARE TWO CARS
// ======================================

async function compareCars() {
    const car1Id = document.getElementById("car1").value;

    const car2Id = document.getElementById("car2").value;

    const status = document.getElementById("status");

    const results = document.getElementById("results");

    const chartContainer =
        document.querySelector(".chart-container");

    results.innerHTML = "";

    chartContainer.style.display = "none";

    if (!car1Id || !car2Id) {
        status.textContent = "Please select both cars.";
        return;
    }

    if (car1Id === car2Id) {
        status.textContent =
            "Please select two different cars.";
        return;
    }

    status.textContent = "Comparing cars...";

    try {
        const response = await fetch(`${API_URL}/compare`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                car1_id: Number(car1Id),
                car2_id: Number(car2Id)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Comparison failed."
            );
        }

        const car1 = data.car1;

        const car2 = data.car2;

        const resultGrid = document.createElement("div");

        resultGrid.className = "result-grid";

        resultGrid.append(
            createResultCard(car1),
            createResultCard(car2)
        );

        results.appendChild(resultGrid);

        showWinner(car1, car2, results);

        drawComparisonChart(car1, car2);

        status.textContent =
            "Comparison completed successfully!";

    } catch (error) {
        console.error(error);

        status.textContent = error.message;
    }
}


// ======================================
// DRAW COMPARISON CHARTS
// ======================================

function drawComparisonChart(car1, car2) {
    const container =
        document.querySelector(".chart-container");

    container.style.display = "block";

    if (cityChart) cityChart.destroy();

    if (highwayChart) highwayChart.destroy();

    if (priceChart) priceChart.destroy();

    const names = [
        `${car1.brand} ${car1.model}`,
        `${car2.brand} ${car2.model}`
    ];

    function createChart(canvasId, title, values, unit) {
        return new Chart(
            document.getElementById(canvasId),
            {
                type: "bar",

                data: {
                    labels: names,

                    datasets: [{
                        label: `${title} (${unit})`,

                        data: values,

                        backgroundColor: [
                            "#19834b",
                            "#f0a43c"
                        ],

                        borderRadius: 7
                    }]
                },

                options: {
                    responsive: true,

                    plugins: {
                        legend: {
                            display: false
                        },

                        title: {
                            display: true,
                            text: title
                        }
                    },

                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            }
        );
    }

    cityChart = createChart(
        "cityChart",
        "City Mileage / Range",
        [
            Number(car1.city_mileage),
            Number(car2.city_mileage)
        ],
        car1.mileage_unit || ""
    );

    highwayChart = createChart(
        "highwayChart",
        "Highway Mileage / Range",
        [
            Number(car1.highway_mileage),
            Number(car2.highway_mileage)
        ],
        car1.mileage_unit || ""
    );

    priceChart = createChart(
        "priceChart",
        "Ex-showroom Price",
        [
            Number(car1.ex_showroom_price_inr),
            Number(car2.ex_showroom_price_inr)
        ],
        "INR"
    );
}


// ======================================
// EVENT LISTENERS
// ======================================

document.getElementById("compareBtn")
    .addEventListener("click", compareCars);

document.getElementById("searchInput")
    .addEventListener("input", filterCars);

document.getElementById("brandFilter")
    .addEventListener("change", filterCars);

document.getElementById("fuelFilter")
    .addEventListener("change", filterCars);


// ======================================
// START APPLICATION
// ======================================

loadCars();

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});