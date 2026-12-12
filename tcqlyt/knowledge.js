const KNOWLEDGE_TITLES = {
  recall: 'Học thuộc nhanh',
  compare: 'Học so sánh',
  statements: 'Mệnh đề đúng – sai'
};
let statementPosition = 0;
let statementChoice = null;

function sourceButtons(ids) {
  return (Array.isArray(ids) ? ids : [ids]).map(id =>
    `<button class="source-link" data-source-question="${id}">Câu nguồn ${id}</button>`
  ).join('');
}

function renderKnowledge() {
  $('knowledgeTitle').textContent = KNOWLEDGE_TITLES[S.mode];
  const panel = $('knowledgeContent');
  if (S.mode === 'recall') {
    panel.innerHTML = '<p class="muted">Ôn các mốc và số liệu theo tài liệu nguồn.</p>' +
      RECALL_CARDS.map(([ids, prompt, answer]) => `<details class="knowledge-item">
        <summary>${esc(prompt)}</summary><p class="knowledge-answer">${markText(answer)}</p>
        ${sourceButtons(ids)}</details>`).join('');
  } else if (S.mode === 'compare') {
    panel.innerHTML = COMPARISON_CARDS.map(([title, rows]) => `<article class="knowledge-item">
      <h3>${esc(title)}</h3><dl>${rows.map(([term, answer, ids]) =>
        `<dt>${esc(term)}</dt><dd>${esc(answer)} <span class="source-links">${sourceButtons(ids)}</span></dd>`
      ).join('')}</dl></article>`).join('');
  } else {
    renderStatement();
  }
}

function renderStatement() {
  const [id, prompt, correct, explanation] = STATEMENT_CARDS[statementPosition];
  const feedback = statementChoice == null ? '' : `<div class="feedback ${statementChoice === correct ? 'correct' : 'incorrect'}" role="status">
    <strong>${statementChoice === correct ? 'Chính xác' : 'Chưa chính xác'}</strong>
    <p>Mệnh đề ${correct ? 'đúng' : 'sai'}. ${esc(explanation)}</p>${sourceButtons(id)}</div>`;
  $('knowledgeContent').innerHTML = `<p class="muted">Mệnh đề luyện tập từ câu nguồn · ${statementPosition + 1}/${STATEMENT_CARDS.length}</p>
    <p class="question">${markText(prompt)}</p>
    <div class="statement-choices">
      <button data-verdict="true" aria-pressed="${statementChoice === true}">Đúng</button>
      <button data-verdict="false" aria-pressed="${statementChoice === false}">Sai</button>
    </div>${feedback}
    <div class="controls"><button data-step="-1" ${statementPosition === 0 ? 'disabled' : ''}>← Trước</button>
    <button data-step="1" ${statementPosition === STATEMENT_CARDS.length - 1 ? 'disabled' : ''}>Tiếp →</button></div>`;
}

function handleKnowledgeClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.sourceQuestion) {
    $('answerSearch').value = button.dataset.sourceQuestion;
    navigate('answers', { keepSearch: true });
  } else if (button.dataset.verdict) {
    statementChoice = button.dataset.verdict === 'true';
    renderStatement();
    $('knowledgeContent').querySelector(`[data-verdict="${button.dataset.verdict}"]`).focus({ preventScroll: true });
  } else if (button.dataset.step) {
    const next = statementPosition + Number(button.dataset.step);
    if (next < 0 || next >= STATEMENT_CARDS.length) return;
    statementPosition = next;
    statementChoice = null;
    renderStatement();
    $('knowledgeContent').querySelector('[data-verdict]').focus({ preventScroll: true });
  }
}
