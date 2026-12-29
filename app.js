async function loadPosts() {
  try {
    const response = await fetch('content/post.json');
    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('Ошибка загрузки лекций:', error);
    return [];
  }
}

// Инициализация главной страницы
async function initCatalog() {
  const grid = document.getElementById('posts-grid');
  if (!grid) return;

  const posts = await loadPosts();
  const filterButtons = document.querySelectorAll('.filter-btn');

  function renderCards(category) {
    grid.innerHTML = '';
    const filtered = category === 'Все' 
      ? posts 
      : posts.filter(post => post.category === category);

    if (filtered.length === 0) {
      grid.innerHTML = '<p style="color: var(--text-muted);">В этой рубрике скоро появятся материалы.</p>';
      return;
    }

    filtered.forEach(post => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div>
          <div class="card-meta">
            <span>${post.category}</span>
            <span>${post.duration || ''}</span>
          </div>
          <h3><a href="article.html?id=${post.id}">${post.title}</a></h3>
          <p>${post.excerpt}</p>
        </div>
        <div class="card-footer">
          <span class="card-price">${post.price}</span>
          <div class="card-actions">
            <a href="article.html?id=${post.id}" class="btn btn-outline">Читать</a>
            <a href="${post.payment_url}" target="_blank" rel="noopener" class="btn btn-buy">Купить</a>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCards(btn.dataset.category);
    });
  });

grid.innerHTML = '<p style="color:var(--text-muted);">Выберите рубрику выше, чтобы открыть материалы.</p>';}

// Инициализация страницы статьи
async function initArticle() {
  const container = document.getElementById('article-content');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const postId = params.get('id');
  const posts = await loadPosts();
  const post = posts.find(p => p.id === postId) || posts[0];

  if (!post) {
    container.innerHTML = '<p>Статья не найдена.</p>';
    return;
  }

  document.title = `${post.title} — Логлайн на салфетке`;
  const renderedBody = typeof marked !== 'undefined' ? marked.parse(post.body) : post.body;

  container.innerHTML = `
    <div class="article-category">${post.category}</div>
    <h1 class="article-title">${post.title}</h1>
    <div class="article-info">Ознакомительный материал к лекции • Длительность полной лекции: ${post.duration || 'по запросу'}</div>
    <div class="article-body">${renderedBody}</div>
    <div class="purchase-box">
      <div class="purchase-box-label">ПОЛНАЯ ВИДЕОЛЕКЦИЯ</div>
      <h3>${post.title}</h3>
      <p>Получите доступ к полной записи лекции, презентации и разбору примеров из фильмов через официальный платёжный бот.</p>
      <div class="purchase-box-bottom">
        <span class="purchase-price">${post.price}</span>
        <a href="${post.payment_url}" target="_blank" rel="noopener" class="btn btn-buy">Перейти к оплате в бот →</a>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  initCatalog();
  initArticle();
});
