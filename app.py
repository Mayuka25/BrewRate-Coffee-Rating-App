from flask import Flask, render_template, request, jsonify, session
import sqlite3
import os
import uuid

app = Flask(__name__)
app.secret_key = "coffee_rating_app_secret_2026"

DATABASE = "coffee.db"

COFFEES = [
    {
        "name": "Espresso",
        "category": "Strong & Bold",
        "description": "A rich, concentrated coffee with an intense flavour.",
        "image": "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600",
        "price": 120
    },
    {
        "name": "Cappuccino",
        "category": "Creamy Classic",
        "description": "Perfectly balanced espresso, steamed milk and foam.",
        "image": "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600",
        "price": 150
    },
    {
        "name": "Latte",
        "category": "Smooth & Creamy",
        "description": "Silky steamed milk blended with delicious espresso.",
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        "price": 160
    },
    {
        "name": "Mocha",
        "category": "Chocolate Delight",
        "description": "A delicious combination of espresso, chocolate and milk.",
        "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
        "price": 180
    },
    {
        "name": "Americano",
        "category": "Light & Smooth",
        "description": "Espresso diluted with hot water for a smooth finish.",
        "image": "https://images.unsplash.com/photo-1551030173-122aabc4489c?w=600",
        "price": 130
    },
    {
        "name": "Cold Coffee",
        "category": "Chilled Favourite",
        "description": "Refreshing iced coffee for a perfect cool break.",
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        "price": 170
    },
    {
        "name": "Flat White",
        "category": "Smooth & Creamy",
        "description": "Velvety microfoam blended with rich espresso.",
        "image": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600",
        "price": 170
    },
    {
        "name": "Caramel Macchiato",
        "category": "Creamy Classic",
        "description": "Espresso layered with milk and sweet caramel.",
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        "price": 190
    },
    {
        "name": "Dalgona Coffee",
        "category": "Creamy Classic",
        "description": "Whipped coffee served over chilled milk.",
        "image": "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600",
        "price": 160
    },
    {
        "name": "Vietnamese Iced Coffee",
        "category": "Chilled Favourite",
        "description": "Strong coffee with condensed milk and ice.",
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        "price": 180
    },
    {
        "name": "Affogato",
        "category": "Chocolate Delight",
        "description": "A scoop of vanilla ice cream topped with espresso.",
        "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600",
        "price": 200
    },
    {
        "name": "Turkish Coffee",
        "category": "Strong & Bold",
        "description": "Traditional finely ground coffee with a bold flavour.",
        "image": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
        "price": 150
    },
    {
        "name": "Irish Coffee",
        "category": "Strong & Bold",
        "description": "Rich coffee with a smooth, creamy finish.",
        "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600",
        "price": 220
    },
    {
        "name": "Cortado",
        "category": "Strong & Bold",
        "description": "Espresso balanced with a small amount of steamed milk.",
        "image": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600",
        "price": 160
    },
    {
        "name": "Cafe au Lait",
        "category": "Creamy Classic",
        "description": "Classic brewed coffee combined with warm milk.",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600",
        "price": 150
    },
    {
        "name": "Cafe Bombon",
        "category": "Creamy Classic",
        "description": "Espresso layered with sweet condensed milk.",
        "image": "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600",
        "price": 190
    },
    {
        "name": "Ristretto",
        "category": "Strong & Bold",
        "description": "A short, concentrated espresso with intense flavour.",
        "image": "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600",
        "price": 130
    },
    {
        "name": "Breve Coffee",
        "category": "Smooth & Creamy",
        "description": "Espresso blended with rich steamed half-and-half.",
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        "price": 190
    },
    {
        "name": "Iced Americano",
        "category": "Chilled Favourite",
        "description": "Refreshing espresso diluted with cold water and ice.",
        "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090b?w=600",
        "price": 150
    },
    {
        "name": "Pumpkin Spice Latte",
        "category": "Smooth & Creamy",
        "description": "Creamy latte with warm pumpkin spice flavours.",
        "image": "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600",
        "price": 210
    }
]


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS coffees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            category TEXT,
            description TEXT,
            image TEXT,
            price INTEGER
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS votes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            coffee_id INTEGER NOT NULL,
            voter_id TEXT NOT NULL,
            rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(coffee_id, voter_id),
            FOREIGN KEY(coffee_id) REFERENCES coffees(id)
        )
    """)

    for coffee in COFFEES:
        conn.execute("""
            INSERT OR IGNORE INTO coffees
            (name, category, description, image, price)
            VALUES (?, ?, ?, ?, ?)
        """, (
            coffee["name"],
            coffee["category"],
            coffee["description"],
            coffee["image"],
            coffee["price"]
        ))

    conn.commit()
    conn.close()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/coffees")
def get_coffees():
    conn = get_db()

    rows = conn.execute("""
        SELECT
            c.*,
            COUNT(v.id) AS total_votes,
            ROUND(AVG(v.rating), 1) AS average_rating
        FROM coffees c
        LEFT JOIN votes v ON c.id = v.coffee_id
        GROUP BY c.id
        ORDER BY average_rating DESC
    """).fetchall()

    voted = session.get("voted_coffees", [])

    result = []

    for row in rows:
        result.append({
            "id": row["id"],
            "name": row["name"],
            "category": row["category"],
            "description": row["description"],
            "image": row["image"],
            "price": row["price"],
            "total_votes": row["total_votes"],
            "average_rating": row["average_rating"] or 0,
            "has_voted": row["id"] in voted
        })

    conn.close()

    return jsonify({
        "success": True,
        "coffees": result
    })


@app.route("/api/vote", methods=["POST"])
def vote():
    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "success": False,
            "message": "Invalid request."
        }), 400

    coffee_id = data.get("coffee_id")
    rating = data.get("rating")

    if not isinstance(coffee_id, int) or isinstance(coffee_id, bool):
        return jsonify({
            "success": False,
            "message": "Invalid coffee selection."
        }), 400

    if not isinstance(rating, int) or isinstance(rating, bool) or rating not in range(1, 6):
        return jsonify({
            "success": False,
            "message": "Please select a rating between 1 and 5."
        }), 400

    voted = session.get("voted_coffees", [])

    if coffee_id in voted:
        return jsonify({
            "success": False,
            "message": "You have already rated this coffee!"
        }), 409

    conn = get_db()

    coffee = conn.execute(
        "SELECT id FROM coffees WHERE id = ?",
        (coffee_id,)
    ).fetchone()

    if not coffee:
        conn.close()
        return jsonify({
            "success": False,
            "message": "Coffee not found."
        }), 404

    voter_id = session.get("voter_id")

    if not voter_id:
        voter_id = str(uuid.uuid4())
        session["voter_id"] = voter_id

    try:
        conn.execute("""
            INSERT INTO votes (coffee_id, voter_id, rating)
            VALUES (?, ?, ?)
        """, (coffee_id, voter_id, rating))

        conn.commit()

        voted.append(coffee_id)
        session["voted_coffees"] = voted

        stats = conn.execute("""
            SELECT COUNT(*) AS total,
                   ROUND(AVG(rating), 1) AS average
            FROM votes
            WHERE coffee_id = ?
        """, (coffee_id,)).fetchone()

        conn.close()

        return jsonify({
            "success": True,
            "message": "Your rating has been submitted!",
            "total_votes": stats["total"],
            "average_rating": stats["average"] or 0
        })

    except sqlite3.IntegrityError:
        conn.close()

        return jsonify({
            "success": False,
            "message": "You have already rated this coffee."
        }), 409


@app.route("/api/leaderboard")
def leaderboard():
    conn = get_db()

    rows = conn.execute("""
        SELECT
            c.id,
            c.name,
            c.image,
            COUNT(v.id) AS total_votes,
            ROUND(AVG(v.rating), 1) AS average_rating
        FROM coffees c
        LEFT JOIN votes v ON c.id = v.coffee_id
        GROUP BY c.id
        ORDER BY average_rating DESC, total_votes DESC
    """).fetchall()

    conn.close()

    return jsonify({
        "success": True,
        "leaderboard": [
            {
                "id": row["id"],
                "name": row["name"],
                "image": row["image"],
                "total_votes": row["total_votes"],
                "average_rating": row["average_rating"] or 0
            }
            for row in rows
        ]
    })


if __name__ == "__main__":
    initialize_database()
    app.run(debug=True)