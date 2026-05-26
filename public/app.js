// AuraLike Pro Dashboard - Frontend JavaScript

const API_BASE = window.location.origin;

let allSessions = [];
let filteredSessions = [];

// DOM Elements
const totalLikesEl = document.getElementById('total-likes');
const totalCommentsEl = document.getElementById('total-comments');
const totalSavesEl = document.getElementById('total-saves');
const totalSessionsEl = document.getElementById('total-sessions');
const uniqueUsersEl = document.getElementById('unique-users');
const totalPostsEl = document.getElementById('total-posts');
const sessionsTbody = document.getElementById('sessions-tbody');
const filteredCountEl = document.getElementById('filtered-count');
const filterUserEl = document.getElementById('filter-user');
const filterPlatformEl = document.getElementById('filter-platform');
const filterDateEl = document.getElementById('filter-date');
const btnRefresh = document.getElementById('btn-refresh');

// Initialize
async function init() {
  await loadStats();
  await loadSessions();
  setupEventListeners();
  
  // Auto-refresh every 30 seconds
  setInterval(async () => {
    await loadStats();
    await loadSessions();
  }, 30000);
}

// Load overall statistics
async function loadStats() {
  try {
    const response = await fetch(`${API_BASE}/api/stats`);
    const stats = await response.json();
    
    // Update stat cards with animation
    animateValue(totalLikesEl, parseInt(totalLikesEl.textContent) || 0, stats.totalLikes);
    animateValue(totalCommentsEl, parseInt(totalCommentsEl.textContent) || 0, stats.totalComments);
    animateValue(totalSavesEl, parseInt(totalSavesEl.textContent) || 0, stats.totalSaves);
    animateValue(totalSessionsEl, parseInt(totalSessionsEl.textContent) || 0, stats.totalSessions);
    animateValue(uniqueUsersEl, parseInt(uniqueUsersEl.textContent) || 0, stats.uniqueUsers);
    animateValue(totalPostsEl, parseInt(totalPostsEl.textContent) || 0, stats.totalPosts);
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Load all sessions
async function loadSessions() {
  try {
    const response = await fetch(`${API_BASE}/api/sessions`);
    allSessions = await response.json();
    
    // Populate user filter
    populateUserFilter();
    
    // Apply filters and render
    applyFilters();
  } catch (error) {
    console.error('Error loading sessions:', error);
    showError();
  }
}

// Populate user filter dropdown
function populateUserFilter() {
  const uniqueUsers = [...new Set(allSessions.map(s => s.userId))];
  
  // Clear existing options except "All Users"
  filterUserEl.innerHTML = '<option value="">All Users</option>';
  
  // Add user options
  uniqueUsers.forEach(userId => {
    const option = document.createElement('option');
    option.value = userId;
    option.textContent = userId;
    filterUserEl.appendChild(option);
  });
}

// Apply filters
function applyFilters() {
  const userFilter = filterUserEl.value;
  const platformFilter = filterPlatformEl.value;
  const dateFilter = filterDateEl.value;
  
  filteredSessions = allSessions.filter(session => {
    // User filter
    if (userFilter && session.userId !== userFilter) return false;
    
    // Platform filter
    if (platformFilter && session.platform !== platformFilter) return false;
    
    // Date filter
    if (dateFilter) {
      const sessionDate = new Date(session.startTime);
      const now = new Date();
      
      if (dateFilter === 'today') {
        if (sessionDate.toDateString() !== now.toDateString()) return false;
      } else if (dateFilter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (sessionDate < weekAgo) return false;
      } else if (dateFilter === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        if (sessionDate < monthAgo) return false;
      }
    }
    
    return true;
  });
  
  renderSessions();
}

// Render sessions table
function renderSessions() {
  filteredCountEl.textContent = filteredSessions.length;
  
  if (filteredSessions.length === 0) {
    sessionsTbody.innerHTML = `
      <tr class="empty-state">
        <td colspan="9">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <h3>No sessions found</h3>
          <p>Try adjusting your filters or start using the extension</p>
        </td>
      </tr>
    `;
    return;
  }
  
  sessionsTbody.innerHTML = filteredSessions.map(session => {
    const duration = calculateDuration(session.startTime, session.endTime);
    const startTime = formatDateTime(session.startTime);
    
    return `
      <tr>
        <td><strong>${escapeHtml(session.userId)}</strong></td>
        <td><span class="platform-badge ${session.platform}">${session.platform}</span></td>
        <td>${startTime}</td>
        <td>${duration}</td>
        <td><span class="metric-value likes">${session.totalLikes || 0}</span></td>
        <td><span class="metric-value comments">${session.totalComments || 0}</span></td>
        <td><span class="metric-value saves">${session.totalSaves || 0}</span></td>
        <td><span class="metric-value posts">${session.totalPosts || 0}</span></td>
        <td>
          <button class="btn-delete" onclick="deleteSession('${session.id}')">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
}

// Delete session
async function deleteSession(sessionId) {
  if (!confirm('Are you sure you want to delete this session?')) return;
  
  try {
    const response = await fetch(`${API_BASE}/api/sessions/${sessionId}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      await loadStats();
      await loadSessions();
    }
  } catch (error) {
    console.error('Error deleting session:', error);
    alert('Failed to delete session');
  }
}

// Setup event listeners
function setupEventListeners() {
  btnRefresh.addEventListener('click', async () => {
    btnRefresh.disabled = true;
    btnRefresh.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;">
        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
      </svg>
      Refreshing...
    `;
    
    await loadStats();
    await loadSessions();
    
    setTimeout(() => {
      btnRefresh.disabled = false;
      btnRefresh.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
        </svg>
        Refresh
      `;
    }, 500);
  });
  
  filterUserEl.addEventListener('change', applyFilters);
  filterPlatformEl.addEventListener('change', applyFilters);
  filterDateEl.addEventListener('change', applyFilters);
}

// Utility Functions

function calculateDuration(startTime, endTime) {
  if (!endTime) return 'In progress';
  
  const start = new Date(startTime);
  const end = new Date(endTime);
  const diffMs = end - start;
  
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function animateValue(element, start, end, duration = 1000) {
  if (start === end) return;
  
  const range = end - start;
  const increment = range / (duration / 16);
  let current = start;
  
  const timer = setInterval(() => {
    current += increment;
    if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
      current = end;
      clearInterval(timer);
    }
    element.textContent = Math.floor(current).toLocaleString();
  }, 16);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showError() {
  sessionsTbody.innerHTML = `
    <tr class="empty-state">
      <td colspan="9">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <h3>Failed to load sessions</h3>
        <p>Please check if the server is running</p>
      </td>
    </tr>
  `;
}

// Initialize dashboard
init();
