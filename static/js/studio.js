(() => {
  const desk = document.querySelector('.desk');
  const chart = document.querySelector('#sample-chart');
  function draw() {
    const asset = desk.querySelector('[data-asset][aria-pressed=true]');
    const period = Number(desk.querySelector('[data-period][aria-pressed=true]').dataset.period);
    const index = Number(asset.dataset.asset);
    const price = Number(asset.querySelector('strong').textContent.replaceAll(',', ''));
    document.querySelector('#pair').textContent = asset.querySelector('b').textContent;
    // Deterministic sample candles. The last close matches the selected quote.
    let seed = 73 + period * 307 + index * 41;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const bars = [];
    let close = 0;
    for (let i = 0; i < 76; i++) {
      const open = close;
      close += (index === 2 ? -1 : 1) * (1.8 + 4 * Math.cos(i / 4 + period)) + (random() - .5) * 21;
      bars.push({open, close, wick: 2 + random() * 9, volume: 5 + random() * 23 + Math.abs(close - open)});
    }
    const low = Math.min(...bars.map(b => Math.min(b.open,b.close)-b.wick));
    const range = Math.max(...bars.map(b => Math.max(b.open,b.close)+b.wick)) - low;
    const y = value => 200 - (value - low) / range * 180;
    const format = value => value.toLocaleString('en-US',{maximumFractionDigits: index === 2 ? 2 : 0});
    let svg = '';
    for (let i=0; i<5; i++) {
      const h = 14 + i*48;
      svg += `<path d="M0 ${h}H550" stroke="#e8edf5"/><text x="558" y="${h+4}" fill="#697891">${format(price*(1+(y(close)-h)*.00025))}</text>`;
    }
    let avg = '';
    bars.forEach((bar,i) => {
      const x = 5 + i*7.13;
      const top = Math.min(y(bar.open), y(bar.close));
      const height = Math.max(1.5,Math.abs(y(bar.open)-y(bar.close)));
      const color = bar.close >= bar.open ? '#009579' : '#e44860';
      const window = bars.slice(Math.max(0,i-9),i+1);
      avg += x + ',' + y(window.reduce((sum,b)=>sum+b.close,0)/window.length) + ' ';
      svg += `<g fill="${color}"><path d="M${x} ${top-bar.wick}v${height+bar.wick*2}" stroke="${color}"/>
        <rect x="${x-2.6}" y="${top}" width="5.2" height="${height}"/>
        <rect opacity=".42" x="${x-2.6}" y="${259-bar.volume}" width="5.2" height="${bar.volume}"/></g>`;
    });
    chart.innerHTML = svg + `<polyline points="${avg}" stroke="#396cf5" stroke-width="1.7" fill="none"/>
      <path d="M0 ${y(close)}H550" stroke="#396cf5" stroke-dasharray="4 4"/>
      <rect x="551" y="${y(close)-11}" width="68" height="22" rx="4" fill="#285eea"/>
      <text x="585" y="${y(close)+4}" fill="white" text-anchor="middle">${format(price)}</text>`;
  }
  desk.querySelectorAll('button').forEach(button => button.onclick = () => {
    button.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b===button));
    draw();
  });
  draw();

  document.querySelectorAll('.copy-btn').forEach(button => button.onclick = async () => {
    const text = button.parentElement.querySelector('pre').textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
      button.firstElementChild.className = 'bi bi-check-lg';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(button.parentElement.querySelector('pre'));
      button.firstElementChild.className = 'bi bi-exclamation-circle';
    }
    setTimeout(() => button.firstElementChild.className = 'bi bi-clipboard', 1800);
  });
  const menu = document.querySelector('#navbarNav');
  menu.querySelectorAll('a[href*="#"]:not(.dropdown-toggle)').forEach(link => {
    link.onclick = () => window.bootstrap?.Collapse.getInstance(menu)?.hide();
  });
})();
