(() => {
  const DOM = {
    taskTitle: document.getElementById('task-title'),
    taskDescription: document.getElementById('task-description'),
    taskTemplate: document.getElementById('task-template'),
    taskTests: document.getElementById('task-tests'),
    taskCounter: document.getElementById('task-counter'),
    codeInput: document.getElementById('code-input'),
    submitBtn: document.getElementById('btn-submit'),
    hintBtn: document.getElementById('btn-hint'),
    prevBtn: document.getElementById('btn-prev'),
    nextBtn: document.getElementById('btn-next'),
    resultPanel: document.getElementById('result-panel'),
    resultIcon: document.getElementById('result-icon'),
    resultText: document.getElementById('result-text'),
    resultErrors: document.getElementById('result-errors'),
    resultHints: document.getElementById('result-hints'),
    loadingOverlay: document.getElementById('loading-overlay'),
    loadingText: document.getElementById('loading-text'),
    errorMessage: document.getElementById('error-message'),
    clippy: document.getElementById('clippy'),
    clippyText: document.getElementById('clippy-text'),
    clippyClose: document.getElementById('clippy-close'),
  };

  const CLIPPY_MESSAGES = {
    idle: ['Привет! Я помогу с задачами', 'Напиши код и нажми "Проверить"'],
    thinking: ['Думаю...', 'Анализирую твой код...'],
    correct: ['Отлично! Всё верно!', 'Молодец! Так держать!'],
    incorrect: ['Есть ошибки, давай исправим', 'Попробуй ещё раз!'],
    hint: ['Лови подсказку!', 'Подсказываю...'],
  };

  function setCharacter(state, message) {
    DOM.clippy.classList.remove('idle', 'thinking', 'correct', 'incorrect', 'hint');
    DOM.clippy.classList.add(state);
    if (message) {
      DOM.clippyText.textContent = message;
    } else {
      const msgs = CLIPPY_MESSAGES[state];
      DOM.clippyText.textContent = msgs[Math.floor(Math.random() * msgs.length)];
    }
  }

  function showError(msg) {
    DOM.errorMessage.textContent = msg;
    DOM.errorMessage.classList.remove('hidden');
    setTimeout(() => DOM.errorMessage.classList.add('hidden'), 5000);
  }

  function showLoading(text) {
    DOM.loadingText.textContent = text || 'Проверяем код...';
    DOM.loadingOverlay.classList.remove('hidden');
    setCharacter('thinking');
  }

  function hideLoading() {
    DOM.loadingOverlay.classList.add('hidden');
  }

  function renderTask() {
    const task = TUTOR.getCurrentTask();
    DOM.taskTitle.textContent = task.title;
    DOM.taskDescription.textContent = task.description;
    DOM.taskTemplate.textContent = task.template || '';
    DOM.taskTests.textContent = task.tests || '';
    DOM.taskCounter.textContent = `${TUTOR.getCurrentIndex() + 1} / ${TUTOR.getTaskCount()}`;
    DOM.codeInput.value = task.template || '';
    DOM.resultPanel.classList.add('hidden');
    DOM.prevBtn.disabled = TUTOR.isFirst();
    DOM.nextBtn.disabled = TUTOR.isLast();

    DOM.codeInput.classList.remove('error', 'success');
    DOM.submitBtn.disabled = false;
    DOM.hintBtn.disabled = false;
    setCharacter('idle');
  }

  function showResult(result) {
    DOM.resultPanel.classList.remove('hidden', 'correct', 'incorrect');

    if (result.correct) {
      DOM.resultPanel.classList.add('correct');
      DOM.resultIcon.textContent = '';
      DOM.resultText.textContent = result.feedback || 'Всё верно! Отличная работа!';
    } else {
      DOM.resultPanel.classList.add('incorrect');
      DOM.resultIcon.textContent = '';
      DOM.resultText.textContent = result.feedback || 'Есть ошибки. Попробуйте исправить.';
    }

    const errorsUl = DOM.resultErrors.querySelector('ul');
    errorsUl.innerHTML = '';
    if (result.errors && result.errors.length > 0) {
      DOM.resultErrors.classList.remove('hidden');
      result.errors.forEach(e => {
        const li = document.createElement('li');
        li.textContent = e;
        errorsUl.appendChild(li);
      });
    } else {
      DOM.resultErrors.classList.add('hidden');
    }

    const hintsUl = DOM.resultHints.querySelector('ul');
    hintsUl.innerHTML = '';
    if (result.hints && result.hints.length > 0) {
      DOM.resultHints.classList.remove('hidden');
      result.hints.forEach(h => {
        const li = document.createElement('li');
        li.textContent = h;
        hintsUl.appendChild(li);
      });
    } else {
      DOM.resultHints.classList.add('hidden');
    }

    DOM.codeInput.classList.remove('error', 'success');
    if (result.correct) {
      DOM.codeInput.classList.add('success');
      setCharacter('correct');
    } else {
      DOM.codeInput.classList.add('error');
      setCharacter('incorrect');
    }
  }

  async function handleSubmit() {
    const code = DOM.codeInput.value.trim();
    if (!code) {
      showError('Напишите код перед проверкой.');
      return;
    }

    const task = TUTOR.getCurrentTask();
    DOM.submitBtn.disabled = true;
    DOM.hintBtn.disabled = true;

    showLoading('Проверяем код...');
    try {
      const result = await AI.checkCode(task, code);
      showResult(result);
    } catch (e) {
      showError('Ошибка при проверке: ' + e.message);
    } finally {
      hideLoading();
      DOM.submitBtn.disabled = false;
      DOM.hintBtn.disabled = false;
    }
  }

  async function handleHint() {
    const code = DOM.codeInput.value.trim();
    const task = TUTOR.getCurrentTask();
    DOM.hintBtn.disabled = true;

    showLoading('Получаем подсказку...');
    try {
      const hint = await AI.getHint(task, code);
      showResult({
        correct: false,
        feedback: 'Подсказка: ' + hint,
        errors: [],
        hints: ['Постарайтесь решить самостоятельно, используя эту подсказку.']
      });
      setCharacter('hint', hint);
    } catch (e) {
      showError('Ошибка при получении подсказки: ' + e.message);
    } finally {
      hideLoading();
      DOM.hintBtn.disabled = false;
    }
  }

  function handlePrev() {
    if (TUTOR.prevTask()) renderTask();
  }

  function handleNext() {
    if (TUTOR.nextTask()) renderTask();
  }

  function handleKeydown(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = DOM.codeInput.selectionStart;
      const end = DOM.codeInput.selectionEnd;
      DOM.codeInput.value = DOM.codeInput.value.substring(0, start) + '  ' + DOM.codeInput.value.substring(end);
      DOM.codeInput.selectionStart = DOM.codeInput.selectionEnd = start + 2;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  }

  function init() {
    if (typeof AI === 'undefined') {
      showError('ai.js не загружен');
      return;
    }
    if (typeof TUTOR === 'undefined') {
      showError('tutor.js не загружен');
      return;
    }

    DOM.submitBtn.addEventListener('click', handleSubmit);
    DOM.hintBtn.addEventListener('click', handleHint);
    DOM.prevBtn.addEventListener('click', handlePrev);
    DOM.nextBtn.addEventListener('click', handleNext);
    DOM.codeInput.addEventListener('keydown', handleKeydown);
    DOM.clippyClose.addEventListener('click', () => DOM.clippy.classList.add('hidden'));
    DOM.clippy.addEventListener('click', () => setCharacter('idle'));

    renderTask();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
