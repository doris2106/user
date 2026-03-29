// API Base URL
const API_BASE = 'http://localhost:3000/api';

// DOM Elements
const userForm = document.getElementById('userForm');
const editForm = document.getElementById('editForm');
const usersList = document.getElementById('usersList');
const editModal = document.getElementById('editModal');
const toast = document.getElementById('toast');
const loadingSpinner = document.getElementById('loadingSpinner');
const searchName = document.getElementById('searchName');
const filterEmail = document.getElementById('filterEmail');
const minAge = document.getElementById('minAge');
const maxAge = document.getElementById('maxAge');
const searchHobbies = document.getElementById('searchHobbies');
const searchBio = document.getElementById('searchBio');

// Event Listeners
document.addEventListener('DOMContentLoaded', loadUsers);
userForm.addEventListener('submit', handleAddUser);
editForm.addEventListener('submit', handleUpdateUser);
document.getElementById('searchBtn').addEventListener('click', handleSearch);
document.getElementById('filterBtn').addEventListener('click', handleFilter);
document.getElementById('advancedSearchBtn').addEventListener('click', handleAdvancedSearch);

// Modal close
document.querySelector('.close').addEventListener('click', () => {
    editModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        editModal.style.display = 'none';
    }
});

// API Functions
async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    }
}

// Load all users
async function loadUsers() {
    showLoading(true);
    try {
        const users = await apiRequest(`${API_BASE}/users`);
        displayUsers(users);
    } catch (error) {
        console.error('Error loading users:', error);
    } finally {
        showLoading(false);
    }
}

// Display users
function displayUsers(users) {
    usersList.innerHTML = '';

    if (users.length === 0) {
        usersList.innerHTML = '<p class="no-users">No users found</p>';
        updateStats([]);
        return;
    }

    users.forEach(user => {
        const userCard = createUserCard(user);
        usersList.appendChild(userCard);
    });

    updateStats(users);
}

// Update dashboard stats
function updateStats(users) {
    const totalUsers = users.length;
    const activeUsers = users.filter(user => user.age >= 18).length; // Assuming active means 18+
    const newUsers = users.filter(user => {
        const createdDate = new Date(user.createdAt);
        const now = new Date();
        const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        return createdDate >= oneMonthAgo;
    }).length;
    const avgAge = users.length > 0 ? Math.round(users.reduce((sum, user) => sum + (user.age || 0), 0) / users.length) : 0;

    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('activeUsers').textContent = activeUsers;
    document.getElementById('newUsers').textContent = newUsers;
    document.getElementById('avgAge').textContent = avgAge;
}

// Create user card
function createUserCard(user) {
    const card = document.createElement('div');
    card.className = 'user-card';

    const hobbiesHtml = user.hobbies && user.hobbies.length > 0
        ? user.hobbies.map(hobby => `<span class="hobby-tag">${hobby}</span>`).join('')
        : '<em>No hobbies listed</em>';

    card.innerHTML = `
        <div class="user-header">
            <div class="user-name">${user.name}</div>
            <div class="user-actions">
                <button class="btn btn-secondary btn-sm" onclick="editUser('${user._id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser('${user._id}', '${user.name}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
        <div class="user-info">
            <div><strong>Email:</strong> ${user.email}</div>
            <div><strong>Age:</strong> ${user.age || 'Not specified'}</div>
            <div><strong>User ID:</strong> ${user.userId}</div>
            <div><strong>Created:</strong> ${new Date(user.createdAt).toLocaleDateString()}</div>
            <div class="user-hobbies"><strong>Hobbies:</strong> ${hobbiesHtml}</div>
            ${user.bio ? `<div><strong>Bio:</strong> ${user.bio}</div>` : ''}
        </div>
    `;

    return card;
}

// Handle add user
async function handleAddUser(e) {
    e.preventDefault();

    if (!validateForm()) return;

    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        age: document.getElementById('age').value ? parseInt(document.getElementById('age').value) : undefined,
        hobbies: document.getElementById('hobbies').value.split(',').map(h => h.trim()).filter(h => h),
        bio: document.getElementById('bio').value.trim(),
        userId: document.getElementById('userId').value.trim()
    };

    try {
        await apiRequest(`${API_BASE}/addUser`, {
            method: 'POST',
            body: JSON.stringify(formData)
        });

        showToast('User added successfully!', 'success');
        userForm.reset();
        loadUsers();
    } catch (error) {
        console.error('Error adding user:', error);
    }
}

// Handle update user
async function handleUpdateUser(e) {
    e.preventDefault();

    const userId = document.getElementById('editUserId').value;
    const formData = {
        name: document.getElementById('editName').value.trim(),
        email: document.getElementById('editEmail').value.trim(),
        age: document.getElementById('editAge').value ? parseInt(document.getElementById('editAge').value) : undefined,
        hobbies: document.getElementById('editHobbies').value.split(',').map(h => h.trim()).filter(h => h),
        bio: document.getElementById('editBio').value.trim()
    };

    try {
        await apiRequest(`${API_BASE}/updateUser/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(formData)
        });

        showToast('User updated successfully!', 'success');
        editModal.style.display = 'none';
        loadUsers();
    } catch (error) {
        console.error('Error updating user:', error);
    }
}

// Edit user
function editUser(id) {
    // Find user data (in a real app, you'd fetch this from the server)
    const userCard = document.querySelector(`[onclick="editUser('${id}')"]`).closest('.user-card');
    const userName = userCard.querySelector('.user-name').textContent;
    const userInfo = userCard.querySelector('.user-info').children;

    // Extract data from the card
    const email = userInfo[0].textContent.replace('Email: ', '');
    const age = userInfo[1].textContent.replace('Age: ', '').replace('Not specified', '');
    const userId = userInfo[2].textContent.replace('User ID: ', '');
    const hobbies = userCard.querySelector('.user-hobbies').textContent.replace('Hobbies: ', '');
    const bio = userInfo.length > 4 ? userInfo[4].textContent.replace('Bio: ', '') : '';

    // Populate edit form
    document.getElementById('editUserId').value = id;
    document.getElementById('editName').value = userName;
    document.getElementById('editEmail').value = email;
    document.getElementById('editAge').value = age;
    document.getElementById('editHobbies').value = hobbies.includes('No hobbies') ? '' : hobbies;
    document.getElementById('editBio').value = bio;

    editModal.style.display = 'block';
}

// Delete user
async function deleteUser(id, name) {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
        await apiRequest(`${API_BASE}/deleteUser/${id}`, {
            method: 'DELETE'
        });

        showToast('User deleted successfully!', 'success');
        loadUsers();
    } catch (error) {
        console.error('Error deleting user:', error);
    }
}

// Handle search
async function handleSearch() {
    const name = searchName.value.trim();
    if (!name) {
        loadUsers();
        return;
    }

    showLoading(true);
    try {
        const users = await apiRequest(`${API_BASE}/search/name?name=${encodeURIComponent(name)}`);
        displayUsers(users);
    } catch (error) {
        console.error('Error searching users:', error);
    } finally {
        showLoading(false);
    }
}

// Handle filter
async function handleFilter() {
    const email = filterEmail.value.trim();
    const minAgeVal = minAge.value;
    const maxAgeVal = maxAge.value;

    let query = '';
    if (email) query += `email=${encodeURIComponent(email)}&`;
    if (minAgeVal) query += `minAge=${minAgeVal}&`;
    if (maxAgeVal) query += `maxAge=${maxAgeVal}&`;

    if (!query) {
        loadUsers();
        return;
    }

    showLoading(true);
    try {
        const users = await apiRequest(`${API_BASE}/filter/email-age?${query.slice(0, -1)}`);
        displayUsers(users);
    } catch (error) {
        console.error('Error filtering users:', error);
    } finally {
        showLoading(false);
    }
}

// Handle advanced search
async function handleAdvancedSearch() {
    const hobbies = searchHobbies.value.trim();
    const bio = searchBio.value.trim();

    if (!hobbies && !bio) {
        loadUsers();
        return;
    }

    showLoading(true);
    try {
        let users = [];
        if (hobbies) {
            users = await apiRequest(`${API_BASE}/search/hobbies?hobbies=${encodeURIComponent(hobbies)}`);
        } else if (bio) {
            users = await apiRequest(`${API_BASE}/search/bio?text=${encodeURIComponent(bio)}`);
        }
        displayUsers(users);
    } catch (error) {
        console.error('Error in advanced search:', error);
    } finally {
        showLoading(false);
    }
}

// Form validation
function validateForm() {
    let isValid = true;

    // Clear previous errors
    document.querySelectorAll('.error').forEach(el => el.textContent = '');

    // Name validation
    const name = document.getElementById('name').value.trim();
    if (name.length < 3) {
        document.getElementById('nameError').textContent = 'Name must be at least 3 characters';
        isValid = false;
    }

    // Email validation
    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email';
        isValid = false;
    }

    // Age validation
    const age = document.getElementById('age').value;
    if (age && (age < 0 || age > 120)) {
        document.getElementById('ageError').textContent = 'Age must be between 0 and 120';
        isValid = false;
    }

    // User ID validation
    const userId = document.getElementById('userId').value.trim();
    if (!userId) {
        document.getElementById('userIdError').textContent = 'User ID is required';
        isValid = false;
    }

    return isValid;
}

// Show loading spinner
function showLoading(show) {
    loadingSpinner.style.display = show ? 'block' : 'none';
}

// Show toast notification
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Sidebar navigation interactivity and show/hide sections
const sidebarLinks = document.querySelectorAll('.sidebar nav a');
const sections = [
    document.getElementById('users-section'),
    document.getElementById('settings-section'),
    document.getElementById('analytics-section')
];
function showSection(idx) {
    sections.forEach((sec, i) => {
        if (sec) sec.style.display = (i === idx) ? '' : 'none';
    });
}
sidebarLinks.forEach((link, idx) => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        sidebarLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        showSection(idx);
        if (sections[idx]) {
            sections[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
// Animated sidebar indicator
const nav = document.querySelector('.sidebar nav');
const indicator = document.querySelector('.sidebar-indicator') || document.createElement('div');
indicator.className = 'sidebar-indicator';
if (!document.querySelector('.sidebar-indicator')) nav.appendChild(indicator);
function moveIndicator() {
    const active = document.querySelector('.sidebar nav a.active');
    if (active) {
        indicator.style.top = (active.offsetTop) + 'px';
        indicator.style.height = active.offsetHeight + 'px';
    }
}
moveIndicator();
sidebarLinks.forEach(link => link.addEventListener('click', moveIndicator));
window.addEventListener('resize', moveIndicator);
// Show users section by default
showSection(0);

// Add active effect to stat cards (like image 2)
document.querySelectorAll('.stat-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        document.querySelectorAll('.stat-card').forEach(c => c.classList.remove('active'));
        this.classList.add('active');
    });
    card.addEventListener('mouseleave', function() {
        this.classList.remove('active');
    });
});