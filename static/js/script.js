/* =========================================
   BREWRATE - COFFEE RATING APPLICATION
   ========================================= */

const API = {
    coffees: "/api/coffees",
    vote: "/api/vote",
    leaderboard: "/api/leaderboard"
};

let coffees = [];
let selectedCoffeeId = null;
let selectedRating = 0;
let activeFilter = "all";
let toastTimer;

/* DOM ELEMENTS */

const coffeeGrid = document.getElementById("coffeeGrid");
const coffeeCount = document.getElementById("coffeeCount");
const sortSelect = document.getElementById("sortSelect");

const ratingModal = document.getElementById("ratingModal");
const closeModal = document.getElementById("closeModal");
const modalImage = document.getElementById("modalImage");
const modalCoffeeName = document.getElementById("modalCoffeeName");

const starRating = document.getElementById("starRating");
const ratingLabel = document.getElementById("ratingLabel");
const submitRating = document.getElementById("submitRating");

const leaderboardList = document.getElementById("leaderboardList");
const toast = document.getElementById("toast");

/* HELPERS */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function formatRating(rating) {
    return Number(rating || 0).toFixed(1);
}

function getStars(rating) {
    const rounded = Math.round(Number(rating || 0));

    return Array.from({ length: 5 }, (_, index) =>
        index < rounded ? "★" : "☆"
    ).join("");
}

/* LOAD COFFEES */

async function loadCoffees() {
    coffeeGrid.innerHTML = `
        <div class="loading-state">
            <div class="loader"></div>
            Brewing your coffee collection...
        </div>
    `;

    try {
        const response = await fetch(API.coffees);

        if (!response.ok) {
            throw new Error("Unable to load coffees.");
        }

        const data = await response.json();

        coffees = data.coffees || [];

        coffeeCount.textContent = coffees.length;

        renderCoffees();
        updateHeroStats();

    } catch (error) {
        coffeeGrid.innerHTML = `
            <div class="loading-state">
                Unable to load coffees. Please refresh the page.
            </div>
        `;

        showToast("Could not connect to the server.");
        console.error(error);
    }
}

/* RENDER COFFEE CARDS */

function renderCoffees() {
    let filtered = [...coffees];

    if (activeFilter !== "all") {
        filtered = filtered.filter(coffee =>
            coffee.category.toLowerCase().includes(activeFilter.toLowerCase())
        );
    }

    const sortValue = sortSelect.value;

    if (sortValue === "rating") {
        filtered.sort((a, b) =>
            b.average_rating - a.average_rating
        );
    } else if (sortValue === "votes") {
        filtered.sort((a, b) =>
            b.total_votes - a.total_votes
        );
    } else if (sortValue === "price-low") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === "price-high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    if (filtered.length === 0) {
        coffeeGrid.innerHTML = `
            <div class="loading-state">
                No coffee items found in this category.
            </div>
        `;
        return;
    }

    coffeeGrid.innerHTML = filtered.map(coffee => `
        <article class="coffee-card">

            <div class="coffee-image">
                <img
                    src="${escapeHTML(coffee.image)}"
                    alt="${escapeHTML(coffee.name)}"
                    loading="lazy"
                    onerror="this.src='https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600'"
                >

                <span class="coffee-category">
                    ${escapeHTML(coffee.category)}
                </span>

                <span class="coffee-price">
                    ₹${Number(coffee.price)}
                </span>
            </div>

            <div class="coffee-details">

                <h3>${escapeHTML(coffee.name)}</h3>

                <p class="coffee-description">
                    ${escapeHTML(coffee.description)}
                </p>

                <div class="coffee-rating-row">

                    <div>
                        <div class="rating-stars">
                            ${getStars(coffee.average_rating)}
                        </div>

                        <div class="rating-info">
                            ${formatRating(coffee.average_rating)} / 5
                        </div>
                    </div>

                    <span class="rating-info">
                        ${coffee.total_votes} votes
                    </span>

                </div>

                <button
                    class="rate-button"
                    data-coffee-id="${coffee.id}"
                    ${coffee.has_voted ? "disabled" : ""}
                >
                    ${coffee.has_voted
                        ? "✓ Already Rated"
                        : "★ Rate This Coffee"}
                </button>

            </div>

        </article>
    `).join("");
}

/* HERO STATISTICS */

function updateHeroStats() {
    const totalVotes = coffees.reduce(
        (sum, coffee) => sum + Number(coffee.total_votes),
        0
    );

    const totalVotesElement = document.getElementById("totalVotes");

    if (totalVotesElement) {
        totalVotesElement.textContent = totalVotes;
    }

    const averageElement = document.getElementById("overallRating");

    if (averageElement) {
        const ratedCoffees = coffees.filter(
            coffee => Number(coffee.total_votes) > 0
        );

        const average = ratedCoffees.length
            ? ratedCoffees.reduce(
                (sum, coffee) => sum + Number(coffee.average_rating),
                0
            ) / ratedCoffees.length
            : 0;

        averageElement.textContent = average.toFixed(1);
    }
}

/* FILTER BUTTONS */

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        activeFilter = button.dataset.filter || "all";

        renderCoffees();
    });
});

/* SORT COFFEES */

sortSelect.addEventListener("change", renderCoffees);

/* OPEN RATING MODAL */

coffeeGrid.addEventListener("click", event => {
    const button = event.target.closest(".rate-button");

    if (!button || button.disabled) return;

    const coffeeId = Number(button.dataset.coffeeId);

    const coffee = coffees.find(item => item.id === coffeeId);

    if (!coffee) return;

    openRatingModal(coffee);
});

function openRatingModal(coffee) {
    selectedCoffeeId = coffee.id;
    selectedRating = 0;

    modalImage.src = coffee.image;
    modalImage.alt = coffee.name;

    modalCoffeeName.textContent = coffee.name;

    ratingLabel.textContent = "Select your rating";

    submitRating.disabled = true;

    updateStars();

    ratingModal.classList.add("show");
    document.body.style.overflow = "hidden";
}

/* CLOSE MODAL */

function closeRatingModal() {
    ratingModal.classList.remove("show");
    document.body.style.overflow = "";

    selectedCoffeeId = null;
    selectedRating = 0;
}

closeModal.addEventListener("click", closeRatingModal);

ratingModal.addEventListener("click", event => {
    if (event.target === ratingModal) {
        closeRatingModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeRatingModal();
    }
});

/* STAR RATING */

const ratingMessages = {
    1: "Not my favourite",
    2: "Could be better",
    3: "Pretty good!",
    4: "Really delicious!",
    5: "Absolutely perfect!"
};

starRating.addEventListener("click", event => {
    const button = event.target.closest("button[data-rating]");

    if (!button) return;

    selectedRating = Number(button.dataset.rating);

    ratingLabel.textContent = ratingMessages[selectedRating];

    submitRating.disabled = false;

    updateStars();
});

starRating.addEventListener("mouseover", event => {
    const button = event.target.closest("button[data-rating]");

    if (!button) return;

    const hoverRating = Number(button.dataset.rating);

    starRating.querySelectorAll("button").forEach(star => {
        const value = Number(star.dataset.rating);

        star.classList.toggle("selected", value <= hoverRating);
    });
});

starRating.addEventListener("mouseleave", updateStars);

function updateStars() {
    starRating.querySelectorAll("button").forEach(button => {
        const value = Number(button.dataset.rating);

        button.classList.toggle(
            "selected",
            value <= selectedRating
        );

        button.setAttribute(
            "aria-pressed",
            value === selectedRating ? "true" : "false"
        );
    });
}

/* SUBMIT RATING */

submitRating.addEventListener("click", async () => {
    if (!selectedCoffeeId || selectedRating < 1) {
        showToast("Please select a star rating.");
        return;
    }

    submitRating.disabled = true;
    submitRating.textContent = "Submitting...";

    try {
        const response = await fetch(API.vote, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                coffee_id: selectedCoffeeId,
                rating: selectedRating
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to submit rating.");
        }

        closeRatingModal();

        showToast("☕ " + data.message);

        await loadCoffees();
        await loadLeaderboard();

    } catch (error) {
        showToast(error.message);
        console.error(error);

    } finally {
        submitRating.textContent = "Submit My Rating";
        submitRating.disabled = selectedRating === 0;
    }
});

/* LEADERBOARD */

async function loadLeaderboard() {
    try {
        const response = await fetch(API.leaderboard);

        if (!response.ok) {
            throw new Error("Leaderboard unavailable.");
        }

        const data = await response.json();

        renderLeaderboard(data.leaderboard || []);

    } catch (error) {
        leaderboardList.innerHTML = `
            <div class="loading-state">
                Leaderboard is currently unavailable.
            </div>
        `;

        console.error(error);
    }
}

function renderLeaderboard(items) {
    if (!items.length) {
        leaderboardList.innerHTML = `
            <div class="loading-state">
                Be the first to rate a coffee and appear on the leaderboard!
            </div>
        `;
        return;
    }

    leaderboardList.innerHTML = `
        <div class="leaderboard-header">
            <span>RANK</span>
            <span>COFFEE</span>
            <span>VOTES</span>
            <span>RATING</span>
        </div>

        ${items.map((coffee, index) => `
            <div class="leaderboard-row">

                <span class="rank-number">
                    ${index === 0 ? "♛" : `#${index + 1}`}
                </span>

                <div class="leaderboard-coffee">
                    <img
                        src="${escapeHTML(coffee.image)}"
                        alt="${escapeHTML(coffee.name)}"
                        loading="lazy"
                    >

                    <span>${escapeHTML(coffee.name)}</span>
                </div>

                <span class="leaderboard-votes">
                    ${coffee.total_votes} votes
                </span>

                <span class="leaderboard-rating">
                    ★ ${formatRating(coffee.average_rating)}
                </span>

            </div>
        `).join("")}
    `;
}

/* INITIALIZE APPLICATION */

document.addEventListener("DOMContentLoaded", () => {
    loadCoffees();
    loadLeaderboard();
});