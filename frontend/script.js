const API = 'http://localhost:3000';
let selectedRating = 0;
let allFeedbacks = [];

// Star Rating
document.querySelectorAll('#starRating span').forEach(star => {
  star.addEventListener('click', () => {
    selectedRating = +star.dataset.val;
    document.getElementById('ratingInput').value = selectedRating;
    document.querySelectorAll('#starRating span').forEach(s => {
      s.classList.toggle('active', +s.dataset.val <= selectedRating);
    });
  });
});

// Submit
async function submitFeedback() {
  const name = document.getElementById('nameInput').value.trim();
  const message = document.getElementById('messageInput').value.trim();
  const rating = selectedRating;
  const msg = document.getElementById('formMsg');

  if (!name || !message) { msg.textContent = 'Please fill in all fields.'; return; }

  await fetch(`${API}/addFeedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, message, rating })
  });

  document.getElementById('nameInput').value = '';
  document.getElementById('messageInput').value = '';
  selectedRating = 0;
  document.getElementById('ratingInput').value = 0;
  document.querySelectorAll('#starRating span').forEach(s => s.classList.remove('active'));
  msg.textContent = 'Feedback submitted!';
  setTimeout(() => msg.textContent = '', 3000);
  loadFeedbacks();
}

// Load all feedbacks from server
async function loadFeedbacks() {
  const res = await fetch(`${API}/feedbacks`);
  allFeedbacks = await res.json();
  filterFeedbacks();
}

// Filter locally by name and rating
function filterFeedbacks() {
  const name = document.getElementById('searchName').value.trim().toLowerCase();
  const rating = +document.getElementById('searchRating').value;

  let filtered = allFeedbacks;
  if (name) filtered = filtered.filter(f => f.name.toLowerCase().includes(name));
  if (rating) filtered = filtered.filter(f => f.rating === rating);

  document.getElementById('counter').textContent = `Total Feedbacks: ${filtered.length}`;
  renderFeedbacks(filtered);
}

// Render cards
function renderFeedbacks(data) {
  const list = document.getElementById('feedbackList');
  if (!data.length) { list.innerHTML = '<p>No feedbacks found.</p>'; return; }

  list.innerHTML = data.map(f => {
    const stars = '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating);
    const time = new Date(f.timestamp).toLocaleString();
    return `
      <div class="card">
        <h3>${f.name}</h3>
        <div class="stars">${stars}</div>
        <p>${f.message}</p>
        <div class="time">${time}</div>
        <button onclick="deleteFeedback('${f._id}')">Delete</button>
      </div>`;
  }).join('');
}

// Delete
async function deleteFeedback(id) {
  await fetch(`${API}/feedback/${id}`, { method: 'DELETE' });
  loadFeedbacks();
}

loadFeedbacks();