
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "cars.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def create_database():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS cars (
            car_id INTEGER PRIMARY KEY,
            brand TEXT,
            model TEXT,
            year INTEGER,
            fuel_type TEXT,
            transmission TEXT,
            engine_cc INTEGER,
            city_mileage REAL,
            highway_mileage REAL,
            mileage_unit TEXT,
            ex_showroom_price_inr REAL
        )
    """)

    conn.commit()
    conn.close()

    print("Database and cars table created successfully!")


if __name__ == "__main__":
    create_database()
