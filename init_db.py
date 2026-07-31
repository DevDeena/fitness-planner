import sqlite3

print("Running DB setup...")

conn = sqlite3.connect('database.db')
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    password TEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    age INTEGER,
    height REAL,
    weight REAL,
    bmi REAL
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    steps INTEGER,
    workout TEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS diet (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    food TEXT,
    calories INTEGER
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    step_goal INTEGER,
    weight_goal REAL
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS social (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    status TEXT
)
""")

conn.commit()
conn.close()

print("Database and tables created successfully!")