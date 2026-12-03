(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  const decks = new Map();
  const flows = {
    vqvae: [
      [1, 'Input matrix', 'Spatial-temporal matrix', 'Represent a 4D object as multi-view images across timesteps, preserving the temporal axis.'],
      [2, 'Discrete tokens', 'Encode and quantize', 'The pretrained UniTok encoder and codebook map the input matrix to discrete tokens. Both remain frozen during 4D VQ-VAE training.'],
      [3, 'Geometry + offsets', 'Decode static geometry and offsets', 'Within the Spatial-Temporal Decoder (STD), the Static GS Generator produces coarse 3D Gaussians. The Spatial-Temporal Offset Predictor (STOP) jointly uses token sequences and static Gaussian features to predict per-timestep offsets.'],
      [4, 'Dynamic Gaussians', 'Recover dynamic 3D Gaussians', 'Adding predicted offsets aligns static Gaussians into a canonical 4D space, establishing explicit point-level correspondence across frames.']
    ],
    star: [
      [5, 'Conditions', 'Prefill conditions', 'Text and video features form the prefill token embeddings and are kept in the KV cache.'],
      [6, 'First group', 'Predict the first timestep', 'Camera and timestep conditions guide prediction of the first group, which contains all multi-view tokens at t = 1.'],
      [7, 'Historical state', 'Aggregate the first predicted group', 'The S-T Container aggregates features from the first predicted group into a compact spatial-temporal state.'],
      [8, 'Next group', 'Condition the next prediction', 'The updated state guides the second token group. This group contains the multi-view tokens for t = 2.'],
      [9, 'Update state', 'Update from historical groups', 'The S-T Container dynamically aggregates and updates effective state features from all prior prediction groups.'],
      [10, 'Propagate', 'Propagate long-term dependencies', 'Repeat state propagation to condition subsequent groups on historical geometric and textural information.'],
      [11, 'Continue to EOS', 'Generate in timestep order', 'Continue predicting token groups until EOS. The trained 4D VQ-VAE decodes the predicted tokens into temporally coherent dynamic 3D Gaussians.']
    ],
    container: [
      [12, 'Cluster + fuse', 'Cluster and merge', 'DPC-KNN groups historical token features with similar geometry and texture. MLP-predicted weights fuse features within each cluster.'],
      [13, 'Refine state', 'Refine the merged features', 'A multi-head attention module refines merged features into the updated spatial-temporal state, which conditions the next token group.'],
      [14, 'Propagate state', 'Maintain long-term dependencies', 'The S-T Container iteratively aggregates and propagates this dynamic state across timesteps without overwhelming the context window. Prefill conditions remain separate.']
    ]
  };
  const frameURL = n => `static/method/step-${String(n).padStart(2, '0')}.webp`;
  class FlowDeck {
    constructor(element) {
      this.el = element;
      this.steps = flows[element.dataset.flow];
      this.index = 0;
      this.frame = 0;
      this.revision = 0;
      this.timer = null;
      this.playing = false;
      this.started = false;
      this.images = [...element.querySelectorAll('.flow-frame')];
      this.playButton = element.querySelector('.flow-play');
      this.previous = element.querySelector('.flow-prev');
      this.next = element.querySelector('.flow-next');
      this.progress = element.querySelector('.flow-progress');
      this.playButton.setAttribute('aria-pressed', 'false');
      this.buttons = this.steps.map((step, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `Step ${i + 1}: ${step[2]}`);
        const number = document.createElement('span');
        number.textContent = String(i + 1).padStart(2, '0');
        button.append(number, document.createTextNode(step[1]));
        if (i === 0) button.setAttribute('aria-current', 'step');
        button.addEventListener('click', () => { this.pause(); this.started = true; this.show(i); });
        this.progress.append(button);
        return button;
      });
      this.previous.addEventListener('click', () => { this.pause(); this.started = true; this.show(this.index - 1); });
      this.next.addEventListener('click', () => { this.pause(); this.started = true; this.show(this.index + 1); });
      element.querySelector('.flow-full').addEventListener('click', () => { this.pause(); this.started = true; this.show(this.steps.length - 1); });
      this.playButton.addEventListener('click', () => this.playing ? this.pause() : this.play());
      this.cache = new Map();
    }
    async ready(i) {
      const url = frameURL(this.steps[i][0]);
      if (!this.cache.has(url)) {
        const image = new Image();
        image.src = url;
        this.cache.set(url, image.decode().catch(() => {}));
      }
      await this.cache.get(url);
      return url;
    }
    async show(index) {
      index = Math.max(0, Math.min(index, this.steps.length - 1));
      this.index = index;
      const revision = ++this.revision;
      const url = await this.ready(index);
      if (revision !== this.revision) return;
      const step = this.steps[index];
      const incoming = 1 - this.frame;
      this.images[incoming].src = url;
      this.images[incoming].alt = `${step[2]}. ${step[3]}`;
      this.images[incoming].removeAttribute('aria-hidden');
      this.images[this.frame].setAttribute('aria-hidden', 'true');
      this.images[this.frame].alt = '';
      this.images[incoming].classList.add('active');
      this.images[this.frame].classList.remove('active');
      this.frame = incoming;
      this.el.querySelector('.flow-count').textContent = `Step ${index + 1} of ${this.steps.length}`;
      this.el.querySelector('.flow-title').textContent = step[2];
      this.el.querySelector('.flow-copy').textContent = step[3];
      this.el.querySelector('.flow-expand').href = url;
      this.previous.disabled = index === 0;
      this.next.disabled = index === this.steps.length - 1;
      this.buttons.forEach((button, i) => i === index ? button.setAttribute('aria-current', 'step') : button.removeAttribute('aria-current'));
      const current = this.buttons[index];
      if (current.offsetLeft < this.progress.scrollLeft || current.offsetLeft + current.offsetWidth > this.progress.scrollLeft + this.progress.clientWidth) {
        this.progress.scrollTo({left: current.offsetLeft - this.progress.offsetLeft - 12, behavior: reduceMotion ? 'instant' : 'smooth'});
      }
      if (!this.playing) this.playButton.textContent = index === this.steps.length - 1 ? 'Replay sequence' : 'Play sequence';
      if (index + 1 < this.steps.length) this.ready(index + 1);
    }
    async play() {
      decks.forEach(deck => { if (deck !== this) deck.pause(); });
      this.started = true;
      this.playing = true;
      this.playButton.textContent = 'Pause sequence';
      this.playButton.setAttribute('aria-pressed', 'true');
      if (this.index === this.steps.length - 1) await this.show(0);
      this.steps.forEach((_, i) => this.ready(i));
      const advance = async () => {
        if (!this.playing) return;
        if (this.index === this.steps.length - 1) { this.pause(); return; }
        await this.show(this.index + 1);
        if (this.playing) this.timer = setTimeout(advance, 3600);
      };
      this.timer = setTimeout(advance, 3600);
    }
    pause() {
      clearTimeout(this.timer);
      this.playing = false;
      this.playButton.setAttribute('aria-pressed', 'false');
      this.playButton.textContent = this.index === this.steps.length - 1 ? 'Replay sequence' : 'Play sequence';
    }
  }
  document.querySelectorAll('.flow-deck').forEach(el => decks.set(el, new FlowDeck(el)));

  document.querySelectorAll('[data-tabs]').forEach(group => {
    const bar = group.querySelector(':scope > [role=tablist]');
    const tabs = [...bar.querySelectorAll('[role=tab]')];
    const activate = tab => {
      tabs.forEach(button => {
        const selected = button === tab;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        panel.hidden = !selected;
        if (!selected) {
          panel.querySelectorAll('video').forEach(video => video.pause());
          panel.querySelectorAll('.flow-deck').forEach(el => decks.get(el)?.pause());
        }
      });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        activate(tabs[next]); tabs[next].focus();
      });
    });
  });

  const hero = document.getElementById('overview-video');
  const sound = document.getElementById('sound-toggle');
  if (reduceMotion || saveData) { hero.autoplay = false; hero.pause(); }
  sound.addEventListener('click', () => { hero.muted = !hero.muted; hero.play().catch(() => {}); });
  hero.addEventListener('volumechange', () => { sound.textContent = hero.muted ? 'Enable sound' : 'Mute sound'; sound.setAttribute('aria-pressed', String(!hero.muted)); });
  document.querySelectorAll('[data-seek]').forEach(button => button.addEventListener('click', () => {
    const seek = () => { hero.currentTime = Number(button.dataset.seek); hero.play().catch(() => {}); };
    if (hero.readyState >= 1) seek(); else { hero.addEventListener('loadedmetadata', seek, {once:true}); hero.load(); }
  }));

  if ('IntersectionObserver' in window) {
    const flowObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      const deck = decks.get(entry.target);
      if (!entry.isIntersecting) deck.pause();
      else if (!deck.started && !reduceMotion && !saveData) deck.play();
    }), {threshold:.45});
    decks.forEach((_, el) => flowObserver.observe(el));
    const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      const video = entry.target;
      if (!entry.isIntersecting) video.pause();
      else if (video !== hero && !reduceMotion && !saveData) video.play().catch(() => {});
    }), {threshold:.35});
    document.querySelectorAll('video').forEach(video => videoObserver.observe(video));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { decks.forEach(deck => deck.pause()); document.querySelectorAll('video').forEach(video => video.pause()); }
  });
  document.getElementById('copy-bibtex').addEventListener('click', async event => {
    const button = event.currentTarget;
    const text = document.getElementById('bibtex').textContent;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement('textarea'); field.value = text; field.style.position = 'fixed'; field.style.top = '-9999px'; document.body.append(field); field.select();
        const copied = document.execCommand('copy'); field.remove(); if (!copied) throw new Error('Copy unavailable');
      }
      button.textContent = 'Copied'; document.getElementById('copy-status').textContent = 'BibTeX copied to clipboard.';
    } catch (_) {
      const range = document.createRange(); range.selectNodeContents(document.getElementById('bibtex')); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      button.textContent = 'Text selected'; document.getElementById('copy-status').textContent = 'BibTeX selected. Use your copy shortcut.';
    }
    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2500);
  });
})();
