/* FORGE Coaching — front-end demo logic.
   No network requests: the booking form validates locally and shows a confirmation state. */
(function () {
  'use strict';

  var form = document.getElementById('booking-form');
  if (!form) return;

  var confirmBox = document.getElementById('confirm');
  var confirmName = document.getElementById('confirm-name');
  var confirmList = document.getElementById('confirm-list');
  var againBtn = document.getElementById('again');
  var dateInput = document.getElementById('date');

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // 电话格式：允许 + / 空格 / 连字符 / 括号，数字 7–15 位
  var PHONE_RE = /^[+]?[0-9 ()\-]{7,20}$/;
  function digitsOf(v) { return (v || '').replace(/\D/g, ''); }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  var today = todayISO();
  if (dateInput) dateInput.min = today;   // 过去日期在选择器层面先拦一层，提交时再校验一次

  function setError(id, message) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + '-err');
    if (!input || !err) return;
    if (message) {
      err.textContent = message;
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    } else {
      err.textContent = '';
      err.hidden = true;
      input.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var ok = true;

    var program = document.getElementById('program').value;
    if (!program) { setError('program', 'Choose a program.'); ok = false; } else setError('program', '');

    var date = dateInput.value;
    if (!date) { setError('date', 'Choose a date.'); ok = false; }
    else if (date < today) { setError('date', 'That date has already passed.'); ok = false; }
    else setError('date', '');

    var time = document.getElementById('time').value;
    if (!time) { setError('time', 'Choose a time.'); ok = false; } else setError('time', '');

    var goal = document.getElementById('goal').value;
    if (!goal) { setError('goal', 'Tell us what you are working towards.'); ok = false; } else setError('goal', '');

    var name = document.getElementById('name').value.trim();
    if (!name) { setError('name', 'Please add your name.'); ok = false; } else setError('name', '');

    var email = document.getElementById('email').value.trim();
    if (!email) { setError('email', 'Please add an email address.'); ok = false; }
    else if (!EMAIL_RE.test(email)) { setError('email', 'That email does not look right.'); ok = false; }
    else setError('email', '');

    var phone = document.getElementById('phone').value.trim();
    var digits = digitsOf(phone);
    if (!phone) { setError('phone', 'Please add a phone number.'); ok = false; }
    else if (!PHONE_RE.test(phone) || digits.length < 7 || digits.length > 15) {
      setError('phone', 'Enter a phone number with 7–15 digits.');
      ok = false;
    } else setError('phone', '');

    return ok;
  }

  function row(dl, label, value) {
    var dt = document.createElement('dt');
    dt.textContent = label;
    var dd = document.createElement('dd');
    dd.textContent = value;
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();               // 演示表单：绝不发网络请求
    if (!validate()) {
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }

    confirmName.textContent = document.getElementById('name').value.trim();
    confirmList.textContent = '';
    row(confirmList, 'Program', document.getElementById('program').value);
    row(confirmList, 'When', dateInput.value + ' at ' + document.getElementById('time').value);
    row(confirmList, 'Goal', document.getElementById('goal').value);
    row(confirmList, 'Phone', document.getElementById('phone').value.trim());
    row(confirmList, 'Email', document.getElementById('email').value.trim());

    form.hidden = true;
    confirmBox.hidden = false;
  });

  if (againBtn) {
    againBtn.addEventListener('click', function () {
      form.reset();
      ['program', 'date', 'time', 'goal', 'name', 'phone', 'email'].forEach(function (id) { setError(id, ''); });
      confirmBox.hidden = true;
      form.hidden = false;
      document.getElementById('program').focus();
    });
  }

  // 套餐卡上的按钮：把套餐带进表单
  Array.prototype.forEach.call(document.querySelectorAll('.tier__cta'), function (link) {
    link.addEventListener('click', function () {
      var program = link.getAttribute('data-program');
      var sel = document.getElementById('program');
      if (sel && program) sel.value = program;
    });
  });

  // 输入时清掉该字段的旧报错
  Array.prototype.forEach.call(form.querySelectorAll('input, select'), function (el) {
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true') setError(el.id, '');
    });
    el.addEventListener('change', function () {
      if (el.getAttribute('aria-invalid') === 'true') setError(el.id, '');
    });
  });

  // 滚动渐入：只加 class，不做逐帧动画；无 IntersectionObserver 时直接显示
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (n) { n.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (n) { io.observe(n); });
  }
})();
