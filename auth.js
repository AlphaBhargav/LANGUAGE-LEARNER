
const client = window.supabaseClient;

if (!client) {
    throw new Error("Supabase is not connected. Check supabase.js.");
}

// ===============================
// SIGNUP
// ===============================

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;

        const button = document.getElementById("signupBtn");
        const message = document.getElementById("signupMessage");

        button.disabled = true;
        button.textContent = "Creating Account...";
        message.textContent = "";

        try {
            // Clear any previous local session
            await client.auth.signOut({ scope: "local" });

            const { data, error } = await client.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name
                    }
                }
            });

            if (error) throw error;

            if (data.session && data.user) {
                message.style.color = "#22c55e";
                message.textContent = "Account created successfully!";

                window.location.replace("dashboard.html");
            } else {
                message.style.color = "#fbbf24";
                message.textContent =
                    "Account created! Please verify your email before logging in.";

                button.disabled = false;
                button.textContent = "Create Account";
            }

        } catch (error) {
            message.style.color = "#f87171";
            message.textContent = error.message;

            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}


// ===============================
// LOGIN
// ===============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const button = document.getElementById("loginBtn");
        const message = document.getElementById("loginMessage");

        button.disabled = true;
        button.textContent = "Logging In...";
        message.textContent = "";

        try {
            // Remove the previously active local account
            await client.auth.signOut({ scope: "local" });

            // Login with the requested account
            const { data, error } =
                await client.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) throw error;

            if (!data.user) {
                throw new Error("Unable to identify logged-in user.");
            }

            message.style.color = "#22c55e";
            message.textContent = "Login successful!";

            window.location.replace("home.html");

        } catch (error) {
            message.style.color = "#f87171";
            message.textContent = error.message;

            button.disabled = false;
            button.textContent = "Login";
        }
    });
}


// ===============================
// CHECK LOGIN FOR PROTECTED PAGES
// ===============================

async function checkLogin() {
    const { data, error } = await client.auth.getUser();

    if (error || !data.user) {
        window.location.replace("login.html");
    }
}

const currentPage = window.location.pathname;

if (
    currentPage.endsWith("dashboard.html") ||
    currentPage.endsWith("profile.html")
) {
    checkLogin();
}


// ===============================
// LOGOUT FUNCTION
// ===============================

window.logoutUser = async function () {
    const { error } = await client.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    window.location.replace("login.html");
};
