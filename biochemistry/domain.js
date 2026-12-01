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
const QUESTION_TYPES = {
  binary: 'Đúng/Sai', statements: 'Mệnh đề', four: 'Bốn phương án khác'
};
function questionForm(q) {
  const labels = q.options.map(option => foldSearch(option.text).replace(/[.!?]+$/, ''));
  if (labels.length === 2 && labels.includes('dung') && labels.includes('sai')) return 'binary';
  const stem = foldSearch(q.question);
  const numbered = [...stem.matchAll(/(?:^|[\s;:])(?:\(([1-9])\)|([1-9])[.)])(?=\s*\p{L})/gu)]
    .map(match => match[1] || match[2]);
  const numericChoices = labels.filter(choice => /^[1-9](?:\s*(?:[,;+-]|va)\s*[1-9])+[.! ]*$/.test(choice)).length;
  if (/\bmenh de\b/.test(stem) || (new Set(numbered).size >= 2 && numericChoices >= 2)) return 'statements';
  return q.options.length === 4 ? 'four' : 'other';
}
const questionForms = new Map(QUESTIONS.map(q => [q.id, questionForm(q)]));
const typeMatches = (q, type) => type === 'all' || questionForms.get(q.id) === type;

// Reviewed pairs and one triplet from Doi_chieu_cau_trung_Hoa_Sinh_Thuc_Hanh.csv.
const reviewedDuplicateIds = [
  ["BS-01-001", "BS-01-020"],
  ["BS-01-055", "BS-10-052"],
  ["BS-02-034", "BS-02-086"],
  ["BS-02-037", "BS-02-089"],
  ["BS-02-041", "BS-06-096"],
  ["BS-02-063", "BS-07-153"],
  ["BS-02-069", "BS-11-062"],
  ["BS-02-081", "BS-02-104"],
  ["BS-03-009", "BS-03-035"],
  ["BS-03-017", "BS-03-040"],
  ["BS-03-020", "BS-03-094"],
  ["BS-03-088", "BS-03-091"],
  ["BS-04-020", "BS-04-033"],
  ["BS-04-029", "BS-04-055"],
  ["BS-04-051", "BS-04-058"],
  ["BS-04-063", "BS-04-109"],
  ["BS-04-108", "BS-04-125"],
  ["BS-04-130", "BS-12-065"],
  ["BS-05-001", "BS-05-095"],
  ["BS-06-001", "BS-06-021"],
  ["BS-06-011", "BS-06-035"],
  ["BS-06-012", "BS-06-022"],
  ["BS-06-018", "BS-06-046"],
  ["BS-06-037", "BS-11-018"],
  ["BS-06-056", "BS-12-004"],
  ["BS-06-077", "BS-06-108"],
  ["BS-07-011", "BS-07-043"],
  ["BS-07-017", "BS-07-093"],
  ["BS-07-022", "BS-07-096"],
  ["BS-07-047", "BS-07-050"],
  ["BS-07-059", "BS-07-140"],
  ["BS-07-074", "BS-07-098"],
  ["BS-07-078", "BS-07-079"],
  ["BS-07-105", "BS-07-133"],
  ["BS-08-013", "BS-08-093"],
  ["BS-08-040", "BS-08-128"],
  ["BS-09-016", "BS-12-036"],
  ["BS-09-017", "BS-12-044"],
  ["BS-09-029", "BS-12-090"],
  ["BS-09-032", "BS-11-007"],
  ["BS-09-035", "BS-11-036"],
  ["BS-11-012", "BS-11-037"],
  ["BS-12-094", "BS-12-121"],
  ["BS-13-006", "BS-13-036"],
  ["BS-13-007", "BS-13-017", "BS-13-019"],
  ["BS-13-010", "BS-13-011"],
  ["BS-13-026", "BS-13-056"],
];
const duplicatesBySystemId = new Map();
function duplicateGroup(q) {
  return duplicatesBySystemId.get(q.system_id) || [];
}
const questionIdentity = q => duplicateGroup(q)[0]?.system_id || q.system_id;
function filterDuplicates(pool, mode) {
  if (mode === 'only') return pool.filter(q => duplicateGroup(q).length > 1);
  if (mode !== 'skip') return pool;
  const seen = new Set();
  return pool.filter(q => {
    const identity = questionIdentity(q);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}

// The categories use the original lesson. The first matching subject is a study aid.
const sectionRules = [
  [['Sinh nguyên tố và sinh phân tử',/nguyen to|vi luong|sinh phan tu/],['Loại phản ứng và cân bằng',/phan ung|oxy hoa|oxi hoa/],['Chuyển hóa và tổ chức cơ thể',/dong hoa|di hoa|chuyen hoa|bao quan|te bao/]],
  [['Hormone và tín hiệu',/hormon|noi tiet/],['Vitamin, coenzym và cộng tố',/vitamin|coenzym|cong to/],['Cấu tạo và phân loại enzym',/cau tao|phan loai|nhom enzym|co chat/],['Động học và điều hòa enzym',/hoat tinh|uc che|dong hoc|michaelis|km |vmax/]],
  [['Oxy hóa–khử và thế năng',/the nang|electron|oxy hoa.*khu|oxi hoa.*khu/],['Chu trình Krebs',/krebs|krep|citrat|oxaloacetat/],['Chuỗi hô hấp và tạo ATP',/chuoi ho hap|phosphoryl|atp|cytochrom/]],
  [['Glycogen và tân tạo glucose',/glycogen|tan tao|cori/],['Đường phân và số phận pyruvat',/duong phan|pyruvat|lactat|hexose di|hexose diphosphat/],['Đường pentose phosphat',/pentose phosphat|nadph|hexose mono/],['Cấu tạo và tính chất glucid',/sacchar|monosac|disac|polysac|tinh bot|cellulose|duong khu|dong phan/]],
  [['Vận chuyển và lipoprotein',/lipoprotein|chylomicron|hdl|ldl|vldl/],['Thoái hóa lipid và thể ceton',/beta|ceton|thoai hoa|carnitin/],['Tổng hợp lipid và cholesterol',/tong hop|cholesterol|malonyl/],['Cấu tạo và tính chất lipid',/cau tao|lien ket|acid beo|triglycerid|phospholipid|phan loai/]],
  [['Thoái hóa acid amin và chu trình urê',/chu trinh ure|nh3|amoniac|chuyen amin|khu amin|kh-?u carboxyl|acid cetonic/],['Cấu trúc protein và liên kết peptid',/cau truc|cau tao|peptid|biuret|bien tinh/],['Tính chất acid amin và phản ứng',/acid amin|dien cuc|dien tich|isoelec|phan ung/]],
  [['Tổng hợp và thoái hóa nucleotid',/purin|pyrimidin|acid uric|thoai hoa|salvage/],['Nhân đôi, phiên mã và dịch mã',/nhan doi|sao chep|phien ma|dich ma|ribosom|dna polymerase|rna polymerase/],['Cấu tạo ADN, ARN và nucleotid',/adn|arn|dna|rna|nucleot|polynucleot/]],
  [['Thoái hóa hem và bilirubin',/bilirubin|vang da|biliverdin|urobilin/],['Tổng hợp hem và porphyrin',/porphyrin|porphin|tong hop hem|ala synth/],['Hemoglobin và gắn oxy',/hemoglobin|hb|oxy|histon|histidin/]],
  [['Điều hòa lúc no và lúc đói',/insulin|glucagon|sau bua an|nhin doi|luc no|khi doi/],['Gan, khử độc và chức năng cơ quan',/gan|khu doc|than|co quan/],['Liên hệ giữa các đường chuyển hóa',/glucid|lipid|protid|acid amin|chuyen hoa|acetyl/]],
  [['Hemoglobin, bilirubin và hồng cầu',/bilirubin|hemoglobin|hong cau|vang da/],['Protein và thành phần huyết tương',/albumin|globulin|huyet tuong|protein/],['Đệm, đông máu và xét nghiệm',/dong mau|he dem|xet nghiem|ph |toan kiem/]],
  [['Dịch não tủy và dịch bạch huyết',/nao tuy|brain tuy|bach huyet/],['Dịch thấm, dịch tiết và thanh mạc',/dich tham|dich tiet|mang phoi|mang bung|seag/],['Thành phần dịch và trao đổi dịch',/gian bao|dich co the|nong do|huyet tuong|tham thau/]],
  [['Lọc cầu thận và chức năng ống thận',/cau than|ong than|thanh thai|tai hap thu|inulin/],['Thành phần nước tiểu',/ure|glucose|ceton|thanh phan|ty trong|ti trong/],['Xét nghiệm và bất thường',/protein nieu|dam nieu|xet nghiem|benh nhan|benh ly|hoi chung/]],
  [['Nước, khoang dịch và áp suất thẩm thấu',/nang luong|phan bo nuoc|khoang dich|tham thau|nuoc trong/],['Natri, kali và các ion',/natri|kali|na\+|k\+|clo|ion/],['Rối loạn điện giải và bù dịch',/bu dich|mat nuoc|roi loan|uu truong|nhuoc truong|dang truong/]]
];
function studySection(q, rules) {
  const stem = foldSearch(q.question);
  const title = rules.find(([, pattern]) => pattern.test(stem))?.[0] || 'Câu tổng hợp và ghi nhớ';
  return q.lesson + ' › ' + title;
}
const studySections = new Map();
function sectionsFor(lesson) { return studySections.get(lesson) || []; }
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

topicList().forEach((lesson, index) => {
  const rules = sectionRules[index] || [];
  const groups = new Map();
  for (const q of QUESTIONS.filter(question => question.lesson === lesson)) {
    const scope = studySection(q, rules);
    if (!groups.has(scope)) groups.set(scope, []);
    groups.get(scope).push(q);
  }
  const names = [...rules.map(([title]) => title), 'Câu tổng hợp và ghi nhớ'];
  studySections.set(lesson, names.flatMap(name => {
    const scope = lesson + ' › ' + name;
    return groups.has(scope) ? [{ scope, name, questions: groups.get(scope) }] : [];
  }));
});
const questionsBySystemId = new Map(QUESTIONS.map(q => [q.system_id, q]));
for (const ids of reviewedDuplicateIds) {
  const questions = ids.map(id => questionsBySystemId.get(id));
  if (questions.some(q => !q)) throw new Error('Mã câu trùng không có trong ngân hàng');
  for (const id of ids) duplicatesBySystemId.set(id, questions);
}
