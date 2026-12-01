const BANK_ID = 'hsth-bs-word-1316';
const ORIGINAL_BANK_ID = 'hsth-bs-word-1364';
const STORAGE='hsth:word-supplement:progress',PREF='hsth:word-supplement:preferences';let S={answers:{},marked:[],wrong:[],session:[],examAnswers:{},examIds:[],mode:'study',current:1,examActive:false,submitted:false,examDone:false,examHistory:[],studyTopic:null};let loadedState=null;let P={theme:'light',reveal:false,instant:true,highlight:true,focus:false};try{const savedV5=JSON.parse(localStorage.getItem(STORAGE)||'null');loadedState=savedV5;S={...S,...(loadedState||{})};const prefsV5=JSON.parse(localStorage.getItem(PREF)||'null');P={...P,...(prefsV5||{})}}catch{}
const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(S));localStorage.setItem(PREF,JSON.stringify(P))}catch{}};

// IDs of retained questions are stable. Retired choices are remapped by text,
// because an old A–D letter may refer to another choice on the retained row.
function migrateRetiredQuestions(data) {
  const mapId = id => RETIRED_QUESTIONS[id]?.[0] ?? Number(id);
  const mapAnswer = (id, answer) => {
    const alias = RETIRED_QUESTIONS[id];
    return alias && typeof answer === 'string' ? alias[1]['ABCD'.indexOf(answer)] ?? answer : answer;
  };
  const mapIds = (ids = []) => [...new Set(ids.map(mapId))];
  const mapAnswers = (records = {}) => {
    const mapped = {};
    for (const [id, answer] of Object.entries(records)) {
      const target = mapId(id);
      if (!Object.hasOwn(mapped, target) || target === Number(id)) mapped[target] = mapAnswer(id, answer);
    }
    return mapped;
  };
  const wrongHistory = {};
  for (const [old, entry] of Object.entries(data.wrongHistory ?? {})) {
    const id = mapId(old);
    const item = wrongHistory[id] ||= { wrong: 0, corrected: 0, attempts: [] };
    item.wrong += entry.wrong;
    item.corrected += entry.corrected;
    for (const attempt of entry.attempts ?? []) {
      item.attempts.push({ ...attempt, answer: mapAnswer(old, attempt.answer) });
    }
  }
  let learning = data.learning;
  if (learning) {
    learning = {
      ...learning,
      ids: mapIds(learning.ids),
      current: mapId(learning.current),
      drafts: mapAnswers(learning.drafts),
      checked: mapIds(learning.checked),
      revealed: mapIds(learning.revealed)
    };
  }
  return {
    ...data, current: mapId(data.current ?? 1), bankRevision: BANK_ID,
    answers: mapAnswers(data.answers), reviewAnswers: mapAnswers(data.reviewAnswers),
    marked: mapIds(data.marked), wrong: mapIds(data.wrong), read: mapIds(data.read),
    session: mapIds(data.session), examIds: mapIds(data.examIds),
    examAnswers: mapAnswers(data.examAnswers), wrongHistory, learning
  };
}
