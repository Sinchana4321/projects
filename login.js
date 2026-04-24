// ─────────────────────────────────────────
//  Java Quest - login.js (Updated for Backend)
//  Connects to Node.js + MongoDB backend
// ─────────────────────────────────────────

const API_URL = "http://localhost:3000/api";

function showLogin() {
    document.getElementById("loginBox").style.display = "block";
    document.getElementById("signupBox").style.display = "none";
}

function showSignup() {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("signupBox").style.display = "block";
}

// ─────────────────────────────────────────
//  SIGNUP — sends data to backend API
// ─────────────────────────────────────────
async function signup() {
    const user = document.getElementById("signupUser").value.trim();
    const pass = document.getElementById("signupPass").value;
    const msgEl = document.getElementById("signupMsg");

    if (user === "" || pass === "") {
        msgEl.style.color = "red";
        msgEl.innerText = "Fill all fields!";
        return;
    }

    try {
        msgEl.innerText = "Creating account...";

        const response = await fetch(`${API_URL}/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });

        const data = await response.json();

        if (response.ok) {
            msgEl.style.color = "green";
            msgEl.innerText = data.message;
        } else {
            msgEl.style.color = "red";
            msgEl.innerText = data.message;
        }

    } catch (error) {
        msgEl.style.color = "red";
        msgEl.innerText = "Cannot connect to server. Is it running?";
    }
}

// ─────────────────────────────────────────
//  LOGIN — sends data to backend API
// ─────────────────────────────────────────
async function login() {
    const user = document.getElementById("loginUser").value.trim();
    const pass = document.getElementById("loginPass").value;
    const msgEl = document.getElementById("loginMsg");

    if (user === "" || pass === "") {
        msgEl.style.color = "red";
        msgEl.innerText = "Fill all fields!";
        return;
    }

    try {
        msgEl.innerText = "Logging in...";

        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });

        const data = await response.json();

        if (response.ok) {
            // Save token and username
            localStorage.setItem("token", data.token);
            localStorage.setItem("currentUser", data.username);

            msgEl.style.color = "green";
            msgEl.innerText = "Login successful! Redirecting...";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 800);
        } else {
            msgEl.style.color = "red";
            msgEl.innerText = data.message;
        }

    } catch (error) {
        msgEl.style.color = "red";
        msgEl.innerText = "Cannot connect to server. Is it running?";
    }
}