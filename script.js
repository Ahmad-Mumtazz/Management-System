const totalusers = document.getElementById("totalUsers");
const favoriteCount = document.getElementById("favoriteUsers");
const errorBox = document.getElementById("errorBox");
const retryBtn = document.getElementById("retryBtn");
const userContainer = document.getElementById("usersContainer");
const profileModal = document.getElementById("profileModal");
const closeBtn = document.getElementById("closeModal");
const details = document.getElementById("profileDetails");
const search = document.getElementById("searchInput");
const loadBtn = document.getElementById("loadBtn");
const loading = document.getElementById("loading");
let users = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
const API_URL = "https://jsonplaceholder.typicode.com/users";
async function fetchUsers() {
    if (search.value.trim() === "") {
        return;
    }
    try {
        loading.classList.remove("hidden");
        errorBox.classList.add("hidden");
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("Failed to fetch users");
        }
        users = await response.json();
        const value = search.value.toLowerCase();
        const filteredUsers = users.filter(user => {
            return (
                user.name.toLowerCase().includes(value) ||
                user.username.toLowerCase().includes(value) ||
                user.email.toLowerCase().includes(value)
            );
        });
        if (filteredUsers.length === 0) {
            errorBox.textContent = "No user found";
            errorBox.classList.remove("hidden");
            return;
        }
        renderUsers(filteredUsers);
        updateStats();
    }
    catch (error) {
        errorBox.classList.remove("hidden");
        console.log(error);
    }
    finally {
        loading.classList.add("hidden");
    }
}
search.addEventListener("keydown", (event) => {
    if (event.key === "Enter"){
        loadBtn.click();
    }
});
function renderUsers(usersArray) {
    userContainer.innerHTML = "";
    usersArray.forEach(user => {
        const card = createUserCard(user);
        userContainer.appendChild(card);
    });
}
function createUserCard(user) {
    const card = document.createElement("div");
    card.classList.add("user-card");
    const isFavorite = favorites.includes(user.id);
    card.innerHTML = 
        `<div class="avatar">
        ${user.name.charAt(0)}
        </div>
        <h2>${user.name}</h2>
        <p>@${user.username}</p>
        <p>${user.email}</p>
        <p>${user.address.city}</p>
        <div class="card-actions">
            <button class="profile-btn">
                View Profile
            </button>
            <button class="favorite-btn">
                ${isFavorite ? "❤️" : "♡"}
            </button>
        </div>`;
    const profileBtn = card.querySelector(".profile-btn");
    profileBtn.addEventListener("click", () => {
        showProfile(user);
    });
    const favoriteBtn = card.querySelector(".favorite-btn");
    favoriteBtn.addEventListener("click", () => {
        toggleFavorite(user.id);
        renderUsers(users);
    });
    return card;
}
function searchUsers(){
    if (users.length === 0){
        return;
    }
    const value = search.value.toLowerCase();
    const filteredUsers = users.filter(user => {
        return (
            user.name.toLowerCase().includes(value)||
            user.username.toLowerCase().includes(value) ||
            user.email.toLowerCase().includes(value)
        );
    });
    renderUsers(filteredUsers);
}
function showProfile(user) {
    details.innerHTML = `
        <h2>${user.name}</h2>
        <p>Username: ${user.username}</p>
        <p>Email: ${user.email}</p>
        <p>Phone: ${user.phone}</p>
        <p>Website: ${user.website}</p>
        <p>Company: ${user.company.name}</p>
        <p>Address: ${user.address.city}</p>
    `;
    profileModal.classList.remove("hidden");
}
function closeProfile() {
    profileModal.classList.add("hidden");
}
function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(userId => userId !== id);
    }
    else {
        favorites.push(id);
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateStats();
}
function updateStats() {
    totalusers.textContent = users.length;
    favoriteCount.textContent = favorites.length;
}
loadBtn.addEventListener("click", fetchUsers);
retryBtn.addEventListener("click", fetchUsers);
search.addEventListener("input", searchUsers);
closeBtn.addEventListener("click", closeProfile);