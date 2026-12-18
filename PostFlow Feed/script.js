
const API_URL = "http://127.0.0.1:8000";

// Get HTML elements
const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const uploadSection = document.getElementById("upload-section");
const uploadForm = document.getElementById("upload-form");
const postsContainer = document.getElementById("posts-container");
const logoutBtn = document.getElementById("logout-btn");
const userEmailSpan = document.getElementById("user-email");

// 1. Handle User Login
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    try {
        const response = await fetch(`${API_URL}/auth/jwt/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "Login failed. Check your credentials.");
        }

        const data = await response.json();

        localStorage.setItem("token", data.access_token);

        alert("Login successful!");

        checkAuthStatus();

    } catch (error) {
        console.error("Login error:", error);
        alert(error.message);
    }
});


// 2. Check Authentication Status
function checkAuthStatus() {
    const token = localStorage.getItem("token");

    if (token) {
        loginSection.style.display = "none";
        uploadSection.style.display = "block";
        logoutBtn.style.display = "inline-block";

        fetchFeed();

    } else {
        loginSection.style.display = "block";
        uploadSection.style.display = "none";
        logoutBtn.style.display = "none";

        postsContainer.innerHTML = "<p>Please log in to view the feed.</p>";
    }
}


// 3. Handle User Logout
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.reload();
});


// 4. Fetch and Display Feed
async function fetchFeed() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_URL}/feed`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to fetch feed.");
        }

        const data = await response.json();

        postsContainer.innerHTML = "";

        data.posts.forEach(post => {
            const postElement = document.createElement("div");
            postElement.className = "post-card";

            let mediaContent = "";

            if (post.file_type === "video") {
                mediaContent = `<video src="${post.url}" controls></video>`;
            } else {
                mediaContent = `<img src="${post.url}" alt="Post image">`;
            }

            postElement.innerHTML = `
                <div class="post-header">
                    Posted by: <strong>${post.email}</strong>
                </div>

                <div class="post-content">
                    ${mediaContent}
                </div>

                <div class="post-footer">
                    <p>${post.caption || ""}</p>

                    ${post.is_owner
                        ? `<button class="delete-btn" onclick="deletePost('${post.id}')">Delete Post</button>`
                        : ""}
                </div>
            `;

            postsContainer.appendChild(postElement);
        });

    } catch (error) {
        console.error("Error loading feed:", error);
    }
}


// 5. Handle New Post Upload
uploadForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const caption = document.getElementById("post-caption").value;
    const fileInput = document.getElementById("post-file").files[0];

    const formData = new FormData();

    formData.append("file", fileInput);
    formData.append("caption", caption);

    try {
        const response = await fetch(`${API_URL}/uploads`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error("Failed to upload post.");
        }

        alert("Post uploaded successfully!");

        uploadForm.reset();

        fetchFeed();

    } catch (error) {
        console.error("Upload error:", error);
        alert(error.message);
    }
});


// 6. Handle Deleting a Post
async function deletePost(postId) {
    if (!confirm("Are you sure you want to delete this post?")) {
        return;
    }

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_URL}/posts/${postId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to delete post.");
        }

        alert("Post deleted!");

        fetchFeed();

    } catch (error) {
        console.error("Delete error:", error);
        alert(error.message);
    }
}


// 7. Run Authentication Check on Page Load
checkAuthStatus();
