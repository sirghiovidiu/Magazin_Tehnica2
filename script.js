/* Logica coșului. Stilurile rămân exclusiv în style.css (JS doar comută clase). */
(function () {
  const cart = new Map(); // id -> { name, price, qty }
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString('ro-RO');

  const list = $('cart-list'), empty = $('cart-empty'), summary = $('cart-summary');
  const totalEl = $('cart-total'), countEl = $('cart-count'), note = $('cart-note');

  function render() {
    list.replaceChildren();
    let total = 0, count = 0;

    cart.forEach((item, id) => {
      total += item.price * item.qty;
      count += item.qty;

      const li = document.createElement('li');
      li.className = 'cart-item';

      const name = document.createElement('span');
      name.className = 'cart-item-name';
      name.textContent = item.name;

      const price = document.createElement('span');
      price.className = 'cart-item-price';
      price.textContent = fmt(item.price * item.qty);

      const controls = document.createElement('div');
      controls.className = 'cart-item-controls';

      const minus = button('−', 'qty-btn', 'Scade cantitatea', () => change(id, -1));
      const qty = document.createElement('span');
      qty.className = 'cart-item-qty';
      qty.textContent = item.qty;
      const plus = button('+', 'qty-btn', 'Crește cantitatea', () => change(id, 1));
      const remove = button('Șterge', 'cart-remove', 'Șterge produsul', () => change(id, -item.qty));

      controls.append(minus, qty, plus, remove);
      li.append(name, price, controls);
      list.append(li);
    });

    totalEl.textContent = fmt(total);
    countEl.textContent = count;
    const isEmpty = cart.size === 0;
    empty.classList.toggle('is-hidden', !isEmpty);
    summary.classList.toggle('is-hidden', isEmpty);
  }

  function button(text, cls, label, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }

  function change(id, delta) {
    const item = cart.get(id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart.delete(id);
    note.textContent = '';
    render();
  }

  // Adăugare din catalog
  document.querySelectorAll('.product-card').forEach((card) => {
    const btn = card.querySelector('.btn-buy');
    btn.addEventListener('click', () => {
      if (card.classList.contains('product-card--out-of-stock')) return;
      const id = card.dataset.id;
      const existing = cart.get(id);
      if (existing) existing.qty += 1;
      else cart.set(id, { name: card.dataset.name, price: Number(card.dataset.price), qty: 1 });
      note.textContent = '';
      render();
    });
  });

  // Filtre
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const f = chip.dataset.filter;
      document.querySelectorAll('.filter-chip').forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on);
      });
      document.querySelectorAll('.product-card').forEach((card) => {
        card.classList.toggle('is-hidden', f !== 'all' && card.dataset.category !== f);
      });
    });
  });

  $('cart-clear').addEventListener('click', () => { cart.clear(); note.textContent = ''; render(); });
  $('checkout').addEventListener('click', () => {
    cart.clear();
    render();
    note.textContent = 'Comanda a fost trimisă. Mulțumim pentru achiziție!';
  });

  render();
})();
