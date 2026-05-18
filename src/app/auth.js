// auth.js - Verificar autenticación y redirigir si es necesario

function checkAuth() {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        // No autenticado - redirigir al login
        window.location.href = './login.html';
        return false;
    }

    try {
        const userData = JSON.parse(user);
        return userData;
    } catch (e) {
        localStorage.clear();
        window.location.href = './login.html';
        return false;
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = './login.html';
}

// Obtener usuario autenticado
function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Obtener token
function getAuthToken() {
    return localStorage.getItem('authToken');
}

// Hacer request autenticado
async function fetchWithAuth(url, options = {}) {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    // Si 401, redirigir al login
    if (response.status === 401) {
        logout();
        return null;
    }

    return response;
}
