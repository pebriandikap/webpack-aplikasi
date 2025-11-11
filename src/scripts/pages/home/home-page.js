import { StoryRepository } from '../../data/repository.js';

export default class HomePage {
  async render() {
    return `
      <section class="home container" aria-labelledby="home-title">
        <h1 id="home-title">Daftar Story</h1>
        <p>Temukan berbagai cerita menarik dari pengguna di sekitar Anda.</p>
        <div id="story-list" class="story-list"></div>
      </section>
    `;
  }

  async afterRender() {
    const container = document.getElementById('story-list');
    container.innerHTML = '<p>Memuat data...</p>';

    const stories = await StoryRepository.getStories();
    if (!stories || stories.length === 0) {
      container.innerHTML = '<p>Tidak ada data story.</p>';
      return;
    }

    container.innerHTML = stories.map(story => `
      <article class="story-card">
        <img src="${story.photoUrl}" alt="${story.name}" loading="lazy">
        <h3>${story.name}</h3>
        <p>${story.description}</p>
      </article>
    `).join('');
  }
}
