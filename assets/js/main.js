// ロード画面を消す・メニュー開閉・スクロールで出てくる動き・雪
(function () {
  document.documentElement.classList.add('js'); // JS が動くときだけ、作品のタイルを「ポンと出す」ために隠しておく
  var loader = document.getElementById('loader');
  var shownAt = Date.now();
  var MIN_MS = 1400; // 演出のため、最低これだけは見せる

  function hideLoader() {
    if (!loader) return;
    var wait = Math.max(0, MIN_MS - (Date.now() - shownAt));
    setTimeout(function () {
      loader.classList.add('is-hidden');
      document.body.classList.add('is-loaded');
    }, wait);
  }
  if (document.readyState === 'complete') hideLoader();
  else window.addEventListener('load', hideLoader);

  document.addEventListener('DOMContentLoaded', function () {
    // メニュー（スマホ）
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.site-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open);
      });
      nav.addEventListener('click', function () { nav.classList.remove('is-open'); });
    }

    // スクロールで、ふわっと出てくる
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
        });
      }, { threshold: 0.15 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add('is-visible'); });
    }

    // 作品のタイル: 見えたら、少しずつ時間をずらしてポンと出す
    var tiles = document.querySelectorAll('.tile');
    if ('IntersectionObserver' in window) {
      var shown = 0;
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          setTimeout(function () { el.classList.add('is-in'); }, (shown++ % 3) * 120);
          tio.unobserve(el);
        });
      }, { threshold: 0.2 });
      tiles.forEach(function (el) { tio.observe(el); });
    } else {
      tiles.forEach(function (el) { el.classList.add('is-in'); });
    }

    // ペンギンをクリックすると、手をふる（絵を交互に切りかえる）
    var penguin = document.getElementById('penguin');
    if (penguin) {
      var idle = penguin.getAttribute('src');
      var frames = penguin.dataset.wave.split(',');
      frames.forEach(function (f) { new Image().src = f; }); // 先に読み込んでおく
      var hello = document.querySelector('.bubble-small');
      var helloText = hello ? hello.textContent : '';
      var waving = false;
      function wave() {
        if (waving) return;
        waving = true;
        if (hello) hello.textContent = 'やっほー！';
        var n = 0, total = 8; // 絵を8回切りかえる（約2.4秒）
        var timer = setInterval(function () {
          if (n >= total) {
            clearInterval(timer);
            penguin.src = idle;
            if (hello) hello.textContent = helloText;
            waving = false;
            return;
          }
          penguin.src = frames[n % frames.length];
          n++;
        }, 300);
      }
      penguin.addEventListener('click', wave);
      penguin.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wave(); }
      });
    }


    // ツールのカード: サムネをクリックすると、大きい画像が切りかわる
    document.querySelectorAll('.tool').forEach(function (card) {
      var main = card.querySelector('.tool-main');
      var thumbs = card.querySelectorAll('.tool-thumbs button');
      if (!main) return;
      thumbs.forEach(function (b) {
        b.addEventListener('click', function () {
          main.src = b.dataset.src; main.alt = b.dataset.alt;
          thumbs.forEach(function (o) { o.classList.remove('is-on'); });
          b.classList.add('is-on');
        });
      });
    });

    // バナー: クリックすると、大きく表示する。横に「想定の依頼」と「工夫したところ」を出す（画像・外側・Esc・×で閉じる）
    var openers = document.querySelectorAll('.banner-open');
    if (openers.length && window.HTMLDialogElement) {
      var box = document.createElement('dialog');
      box.className = 'banner-lightbox';
      box.innerHTML = '<button type="button" class="banner-close" aria-label="閉じる">×</button>' +
        '<div class="lb-inner"><div class="lb-img"><img alt=""></div>' +
        '<div class="lb-text"><h4></h4><h5>想定の依頼</h5><p class="lb-ask"></p><h5>工夫したところ</h5><p class="lb-point"></p></div></div>';
      document.body.appendChild(box);
      var big = box.querySelector('.lb-img img');
      openers.forEach(function (b) {
        b.addEventListener('click', function () {
          big.src = b.dataset.full; big.alt = b.dataset.title || '';
          box.querySelector('h4').textContent = b.dataset.title || '';
          box.querySelector('.lb-ask').textContent = b.dataset.ask || '';
          box.querySelector('.lb-point').textContent = b.dataset.point || '';
          box.showModal();
        });
      });
      box.querySelector('.banner-close').addEventListener('click', function () { box.close(); });
      box.querySelector('.lb-img').addEventListener('click', function () { box.close(); });
      // ダイアログの外（暗いところ）をクリックしても閉じる
      box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    }

    // 雪（動きを減らす設定の人には出さない）
    var snow = document.querySelector('.snowfall');
    if (snow && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (var i = 0; i < 40; i++) {
        var s = document.createElement('i');
        s.style.left = Math.random() * 100 + '%';
        s.style.animationDuration = (6 + Math.random() * 8) + 's';
        s.style.animationDelay = (-Math.random() * 12) + 's';
        s.style.setProperty('--size', (4 + Math.random() * 7) + 'px');
        snow.appendChild(s);
      }
    }
  });
})();
