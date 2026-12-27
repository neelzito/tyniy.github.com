const root = document.documentElement;
const theme = document.querySelector('.theme');
const preference = matchMedia('(prefers-color-scheme: dark)');
function syncTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches;
  root.toggleAttribute('data-dark', dark);
  theme.setAttribute('aria-label', dark ? 'Use light theme' : 'Use dark theme');
  document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
    meta.content = dark ? '#171716' : '#f0eee9';
  });
}
syncTheme();
preference.addEventListener('change', syncTheme);
theme.onclick = () => {
  root.dataset.theme = root.hasAttribute('data-dark') ? 'light' : 'dark';
  try { localStorage.setItem('tyniy-theme', root.dataset.theme); } catch {}
  syncTheme();
};

const menu = document.querySelector('.menu');
const links = document.querySelector('#links');
function showMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
document.addEventListener('click', event => showMenu(menu.contains(event.target) && !links.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav')) showMenu(false);
});

function comparePhotos() {
  const photo = document.querySelector('.photo');
  const range = photo.querySelector('input');
  const samples = document.querySelectorAll('.samples button');
  const images = photo.querySelectorAll('img');
  const gauge = document.querySelector('.gauge');
  const puffinNote = document.querySelector('#source').textContent;
  function split() {
    photo.style.setProperty('--pos', range.value + '%');
    range.setAttribute('aria-valuetext', range.value + '% original');
    photo.querySelector('.before').hidden = range.value < 25;
    photo.querySelector('.after').hidden = range.value > 75;
  }
  range.oninput = split;
  split();
  samples.forEach(button => button.onclick = () => {
    const pine = button.dataset.photo === 'pine';
    samples.forEach(item => item.setAttribute('aria-pressed', item === button));
    images.forEach((image, i) => {
      const version = i ? 'original' : 'tyniy';
      if (pine) {
        image.removeAttribute('srcset');
        image.src = 'assets/detail-' + version + '.jpg';
        image.alt = i
          ? 'Original uncompressed pine cone photo at 9.0 MB'
          : 'Pine cone photo compressed with Tyniy to 2.4 MB with no visible quality loss';
      } else {
        image.srcset = `assets/puffin-${version}-1200.webp 1200w, assets/puffin-${version}.webp 2200w`;
        image.src = 'assets/puffin-' + version + '.webp';
        image.alt = i
          ? 'Original uncompressed puffin photo at 7.23 MB'
          : 'Puffin photo compressed with Tyniy to 511 KB with no visible quality loss';
      }
    });
    const [name, percent, before, after] = pine
      ? ['Pine cone', 73, '9.0 MB', '2.4 MB']
      : ['Puffin', 93, '7.23 MB', '511 KB'];
    photo.querySelector('.before b').textContent = before;
    photo.querySelector('.after b').textContent = after;
    gauge.setAttribute('aria-label', name + ' photo example, ' + percent + '% smaller, from ' + before + ' to ' + after);
    gauge.querySelector('.label').textContent = name + '.jpg';
    gauge.querySelector('strong').firstChild.nodeValue = percent;
    gauge.querySelector('.sizes span:first-child').textContent = before;
    gauge.querySelector('.sizes span:last-child').textContent = after;
    // The dial spans 270 degrees, starting at the lower left.
    gauge.querySelector('.arc').style.strokeDasharray = (percent * 0.75) + ' 100';
    gauge.querySelector('.needle').style.transform = 'rotate(' + (percent * 2.7 - 135) + 'deg)';
    document.querySelector('#source').textContent = pine
      ? 'Full file sizes shown. Both crops were saved at the same JPEG quality for this preview. Photo from Unsplash.'
      : puffinNote;
    range.value = 50;
    split();
  });
}

function gallery() {
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const paging = document.querySelector('.paging');
  const [previous, next] = paging.children;
  let strip;
  function refresh() {
    const edge = strip.scrollWidth - strip.clientWidth;
    paging.hidden = edge < 2;
    previous.disabled = strip.scrollLeft < 2;
    next.disabled = strip.scrollLeft >= edge - 2;
  }
  function select(tab) {
    for (const button of tabs) {
      const current = tab === button;
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.hidden = !current;
      button.tabIndex = current ? 0 : -1;
      button.setAttribute('aria-selected', current);
      if (current) strip = panel;
      panel.onscroll = current ? refresh : null;
    }
    refresh();
  }
  [previous, next].forEach((button, i) => button.onclick = () => {
    const distance = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    strip.scrollBy({left: i ? distance : -distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  tabs.forEach((tab, index) => {
    tab.onclick = () => select(tab);
    tab.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const target = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index];
      select(target);
      target.focus();
    };
  });
  select(tabs[0]);
  window.addEventListener('resize', refresh);
}

function revealSection() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
if (document.querySelector('#compare')) {
  comparePhotos();
  gallery();
  revealSection();
  window.addEventListener('hashchange', revealSection);
}
