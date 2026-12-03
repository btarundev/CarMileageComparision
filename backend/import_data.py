
import csv
import os
import re

from database import create_database, get_connection

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CSV_PATH = os.path.join(
    BASE_DIR,
    "luxury_super_hyper_cars_100.csv"
)


def get_number(value):
    if not value:
        return None

    match = re.search(r"\d+(?:\.\d+)?", str(value))

    if match:
        return float(match.group())

    return None


def get_price(value):
    if not value:
        return None

    value = str(value).lower()

    number = get_number(value)

    if number is None:
        return None

    if "crore" in value:
        return number * 10000000

    if "lakh" in value:
        return number * 100000

    return number


def import_cars():

    create_database()

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM cars")

    with open(CSV_PATH, "r", encoding="utf-8-sig") as file:

        reader = csv.DictReader(file)

        required_columns = [
            "Brand", "Model", "Year", "Fuel",
            "Transmission", "Engine",
            "City Mileage/Range",
            "Highway Mileage/Range", "Price"
        ]

        if not all(column in reader.fieldnames for column in required_columns):
            raise ValueError("CSV columns do not match the expected dataset.")

        count = 0

        for row in reader:

            city_value = row["City Mileage/Range"]
            highway_value = row["Highway Mileage/Range"]

            if "km/l" in str(city_value).lower():
                unit = "km/l"
            elif "km/l" in str(highway_value).lower():
                unit = "km/l"
            else:
                unit = "km range"

            cursor.execute("""
                INSERT INTO cars (
                    brand,
                    model,
                    year,
                    fuel_type,
                    transmission,
                    engine_cc,
                    city_mileage,
                    highway_mileage,
                    mileage_unit,
                    ex_showroom_price_inr
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                row["Brand"],
                row["Model"],
                int(row["Year"]),
                row["Fuel"],
                row["Transmission"],
                get_number(row["Engine"]),
                get_number(city_value),
                get_number(highway_value),
                unit,
                get_price(row["Price"])
            ))

            count += 1

    conn.commit()
    conn.close()

    print("Luxury car dataset imported successfully!")
    print("Total cars imported:", count)


if __name__ == "__main__":
    import_cars()
