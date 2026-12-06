// home.js - fills the carousel on the homepage with the latest posts.

import { loadPosts, createCard } from './posts.js';

const ROOT = './';
const HOW_MANY = 6;

const track = document.getElementById('carousel-track');

try {
  const posts = await loadPosts(ROOT);
  track.replaceChildren(...posts.slice(0, HOW_MANY).map(post => createCard(post, ROOT)));
} catch (error) {
  track.textContent = 'The posts could not be loaded. Try refreshing the page.';
  console.error(error);
}

// Previous / next buttons scroll the track by most of its visible width
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function scrollTrack(direction) {
  track.scrollBy({
    left: direction * track.clientWidth * 0.8,
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
}
document.getElementById('carousel-prev').addEventListener('click', () => scrollTrack(-1));
document.getElementById('carousel-next').addEventListener('click', () => scrollTrack(1));
