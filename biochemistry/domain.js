const LETTERS = ['A', 'B', 'C', 'D'];
const QUESTIONS = M1_BANK.map(({ system_id, source, source_id, original }, index) => ({
  id: index + 1,
  system_id,
  source,
  source_id,
  lesson: original.lesson,
  group: original.group,
  question: original.question,
  options: original.options.map((text, index) => ({ label: LETTERS[index], text })),
  multi: false
}));
const KEYS = Object.fromEntries(M1_BANK.map((row, index) => [index + 1, LETTERS[row.original.answer]]));
const topicFor = q => q.lesson;
function foldSearch(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim()}
const STUDY_LEVELS = { 1: 'Nhớ', 2: 'Hiểu và phân biệt', 3: 'Vận dụng' };
const STUDY_METHODS = {
  recall: 'Học thuộc', compare: 'So sánh', map: 'Vẽ sơ đồ',
  calculate: 'Tính toán', scenario: 'Giải tình huống', explain: 'Giải thích nguyên nhân',
  eliminate: 'Loại trừ / xét mệnh đề'
};

function classifyStudyQuestion(question) {
  const stem = foldSearch(question).replace(/\s+/g, ' ');
  if (/\b(tinh (?:so|luong|nong do|tong|gia tri|hieu suat|the tich|khoi luong)|bao nhieu (?:atp|mol|gam)|bao nhieu phan tu (?:atp|nad[h]?))\b/.test(stem) &&
      (/(?:\d|mot phan tu|mot mol|hoan toan|oxy hoa|oxi hoa|thoai hoa|ty le|ti le)/.test(stem) || !stem.includes('bao nhieu'))) {
    return { level: 3, method: 'calculate' };
  }
  if (/\b(benh nhan|nguoi benh|tinh huong|tre so sinh|sau bua an|khi doi|khi nhin doi|khi van dong|sau khi van dong)\b/.test(stem) &&
      /\b(neu|co ket qua|co nong do|du doan|tang|giam|thay doi|phu hop|chan doan|xay ra|vi sao|tai sao)\b/.test(stem)) {
    return { level: 3, method: 'scenario' };
  }
  if (/\b(benh nhan|hoi chung|benh ly|nguoi benh)\b/.test(stem) &&
      /\b(co ket qua|vua co|xet nghiem cho thay|xet nghiem (?:thay|ghi nhan)|nong do .* (?:mmol|mg|g\/l)|trieu chung .* kem)\b/.test(stem)) {
    return { level: 3, method: 'scenario' };
  }
  if (/chon (?:tap hop|to hop) (?:dung|sai)|(?:1[.)].*2[.)].*3[.)])/.test(stem)) {
    return { level: 2, method: 'eliminate' };
  }
  if (/\b(so sanh|phan biet|khac nhau|giong nhau|khac voi|so voi|trai nguoc|tuong dong|uu diem|nhuoc diem|moi quan he giua)\b/.test(stem)) {
    return { level: 2, method: 'compare' };
  }
  if (/\b(thu tu|trinh tu|tiep theo|truoc do|tu .* thanh|duong di|tao thanh .* sau do|thuoc (?:loai|nhom) nao|thuoc loai nao)\b/.test(stem)) {
    return { level: 2, method: 'map' };
  }
  if (/\b(vi sao|tai sao|giai thich|co che|dan den|hau qua|nguyen nhan|moi lien he|lien quan den|nho (?:yeu to|qua trinh)|phu thuoc vao|duoc dieu hoa|uc che|hoat hoa)\b/.test(stem)) {
    return { level: 2, method: 'explain' };
  }
  if (/\b(ngoai tru|loai tru|chon cau sai|chon menh de sai|khong dung)\b/.test(stem)) {
    return { level: 1, method: 'eliminate' };
  }
  return { level: 1, method: 'recall' };
}

const studyProfile = new Map(QUESTIONS.map(q => [q.id, classifyStudyQuestion(q.question)]));
const studyProfileFor = q => studyProfile.get(q.id);
const searchCache=new Map();
function searchText(q){if(!searchCache.has(q.id))searchCache.set(q.id,foldSearch(`Câu ${q.id} ${q.system_id} ${q.lesson} ${q.question} ${q.options.map(o=>o.text).join(' ')}`));return searchCache.get(q.id)}
function matchesSearch(q,t){return !t||(/^(?:cau\s*)?\d+$/.test(t)?q.id===Number(t.replace(/^cau\s*/,'')):searchText(q).includes(t))}
function topicList(){return [...new Set(QUESTIONS.map(topicFor))]}

const questionIndex=new Map(QUESTIONS.map(q=>[q.id,q]));
function activeIds() {
  if (S.mode === 'flashcards') return S.session || [];
  if (S.mode === 'exam') return S.examIds;
  return learningActive() ? S.learning.ids : [];
}
function currentQ(){return qBy(S.current)||QUESTIONS[0]}
function currentAnswer(q) {
  return S.mode === 'exam' ? S.examAnswers[q.id] : learningActive() ? learningDraft(q) : undefined;
}
function hasAnswer(a){return a!=null&&(!Array.isArray(a)||a.length>0)}
function isAnswered(q){return hasAnswer(currentAnswer(q))}
function normalizedKey(q){let k=getKey(q);return k==null?null:(Array.isArray(k)?k:[k]).slice().sort()}
function scoreAnswer(q, answer) {
  const key = normalizedKey(q);
  if (!key || !hasAnswer(answer)) return null;
  if (q.multi) return Array.isArray(answer) && JSON.stringify([...answer].sort()) === JSON.stringify(key);
  return key.includes(answer);
}
function scoreQ(q) { return scoreAnswer(q, currentAnswer(q)); }
function scoreSaved(q) { return scoreAnswer(q, S.answers[q.id]); }
function scoreQExam(q) { return scoreAnswer(q, S.examAnswers[q.id]); }
let timer=null,examRemaining=0;
const qBy=id=>questionIndex.get(Number(id)),getKey=q=>KEYS[q.id]??null;
