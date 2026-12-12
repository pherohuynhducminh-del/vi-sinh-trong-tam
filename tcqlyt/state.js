const BANK_ID = 'tcqlyt-126-v1';
const ORIGINAL_BANK_ID = 'tcqlyt-126-v1';
const STORAGE='tcqlyt:126:progress',PREF='tcqlyt:126:preferences';let S={answers:{},marked:[],wrong:[],session:[],examAnswers:{},examIds:[],mode:'study',current:1,examActive:false,submitted:false,examDone:false,examHistory:[],studyTopic:null};let loadedState=null;let P={theme:'light',reveal:false,instant:true,highlight:true,focus:false};try{const savedV5=JSON.parse(localStorage.getItem(STORAGE)||'null');loadedState=savedV5;S={...S,...(loadedState||{})};const prefsV5=JSON.parse(localStorage.getItem(PREF)||'null');P={...P,...(prefsV5||{})}}catch{}
const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(S));localStorage.setItem(PREF,JSON.stringify(P))}catch{}};

