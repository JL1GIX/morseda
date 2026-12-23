// ── Morse code ─────────────────────────────────────────────────────────────────
const MORSE_CODE = {
    'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---',
    'K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-',
    'U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..',
    '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....',
    '6':'-....','7':'--...','8':'---..','9':'----.',
    '/':'-..-.', // ポータブル
};

// ── 和文モールス符号(Wabun code) ─────────────────────────────────────────────────
// 複数の独立したソース（和文モールス符号のWikipedia表・CW入門サイト等）を突き合わせて
// 検証済みの、濁点・半濁点・長音符を含む標準的な和文モールス符号表。
// 対応範囲: 基本48音（ん含む）＋濁音・半濁音（例: カ+濁点→ガ）＋長音符(ー)。
// 対応していないもの: 小書き文字(ッ・ャ・ュ・ョ・ァ・ィ・ゥ・ェ・ォ)・促音。
// これらに固有の和文モールス符号は存在しない（電信では通常、本来のカナの符号で代用される）ため、
// v1では単語リスト側でこれらの文字を含む単語を避けることで対応している。
const WABUN_BASE_CODE = {
    'ア':'--.--','イ':'.-','ウ':'..-','エ':'-.---','オ':'.-...',
    'カ':'.-..','キ':'-.-..','ク':'...-','ケ':'-.--','コ':'----',
    'サ':'-.-.-','シ':'--.-.','ス':'---.-','セ':'.---.','ソ':'---.',
    'タ':'-.','チ':'..-.','ツ':'.--.','テ':'.-.--','ト':'..-..',
    'ナ':'.-.','ニ':'-.-.','ヌ':'....','ネ':'--.-','ノ':'..--',
    'ハ':'-...','ヒ':'--..-','フ':'--..','ヘ':'.','ホ':'-..',
    'マ':'-..-','ミ':'..-.-','ム':'-','メ':'-...-','モ':'-..-.',
    'ヤ':'.--','ユ':'-..--','ヨ':'--',
    'ラ':'...','リ':'--.','ル':'-.--.','レ':'---','ロ':'.-.-',
    'ワ':'-.-','ヰ':'.-..-','ヱ':'.--..','ヲ':'.---','ン':'.-.-.',
};
// 濁点(゛)・半濁点(゜)の符号。濁音・半濁音は電信上、基本カナの符号を送った後、通常の
// 文字間ギャップを置いてこの符号を続けて送る「2つの符号群」として扱う（例: ガ＝「カ」＋
// 間隔＋「゛」の2群）。1つの符号として連結してしまうと、他の基本カナの符号と偶然一致する
// 場合がある（例: ハ「－・・・」とダ＝タ「－・」＋濁点「・・」を連結した「－・・・」が同じ
// になってしまう）ため、2群に分けることで曖昧さを避けている。
const WABUN_DAKUTEN_CODE = '..';
const WABUN_HANDAKUTEN_CODE = '..--.';
// 濁点・半濁点が付けられる基本カナの対応表（かな入力UI・濁音/半濁音の2群展開に使用）
const WABUN_DAKUTEN_MAP = { 'カ':'ガ','キ':'ギ','ク':'グ','ケ':'ゲ','コ':'ゴ','サ':'ザ','シ':'ジ','ス':'ズ','セ':'ゼ','ソ':'ゾ','タ':'ダ','チ':'ヂ','ツ':'ヅ','テ':'デ','ト':'ド','ハ':'バ','ヒ':'ビ','フ':'ブ','ヘ':'ベ','ホ':'ボ' };
const WABUN_HANDAKUTEN_MAP = { 'ハ':'パ','ヒ':'ピ','フ':'プ','ヘ':'ペ','ホ':'ポ' };
// 逆引き（濁音・半濁音カナ→元の基本カナ）。2群展開・かな入力UIで使用。
const WABUN_DAKUTEN_BASE_OF = {};
Object.entries(WABUN_DAKUTEN_MAP).forEach(([base, voiced]) => { WABUN_DAKUTEN_BASE_OF[voiced] = base; });
const WABUN_HANDAKUTEN_BASE_OF = {};
Object.entries(WABUN_HANDAKUTEN_MAP).forEach(([base, voiced]) => { WABUN_HANDAKUTEN_BASE_OF[voiced] = base; });
// 長音符(ー)は濁音・半濁音と違い基本カナの変形ではなく、単独の文字として独自の符号を持つ。
const WABUN_CHOON_CODE = '.--.-';

// WABUN_MORSE_CODE: 実際に1つの符号群として送出・判定する文字の符号表。
// 基本48音＋長音符(ー)に加え、濁点(゛)・半濁点(゜)そのものも「1つの符号群」として含む
// （濁音・半濁音のカナ自体はここには含まない。2群に展開して扱うため）。
const WABUN_MORSE_CODE = Object.assign({}, WABUN_BASE_CODE, {
    'ー': WABUN_CHOON_CODE,
    '゛': WABUN_DAKUTEN_CODE,
    '゜': WABUN_HANDAKUTEN_CODE,
});
const WABUN_MORSE_REVERSE = {};
Object.entries(WABUN_MORSE_CODE).forEach(([ch, code]) => { WABUN_MORSE_REVERSE[code] = ch; });

// 表示上の1文字(和文単語中の1カナ。濁音・半濁音も含む)を、実際に打鍵・判定する
// 符号群の配列に展開する。基本カナ・長音符は1群のまま、濁音・半濁音は
// [基本カナ, '゛'または'゜'] の2群に展開する。
function wabunCharToGroups(ch) {
    if (WABUN_DAKUTEN_BASE_OF[ch]) return [WABUN_DAKUTEN_BASE_OF[ch], '゛'];
    if (WABUN_HANDAKUTEN_BASE_OF[ch]) return [WABUN_HANDAKUTEN_BASE_OF[ch], '゜'];
    return [ch];
}

// 「身近な単語」カテゴリ（欧文単語）: お遊びモードから移植した単語リスト。
const GENERAL_WORD_LIST = [
    'CAT','DOG','SUN','RUN','PEN','CAR','BUS','MAP','BOX','KEY','TEA','CUP','BAG','HAT','EGG',
    'RAIN','BIRD','FISH','MOON','STAR','TREE','BOOK','DESK','LAMP','DOOR','WALL','ROOM','GAME',
    'PLAY','WORK','TIME','YEAR','HAND','FOOT','HEAD','EYES','HAIR','FACE','SHOE','WIND','SNOW',
    'CLOUD','LIGHT','SMILE','HEART','MUSIC','DANCE','HOUSE','TABLE','CHAIR','PHONE','WATCH','CLOCK',
    'APPLE','BREAD','MILK','RICE','MEAT','FRUIT','WATER','EARTH','FIRE','HAPPY','SLEEP','SMALL',
    'GREEN','BLACK','WHITE','WHEEL','TRAIN','PLANE','SHIP','ROAD','PARK','SCHOOL','FRIEND','FAMILY',
    'MORSE','RADIO','PADDLE','SIGNAL','ANTENNA','CONTEST','SOS',
    'SKY','ICE','TOY','JAM','OWL','BEE','ANT','COW','PIG','FOX','BAT','ARM','LEG',
    'EAR','LIP','JOB','ZOO','BOY','WEB','SEA','TOP','BED','CAP','JAR','VAN','WOLF',
    'DEER','DUCK','GOAT','LION','BEAR','FROG','CRAB','CAKE','SOUP','CORN','MEAL','SALT','SOAP',
    'WOOD','ROCK','LAKE','HILL','LEAF','GOLD','GATE','GIFT','COIN','FLAG','RING','BELL','DRUM',
    'HORN','WIRE','CODE','BAND','DIAL','TUNE','BEAM','WAVE','VOLT','UNIT','TEST','TEAM','GOAL',
    'RACE','OCEAN','RIVER','STORM','BEACH','FIELD','GRASS','STONE','GLASS','PAPER','PLANT','POWER','SOUND',
    'VOICE','SPACE','BRAVE','QUIET','SHARP','QUICK','FRESH','SWEET','YOUNG','THANK','SORRY','TODAY','NIGHT',
    'CANDY','JUICE','MONEY','PARTY','PIZZA','PLATE','SPOON','KNIFE','TOWEL',
    'HANA','BORN','BLOOM',
    'DROP','ROSE','FLOWER','BURN','BLUE','JEANS','BAD','LOVE','BODY','STOP','COLD','ALL','GIRL','ARREST',
    'CITY','404','AMATEUR','HAM','PINK','MAGIC','HOLE','FLIP'
];
// 「和文単語」カテゴリ: 本物の和文モールス符号(カタカナ)で出題する、身近な単語リスト。
// 小書き文字・促音(ッャュョァィゥェォ)を含む単語は、専用の和文モールス符号が存在しないため
// 意図的に除外している（詳細はPROJECT_MEMO参照）。
const WABUN_WORD_LIST = [
    'サクラ','トモダチ','ニホン','サカナ','ヤマ','カワ','ソラ','ハナ','ホシ','ツキ',
    'クモ','アメ','ユキ','カゼ','ウミ','モリ','イヌ','ネコ','トリ','ウマ',
    'クルマ','デンワ','ホン','ミズ','ヒカリ','カミ','テガミ','ニワ','イシ','キリ',
    'アサ','ヒル','ヨル','ハル','ナツ','アキ','フユ','ミカン','リンゴ','トケイ',
    'メガネ','サイフ','クツ','フク','カサ','ニク','サカ','ミチ','エキ','マチ',
    'ムラ','シマ','ケーキ','コーヒー','カード','ノート','バス','ギター','ソース','レモン',
    'バナナ','トマト','パン','ピアノ','ペン','ポスト','テレビ','ラジオ','ズボン','ガラス',
    'バラ','ボール','ドア','ゴム',
];

// 単語出題を完全ランダムではなく、袋(bag)から1つずつ引く方式にする（カテゴリごとに独立した袋）。
// リストをシャッフルして袋に入れ、引ききる(1周)までは同じ単語が再び出ないようにし、
// 1周使い切ったら次の周として改めてシャッフルし直す(周ごとの並びはランダム)。周の継ぎ目で
// 同じ単語が連続しないようにも調整する。
const _wordBags = {};   // カテゴリ名 → 現在の袋(配列)
const _lastWords = {};  // カテゴリ名 → 直前に引いた単語
function _shuffleWordList(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function pickWordFromBag(category, list) {
    if (list.length <= 1) return list[0];
    if (!_wordBags[category] || _wordBags[category].length === 0) {
        _wordBags[category] = _shuffleWordList(list);
        const bag = _wordBags[category];
        if (bag.length > 1 && bag[bag.length - 1] === _lastWords[category]) {
            const swapIdx = Math.floor(Math.random() * (bag.length - 1));
            const lastIdx = bag.length - 1;
            [bag[lastIdx], bag[swapIdx]] = [bag[swapIdx], bag[lastIdx]];
        }
    }
    const w = _wordBags[category].pop();
    _lastWords[category] = w;
    return w;
}
// 新しいゲーム開始時に呼び、全カテゴリの袋を空にして次回pickWordFromBag()で新しい
// 1周目から始まるようにする。
function resetAllWordBags() {
    Object.keys(_wordBags).forEach(k => { _wordBags[k] = []; });
    Object.keys(_lastWords).forEach(k => { _lastWords[k] = ''; });
}
// RST（コンテストナンバー）先頭の「599」は、非初心者モードでは慣例的に必ず「5NN」で送出する
// （それ以外の数字、およびコールサインの数字は常に本来の符号のまま。初心者モードは常に599のまま）。
// 正解判定では599/5NNどちらの入力も許容する（非初心者モードのみ。初心者モードは599のみ正解）。
function normalizeRstPrefix(str) {
    if (str.length >= 3 && str[0] === '5' && (str.slice(1, 3) === 'NN' || str.slice(1, 3) === '99')) {
        return '599' + str.slice(3);
    }
    return str;
}

// ── i18n (ja/en shared UI strings for dynamically-generated text) ──────────────
const LANG = (document.documentElement.lang === 'en') ? 'en' : 'ja';
const I18N = {
    listening:   { ja: '受信中...', en: 'RECEIVING...' },
    modeDescWordPart_CALLSIGN: {
        ja: 'コールサインとRSTを交互に受信せよ。<br>Enterで判定。正確にコピーせよ。',
        en: 'Copy an alternating callsign and RST report.<br>Press Enter to judge. Copy accurately.'
    },
    modeDescWordPart_WABUN: {
        ja: '和文単語を受信せよ。<br>下のカナボタンで解答し、「確定」ボタンで判定。正確にコピーせよ。',
        en: 'Copy a Japanese word (katakana), sent in Wabun (Japanese) Morse code.<br>Answer with the kana buttons below, then press "Submit" to judge. Copy accurately.'
    },
    setNameBtn:    { ja: '✏️ 名前を設定', en: '✏️ Set Name' },
    settingBtn:    { ja: '設定中...', en: 'Setting...' },
    setDoneBtn:    { ja: '✓ 設定済み', en: '✓ Done' },
    setFailAlert:  { ja: '設定に失敗しました。もう一度お試しください。', en: 'Failed to set name. Please try again.' },
    shareText: (minutes, score, wordSuffix) => ({
        ja: `【モールス打】\n受信モード${wordSuffix}\n${minutes}分間で${score}文字\n#モールス打 #アマチュア無線 #CW #モールス信号\nhttps://jl1gix.com`,
        en: `[Morseda]\nReceive Mode${wordSuffix}\n${score} characters in ${minutes} min\n#Morseda #AmateurRadio #CW #MorseCode\nhttps://jl1gix.com/en/`
    }),
    registering:       { ja: '登録中...', en: 'Registering...' },
    registeringRetry:  (n) => ({ ja: `登録中... (再試行 ${n}/2)`, en: `Registering... (retry ${n}/2)` }),
    regFailed:         { ja: '登録に失敗しました', en: 'Registration failed' },
    retryBtn:          { ja: '再試行', en: 'Retry' },
    regDone:           { ja: '✓ 登録完了！', en: '✓ Registered!' },
    topPct:            (pct) => ({ ja: `上位 ${pct}%`, en: `Top ${pct}%` }),
    rankingLink:       { ja: '🏆 ランキング', en: '🏆 Ranking' },
    wpmBand_beginner:     { ja: '初心者向け', en: 'Beginner' },
    wpmBand_intermediate: { ja: '中級者向け', en: 'Intermediate' },
    wpmBand_advanced:     { ja: '上級者向け', en: 'Advanced' },
};
function t(key, ...args) {
    const entry = I18N[key];
    const resolved = (typeof entry === 'function') ? entry(...args) : entry;
    return resolved[LANG];
}

// ── WPM速度スライダー：WPM値 → 習熟度帯（初心者/中級者/上級者）────────────────────
function wpmBandKey(wpm) {
    if (wpm <= 16) return 'beginner';
    if (wpm <= 23) return 'intermediate';
    return 'advanced';
}
function updateWpmReadout(selId, valId, bandId) {
    const sel = document.getElementById(selId);
    if (!sel) return;
    const wpm = parseInt(sel.value);
    const valEl = document.getElementById(valId);
    if (valEl) valEl.textContent = wpm;
    const bandEl = document.getElementById(bandId);
    if (bandEl) {
        const key = wpmBandKey(wpm);
        bandEl.textContent = t('wpmBand_' + key);
        bandEl.className = 'wpm-band-tag wpm-band-' + key;
    }
}

// ── 制限時間セグメントボタン：<select>に見せかけたボタン群をクリックしたときの処理 ──
function selectTimeTab(btn, onChangeFnName) {
    const group = btn.closest('.time-tabs');
    if (group) group.querySelectorAll('.time-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const hidden = document.getElementById('time-select');
    if (hidden) hidden.value = btn.dataset.value;
    if (typeof window[onChangeFnName] === 'function') window[onChangeFnName]();
}
// URL復元などでtime-selectの値が外部から変わったとき、ボタンの見た目(active)を同期する
function syncTimeTabs() {
    const hidden = document.getElementById('time-select');
    const group = document.getElementById('time-tabs');
    if (!hidden || !group) return;
    group.querySelectorAll('.time-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.value === hidden.value);
    });
}

// ── State ──────────────────────────────────────────────────────────────────────
let audioCtx = null, masterGain = null, compressorNode = null;
let noiseLevel = 0; // 0=オフ, 1〜5=雑音レベル
let noiseNodes = null;
let timeLeft, initialSeconds, score = 0, currentWord = '', isPlaying = false;
let timerId, audioLoopId, activeOscillators = [];
let isWaitingNext = false, nextType = 'CALLSIGN';
let currentWordIsCallsign = true; // 現在のcurrentWordがコールサインかどうか（カットナンバーはコンテストナンバーのみに適用）
let DOT_TIME = 1.2 / 15; // 15 WPM default
let beginnerMode = false;
// wordCategory: 'CALLSIGN'(欧文コールサイン) | 'WABUN'(和文単語)。受信モードには
// 送信モードの「欧文単語(GENERAL)」カテゴリは無い（熊谷さんの仕様指定通り）。
let wordCategory = 'CALLSIGN';
// oneshotMode: 一発勝負(ミスで即終了)。全モード共通のトグル。
let oneshotMode = false;
// 和文単語カテゴリの解答用カナバッファ（カナボタンで組み立てる解答文字列）
// (kanaBufferは廃止。和文単語の解答は#kana-inputへの直接キーボード入力で行う)
let gameStartTimer = null;
const gameMode = 'RX';
// Scope state
let scopeRunning = false;
const SCOPE_W = 600, SCOPE_H = 160;
const SPEC_H = 92, FALL_H = 68;
const CW_X = SCOPE_W / 2;
const SPAN_HZ = 3000;
const PX_PER_HZ = SCOPE_W / SPAN_HZ;
const FILT_X1 = CW_X - 250 * PX_PER_HZ;
const FILT_X2 = CW_X + 250 * PX_PER_HZ;
let waterfallRows = [];
let smoothSpectrum = new Float32Array(SCOPE_W).fill(0);
let toneStrength = 0;
let toneSchedule = [];
let charSchedule = [];
// SOS check state
let _sosCtx = null, _sosTimer = null, _sosCompressor = null, _sosNoiseNodes = null;
// DOM refs
const mobileInput = document.getElementById('mobile-input');
const kanaInput = document.getElementById('kana-input');
const displayFrame = document.getElementById('input-display');
const beginnerDisplay = document.getElementById('beginner-display');
let lastDisplayedMorse = null;

// ── WPM ────────────────────────────────────────────────────────────────────────
function wpmToDotTime(wpm) { return 1.2 / wpm; }

// ── Callsign / RST ─────────────────────────────────────────────────────────────
function generateCallsign() {
    const rAZ = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
    const r09 = () => Math.floor(Math.random() * 10).toString();
    const rRange = (a, z) => String.fromCharCode(a.charCodeAt(0) + Math.floor(Math.random() * (z.charCodeAt(0) - a.charCodeAt(0) + 1)));
    const r = Math.random();
    const pfx = r < 0.90 ? 'J' : (r < 0.97 ? '7' : '8');
    let second;
    if (pfx === 'J') second = rRange('A', 'S');
    else if (pfx === '7') second = rRange('J', 'N');
    else second = (Math.random() < 0.5 ? 'J' : 'N');
    const call = pfx + second + r09() + rAZ() + rAZ() + rAZ();
    if (Math.random() < 0.3) return call + '/' + r09();
    return call;
}
function generateRST() {
    const areas = ['101','102','103','104','105','106','107','108','109','110','111','112','113','114'];
    for (let i = 2; i <= 48; i++) areas.push(i.toString().padStart(2,'0'));
    return '599' + areas[Math.floor(Math.random() * areas.length)] + ['H','M','L','P'][Math.floor(Math.random()*4)];
}

// 初心者モード・制限時間・雑音レベルのチェックボックス/プルダウン状態をURLのクエリ文字列に反映する。
// リロード時に下の初期化処理がこのURLを読み直すため、設定を保ったままリロードできる
// (localStorageは使わないため、クエリ文字列の無い新規リンクからのアクセスでは常にデフォルトになる)。
function updateRxUrlState() {
    const params = new URLSearchParams(window.location.search);
    const beginnerCheck = document.getElementById('beginner-mode-check');
    const timeSelect = document.getElementById('time-select');
    const noiseSelect = document.getElementById('noise-select');
    params.set('beginner', (beginnerCheck && beginnerCheck.checked) ? '1' : '0');
    if (timeSelect) params.set('time', timeSelect.value);
    if (noiseSelect) params.set('noise', noiseSelect.value);
    params.set('wordcat', wordCategory);
    params.set('oneshot', oneshotMode ? '1' : '0');
    history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
}
// 単語種別タブ（欧文コールサイン/和文単語）のクリック処理。送信モードと同じ関数名・
// 同じ仕組み(selectWordCategory)だが、受信モードには送信モードの「欧文単語」カテゴリは無い。
function selectWordCategory(cat) {
    wordCategory = cat;
    const wcCallsignBtn = document.getElementById('wc-callsign');
    const wcWabunBtn    = document.getElementById('wc-wabun');
    if (wcCallsignBtn) wcCallsignBtn.classList.toggle('active', cat === 'CALLSIGN');
    if (wcWabunBtn)    wcWabunBtn.classList.toggle('active',    cat === 'WABUN');
    const rxArea     = document.getElementById('rx-area');
    const rxKanaArea = document.getElementById('rx-kana-area');
    if (rxArea)     rxArea.classList.toggle('hidden', cat === 'WABUN');
    if (rxKanaArea) rxKanaArea.classList.toggle('hidden', cat !== 'WABUN');
    updateRxModeDesc();
    updateRxUrlState();
}
// スコア提出・ランキング集計で使う単語種別バケットキー。欧文コールサインは従来通り
// 'RX'のまま(過去データとの継続性を保つ)、和文単語は別バケット('RX_WABUN')に分離する。
function getScoreModeKey() {
    if (wordCategory === 'WABUN') return 'RX_WABUN';
    return gameMode;
}
// 一発勝負(ミスで即終了)トグルの変更処理
function setOneshotMode(checked) {
    oneshotMode = checked;
    updateRxUrlState();
}
function updateRxModeDesc() {
    const el = document.getElementById('mode-description');
    if (el) el.innerHTML = t('modeDescWordPart_' + wordCategory);
}

// ── 和文単語カテゴリ: キーボードでの全角カタカナ直接入力 ────────────────────────
// 欧文コールサインと同じく、専用のテキスト入力欄(#kana-input)にキーボードで直接入力する。
// 濁点・半濁点付きの文字(ガ・パ等)も含め、普通にキーボードでカタカナ入力すればよく、
// このコード側では濁点・半濁点を特別扱いしない（IMEが確定させた文字列をそのまま使う）。
// filterKatakana(): カタカナ(ー含む)以外の文字を除去する。IME変換中(isComposing)は一切
// 触らず、変換が確定した後の値だけをフィルタする。これにより、スペースキーや変換候補選択で
// 誤って漢字・ひらがな・記号などに変換されてしまっても、確定した瞬間に自動で弾かれる
// （＝スペースキーや変換ボタンでの変換を実質的に無効化する）。
function filterKatakana(str) {
    return str.replace(/[^\u30A1-\u30FA\u30FC\u30F3]/g, '');
}
// 和文単語カテゴリの解答確定（テキスト入力のsubmitRxInput()に相当）
function submitKanaInput() {
    if (!isPlaying || isWaitingNext) return;
    const kanaDisplayFrame = document.getElementById('kana-input-display');
    if (kanaDisplayFrame) { kanaDisplayFrame.classList.remove('flash-correct', 'flash-error'); void kanaDisplayFrame.offsetWidth; }
    const finalInput = filterKatakana(kanaInput.value);
    const inputMatches = (finalInput === currentWord) && currentWord !== '';
    if (inputMatches) {
        kanaInput.value = '';
        score += currentWord.length;
        document.getElementById('score').innerText = score;
        isWaitingNext = true;
        if (kanaDisplayFrame) kanaDisplayFrame.classList.add('flash-correct');
        killCurrentAudio();
        document.getElementById('status-msg').innerText = '✓ COPY OK';
        setTimeout(() => {
            if (!isPlaying) return;
            isWaitingNext = false;
            document.getElementById('status-msg').innerText = t('listening');
            nextWord();
            setTimeout(() => { if (isPlaying) kanaInput.focus(); }, 80);
        }, 500);
    } else {
        if (kanaDisplayFrame) kanaDisplayFrame.classList.add('flash-error');
        // 一発勝負モード: ミス1回で即ゲーム終了（全カテゴリ共通）
        if (oneshotMode) {
            isWaitingNext = true;
            document.getElementById('status-msg').innerText = '✗ MISS';
            killCurrentAudio();
            setTimeout(() => endGame(), 350);
            return;
        }
        setTimeout(() => { if (isPlaying) kanaInput.focus(); }, 50);
    }
}
kanaInput.addEventListener('input', (e) => {
    if (e.isComposing) return; // IME変換中はフィルタしない(変換候補の表示を妨げないため)
    if (!isPlaying || isWaitingNext) return;
    const raw = kanaInput.value;
    if (raw.includes('\n') || raw.includes('\r')) {
        kanaInput.value = filterKatakana(raw.replace(/[\n\r]/g, ''));
        submitKanaInput();
        return;
    }
    const filtered = filterKatakana(raw);
    if (filtered !== raw) {
        const pos = kanaInput.selectionStart;
        const removedBefore = raw.slice(0, pos).length - filterKatakana(raw.slice(0, pos)).length;
        kanaInput.value = filtered;
        const newPos = Math.max(0, pos - removedBefore);
        kanaInput.setSelectionRange(newPos, newPos);
    }
});
kanaInput.addEventListener('compositionend', () => {
    // IME変換が確定した直後にもフィルタをかける（変換ボタンで漢字等に変換されても弾く）
    if (!isPlaying || isWaitingNext) return;
    const filtered = filterKatakana(kanaInput.value);
    if (filtered !== kanaInput.value) kanaInput.value = filtered;
});
kanaInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submitKanaInput(); }
});

// ── Audio unlock + prepare ─────────────────────────────────────────────────────
function unlockAndPrepare() {
    stopSosCheck();
    document.getElementById('audio-check').checked = false;
    const wpmVal = parseInt(document.getElementById('wpm-select').value);
    DOT_TIME = wpmToDotTime(wpmVal);
    document.getElementById('wpm-display').innerText = wpmVal;
    beginnerMode = document.getElementById('beginner-mode-check').checked;
    if (beginnerMode) {
        beginnerDisplay.classList.remove('hidden');
    } else {
        // 前回のプレイで残った初心者表示（長点短点）を消す
        beginnerDisplay.classList.add('hidden');
        beginnerDisplay.innerHTML = '';
    }
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(1, 0);
    }
    stopNoiseAudio();
    const noiseSelect = document.getElementById('noise-select');
    noiseLevel = noiseSelect ? (parseInt(noiseSelect.value) || 0) : 0;
    setupAudioRouting();
    const doResume = (audioCtx.state === 'suspended') ? audioCtx.resume() : Promise.resolve();
    const unlockBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.1, audioCtx.sampleRate);
    const unlockSrc = audioCtx.createBufferSource();
    unlockSrc.buffer = unlockBuf;
    unlockSrc.connect(masterGain);
    unlockSrc.start(0);
    audioCtx.onstatechange = () => { if (audioCtx.state === 'suspended') audioCtx.resume(); };
    if (noiseLevel > 0) startNoiseAudio(noiseLevel);
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    document.documentElement.classList.add('game-active');
    document.body.classList.add('game-active');
    document.getElementById('game-start-overlay').classList.remove('hidden');
    if (wordCategory === 'WABUN') {
        kanaInput.value = '';
        kanaInput.focus();
    } else {
        mobileInput.focus();
    }
    initScope();
    startScopeAnimation();
    const startReadyAt = performance.now() + 1000;
    const beginAfterPreparation = () => {
        const remaining = Math.max(0, startReadyAt - performance.now());
        gameStartTimer = setTimeout(() => {
            gameStartTimer = null;
            if (!document.getElementById('game-screen').classList.contains('hidden')) startGame();
        }, remaining);
    };
    doResume.then(beginAfterPreparation).catch(beginAfterPreparation);
}

function startGame() {
    document.getElementById('game-start-overlay').classList.add('hidden');
    initialSeconds = parseInt(document.getElementById('time-select').value);
    timeLeft = initialSeconds;
    score = 0; isPlaying = true;
    document.getElementById('score').innerText = 0;
    mobileInput.value = '';
    masterGain.gain.setValueAtTime(1, audioCtx.currentTime);
    timerId = setInterval(tick, 1000);
    isWaitingNext = false; nextType = 'CALLSIGN';
    resetAllWordBags();
    document.getElementById('status-msg').innerText = t('listening');
    nextWord();
}

// ── 音声チェック（SOS ループ）────────────────────────────────────────────────────
// WPMスライダーと同様、雑音(QRN)レベルを変更した際も、音声チェックがONなら
// その場で選択中のレベルの雑音入りSOSに流し直して確認できるようにする。
function toggleSosCheck(on) { if (on) startSosCheck(); else stopSosCheck(); }
function onWpmSelectChange() {
    updateWpmReadout('wpm-select', 'wpm-readout-val', 'wpm-readout-band');
    // 音声チェックが ON のとき、選択された WPM で SOS を流し直す
    const cb = document.getElementById('audio-check');
    if (cb && cb.checked) {
        stopSosCheck();
        startSosCheck();
    }
}
function onNoiseSelectChange() {
    updateRxUrlState();
    // 音声チェックが ON のとき、選択された雑音レベルを反映してSOSを流し直す
    const cb = document.getElementById('audio-check');
    if (cb && cb.checked) {
        stopSosCheck();
        startSosCheck();
    }
}

function getSosNoiseLevel() {
    const sel = document.getElementById('noise-select');
    return sel ? (parseInt(sel.value) || 0) : 0;
}

// 雑音ONのときだけ本編と同じAGC相当のコンプレッサーを経由させ、
// SOSトーン＋雑音が混ざっても音割れしないようにする(本編の仕組みと同じ)。
function setupSosRouting() {
    const level = getSosNoiseLevel();
    if (level > 0) {
        _sosCompressor = _sosCtx.createDynamicsCompressor();
        const now = _sosCtx.currentTime;
        _sosCompressor.threshold.setValueAtTime(-24, now);
        _sosCompressor.knee.setValueAtTime(10, now);
        _sosCompressor.ratio.setValueAtTime(4, now);
        _sosCompressor.attack.setValueAtTime(0.02, now);
        _sosCompressor.release.setValueAtTime(0.25, now);
        _sosCompressor.connect(_sosCtx.destination);
    } else {
        _sosCompressor = null;
    }
}
function sosDestination() { return _sosCompressor || (_sosCtx ? _sosCtx.destination : null); }

function startSosNoiseAudio() {
    stopSosNoiseAudio();
    const level = getSosNoiseLevel();
    if (!level || level <= 0 || !_sosCtx) return;
    const ctx = _sosCtx;
    const dest = sosDestination();
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 4), ctx.sampleRate);
    fillPinkNoise(buf.getChannelData(0));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = CW_TONE_FREQ;
    bandpass.Q.value = 1.4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = NOISE_LEVEL_GAIN[level] || 0;
    src.connect(bandpass); bandpass.connect(noiseGain); noiseGain.connect(dest);
    src.start(0);
    _sosNoiseNodes = { src, bandpass, noiseGain, crashTimer: null, level };
    scheduleSosStaticCrashes();
}

function stopSosNoiseAudio() {
    if (_sosNoiseNodes) {
        if (_sosNoiseNodes.crashTimer) clearTimeout(_sosNoiseNodes.crashTimer);
        try { _sosNoiseNodes.src.stop(); } catch (e) {}
        try { _sosNoiseNodes.src.disconnect(); } catch (e) {}
        try { _sosNoiseNodes.bandpass.disconnect(); } catch (e) {}
        try { _sosNoiseNodes.noiseGain.disconnect(); } catch (e) {}
    }
    _sosNoiseNodes = null;
}

function scheduleSosStaticCrashes() {
    if (!_sosNoiseNodes || !_sosCtx) return;
    const level = _sosNoiseNodes.level;
    const base = NOISE_CRASH_BASE_MS[level] || 9000;
    const jitter = base * (0.6 + Math.random() * 0.8);
    _sosNoiseNodes.crashTimer = setTimeout(() => {
        playSosStaticCrash(level);
        scheduleSosStaticCrashes();
    }, jitter);
}

function playSosStaticCrash(level) {
    if (!_sosCtx) return;
    const ctx = _sosCtx;
    const dest = sosDestination();
    if (!dest) return;
    const dur = 0.05 + Math.random() * 0.06;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = NOISE_CRASH_GAIN[level] || 0;
    src.connect(gain); gain.connect(dest);
    src.start();
}

function startSosCheck() {
    stopSosCheck();
    const AC = window.AudioContext || window.webkitAudioContext;
    _sosCtx = new AC();
    setupSosRouting();
    _sosLoop();
    startSosNoiseAudio();
}

function stopSosCheck() {
    if (_sosTimer) { clearTimeout(_sosTimer); _sosTimer = null; }
    stopSosNoiseAudio();
    if (_sosCtx)   { try { _sosCtx.close(); } catch(e){} _sosCtx = null; }
    _sosCompressor = null;
}

function _sosLoop() {
    if (!_sosCtx) return;
    const wpmSel = document.getElementById('wpm-select');
    const wpm   = wpmSel ? (parseInt(wpmSel.value) || 30) : 30;
    const dotT  = 1.2 / wpm;
    const dashT = dotT * 3;
    const elGap = dotT;
    const ltGap = dotT * 3;
    const wdGap = dotT * 7;
    // SOS はプロサイン：文字間隔なし、要素間隔のみでつなげて送出
    const sosSymbols = '...---...'.split('');
    let t = _sosCtx.currentTime + 0.05;
    let offset = 0;
    const dest = sosDestination();
    sosSymbols.forEach((sym) => {
        const dur = sym === '.' ? dotT : dashT;
        scheduleCwTone(_sosCtx, dest, t + offset, dur, 0.5, 0.05);
        offset += dur + elGap;
    });
    offset += (wdGap - elGap);
    _sosTimer = setTimeout(_sosLoop, offset * 1000);
}

// ── Audio ──────────────────────────────────────────────────────────────────────

// CW音色生成: レイズドコサイン(無線機のキークリック防止回路と同じ原理)で
// 音の立ち上がり・立ち下がりをなめらかにし、デジタル合成特有の硬さを減らして
// 実機の受信音に近い、丸みのある自然な音色にする。
const CW_TONE_FREQ = 750;
const CW_CURVE_STEPS = 24;
const CW_RISE_SEC = 0.006;
const CW_FALL_SEC = 0.009;
const CW_FALL_LEAD = 0.003;
function scheduleCwTone(ctx, dest, startTime, dur, peak, stopMargin) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = CW_TONE_FREQ;
    const rise = new Float32Array(CW_CURVE_STEPS);
    const fall = new Float32Array(CW_CURVE_STEPS);
    for (let i = 0; i < CW_CURVE_STEPS; i++) {
        const shaped = 0.5 - 0.5 * Math.cos(Math.PI * i / (CW_CURVE_STEPS - 1));
        rise[i] = peak * shaped;
        fall[CW_CURVE_STEPS - 1 - i] = peak * shaped;
    }
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.setValueCurveAtTime(rise, startTime, CW_RISE_SEC);
    gain.gain.setValueAtTime(peak, startTime + dur - CW_FALL_LEAD);
    gain.gain.setValueCurveAtTime(fall, startTime + dur - CW_FALL_LEAD, CW_FALL_SEC);
    osc.connect(gain); gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + stopMargin);
    return { osc, gain };
}

// 出力ルーティングの切り替え: 雑音ONのときだけ、実機のAGC(自動利得制御)のように
// 信号のピークをやわらかく抑えるコンプレッサーを経由させる。これにより
// トーンと雑音が混ざっても音割れせず、受信機らしいまとまりのある音になる。
// 雑音OFF時はコンプレッサーを通さず、モールス音をそのままクリアに再生する。
function setupAudioRouting() {
    try { masterGain.disconnect(); } catch (e) {}
    if (compressorNode) { try { compressorNode.disconnect(); } catch (e) {} compressorNode = null; }
    if (noiseLevel > 0) {
        compressorNode = audioCtx.createDynamicsCompressor();
        const now = audioCtx.currentTime;
        compressorNode.threshold.setValueAtTime(-24, now);
        compressorNode.knee.setValueAtTime(10, now);
        compressorNode.ratio.setValueAtTime(4, now);
        compressorNode.attack.setValueAtTime(0.02, now);
        compressorNode.release.setValueAtTime(0.25, now);
        masterGain.connect(compressorNode);
        compressorNode.connect(audioCtx.destination);
    } else {
        masterGain.connect(audioCtx.destination);
    }
}

// ── 受信雑音(QRN/バンドノイズ)生成 ─────────────────────────────────────────────
// 実際のCW交信で聞こえる帯域雑音を、ピンクノイズをCWフィルタ相当の狭帯域
// バンドパスに通して再現する。加えて、空電雑音(QRN)特有の「パチッ」という
// 静電気バーストをランダムな間隔で重ね、よりリアルな受信音にする。
// レベル5でも人の耳でモールスがはっきり聞き取れる範囲にゲインを抑えてある。
const NOISE_LEVEL_GAIN  = [0, 0.3, 0.6, 1.0, 1.5, 2.0];
const NOISE_CRASH_GAIN  = [0, 0.15, 0.25, 0.35, 0.5, 0.65];
const NOISE_CRASH_BASE_MS = [0, 9000, 7800, 6600, 5400, 4200];

function fillPinkNoise(data) {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        data[i] = pink * 0.11;
    }
}

function startNoiseAudio(level) {
    stopNoiseAudio();
    if (!level || level <= 0 || !audioCtx || !masterGain) return;
    const ctx = audioCtx;
    const noiseDurSec = 4;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * noiseDurSec), ctx.sampleRate);
    fillPinkNoise(buf.getChannelData(0));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    // CWフィルタ(狭帯域フィルタ)を通したような帯域雑音にするためのバンドパス
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = CW_TONE_FREQ;
    bandpass.Q.value = 1.4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = NOISE_LEVEL_GAIN[level] || 0;
    src.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(masterGain);
    src.start(0);
    noiseNodes = { src, bandpass, noiseGain, crashTimer: null, level };
    scheduleStaticCrashes();
}

function stopNoiseAudio() {
    if (noiseNodes) {
        if (noiseNodes.crashTimer) clearTimeout(noiseNodes.crashTimer);
        try { noiseNodes.src.stop(); } catch (e) {}
        try { noiseNodes.src.disconnect(); } catch (e) {}
        try { noiseNodes.bandpass.disconnect(); } catch (e) {}
        try { noiseNodes.noiseGain.disconnect(); } catch (e) {}
    }
    noiseNodes = null;
}

function scheduleStaticCrashes() {
    if (!noiseNodes || !audioCtx) return;
    const level = noiseNodes.level;
    const base = NOISE_CRASH_BASE_MS[level] || 9000;
    const jitter = base * (0.6 + Math.random() * 0.8);
    noiseNodes.crashTimer = setTimeout(() => {
        playStaticCrash(level);
        scheduleStaticCrashes();
    }, jitter);
}

function playStaticCrash(level) {
    if (!audioCtx || !masterGain) return;
    const ctx = audioCtx;
    const dur = 0.05 + Math.random() * 0.06;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = NOISE_CRASH_GAIN[level] || 0;
    src.connect(gain);
    gain.connect(masterGain);
    src.start();
}

function killCurrentAudio() {
    if (audioLoopId) { clearTimeout(audioLoopId); audioLoopId = null; }
    if (audioCtx) {
        const now = audioCtx.currentTime;
        activeOscillators.forEach(({ osc, gain }) => {
            try {
                gain.gain.cancelScheduledValues(now);
                gain.gain.setValueAtTime(0, now);
                osc.stop(now + 0.01);
            } catch(e) {}
        });
    }
    activeOscillators = [];
    toneSchedule = [];
    charSchedule = [];
}

function tick() {
    if (!isPlaying) return;
    timeLeft--;
    const m = Math.floor(timeLeft / 60), s = timeLeft % 60;
    document.getElementById('timer').innerText = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    if (timeLeft <= 0) endGame();
}

function nextWord() {
    if (wordCategory === 'WABUN') {
        currentWordIsCallsign = false;
        currentWord = pickWordFromBag('WABUN', WABUN_WORD_LIST);
    } else {
        currentWordIsCallsign = (nextType === 'CALLSIGN');
        currentWord = currentWordIsCallsign ? generateCallsign() : generateRST();
        nextType = currentWordIsCallsign ? 'RST' : 'CALLSIGN';
    }
    if (wordCategory === 'WABUN') kanaInput.value = '';
    playMorseLoop();
}

function playMorseLoop() {
    if (!isPlaying || isWaitingNext) return;
    const duration = playMorse(currentWord);
    audioLoopId = setTimeout(playMorseLoop, duration * 1000 + 1000);
}

function playMorse(text) {
    killCurrentAudio();
    const startTime = audioCtx.currentTime + 0.1;
    const startMs   = Date.now() + 100;
    let offset = 0;
    const charEntries = [];
    const codeTable = (wordCategory === 'WABUN') ? WABUN_MORSE_CODE : MORSE_CODE;
    // 和文単語は濁音・半濁音(例: ガ)を[基本カナ, '゛'/'゜']の2符号群に展開してから再生する
    // (送信モードのtxGroups相当。詳細はwabunCharToGroups()・PROJECT_MEMO参照)。
    const units = (wordCategory === 'WABUN') ? Array.from(text).flatMap(ch => wabunCharToGroups(ch)) : text.split('');
    units.forEach((char, idx) => {
        // 非初心者モードでも、カットナンバー音を送出するのはRST先頭の「599」→「5NN」のみ
        // （欧文コールサインカテゴリのみに適用。それ以外の数字・和文単語には影響しない）。
        let playChar = char;
        if (wordCategory === 'CALLSIGN' && !beginnerMode && !currentWordIsCallsign && idx < 3 && char === '9') {
            playChar = 'N';
        }
        const code = codeTable[playChar];
        if (!code) return;
        const charStartOffset = offset;
        code.split('').forEach(symbol => {
            const dur = (symbol === '.') ? DOT_TIME : DOT_TIME * 3;
            const { osc, gain } = scheduleCwTone(audioCtx, masterGain, startTime + offset, dur, 0.5, 0.05);
            activeOscillators.push({ osc, gain });
            toneSchedule.push({ onTime: startMs + offset * 1000, offTime: startMs + (offset + dur) * 1000 });
            offset += dur + DOT_TIME;
        });
        charEntries.push({ morse: code, startOffset: charStartOffset });
        offset += DOT_TIME * 2;
    });
    charEntries.forEach((entry, i) => {
        entry.startMs = startMs + entry.startOffset * 1000;
        entry.endMs   = i < charEntries.length - 1
            ? startMs + charEntries[i + 1].startOffset * 1000
            : startMs + (offset + 0.5) * 1000;
    });
    charSchedule = charEntries;
    return offset + 0.1;
}

// ── Input ──────────────────────────────────────────────────────────────────────
function focusMobile() { if (isPlaying) mobileInput.focus(); }

function submitRxInput() {
    if (!isPlaying || isWaitingNext) return;
    const finalInput = mobileInput.value.toUpperCase().replace(/[^A-Z0-9\/]/g, '');
    displayFrame.classList.remove('flash-correct', 'flash-error');
    void displayFrame.offsetWidth;
    // 599/5NNどちらでも正解にするのは非初心者モードのみ（常に5NN音のため）。
    // 初心者モードは常に599の音なので、5NNと入力されたら不正解とする。
    const inputMatches = beginnerMode
        ? (finalInput === currentWord)
        : (normalizeRstPrefix(finalInput) === normalizeRstPrefix(currentWord));
    if (inputMatches && currentWord !== '') {
        mobileInput.value = '';
        score += currentWord.length;
        document.getElementById('score').innerText = score;
        isWaitingNext = true;
        displayFrame.classList.add('flash-correct');
        killCurrentAudio();
        if (beginnerMode) beginnerDisplay.innerHTML = '';
        document.getElementById('status-msg').innerText = '✓ COPY OK';
        setTimeout(() => {
            if (!isPlaying) return;
            isWaitingNext = false;
            document.getElementById('status-msg').innerText = t('listening');
            nextWord();
            setTimeout(() => focusMobile(), 80);
        }, 500);
    } else {
        displayFrame.classList.add('flash-error');
        // 一発勝負モード: ミス1回で即ゲーム終了（全カテゴリ共通）
        if (oneshotMode) {
            isWaitingNext = true;
            document.getElementById('status-msg').innerText = '✗ MISS';
            killCurrentAudio();
            setTimeout(() => endGame(), 350);
            return;
        }
        setTimeout(() => focusMobile(), 50);
    }
}

mobileInput.addEventListener('input', () => {
    if (!isPlaying || isWaitingNext) return;
    const raw = mobileInput.value;
    if (raw.includes('\n') || raw.includes('\r')) {
        mobileInput.value = raw.replace(/[\n\r]/g, '');
        submitRxInput();
        return;
    }
    const filtered = raw.toUpperCase().replace(/[^A-Z0-9\/]/g, '');
    if (filtered !== raw) {
        const pos = mobileInput.selectionStart;
        const removedBefore = raw.slice(0, pos).replace(/[A-Z0-9\/]/gi, '').length;
        mobileInput.value = filtered;
        const newPos = Math.max(0, pos - removedBefore);
        mobileInput.setSelectionRange(newPos, newPos);
    }
});
mobileInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitRxInput(); }
});

// ── キーボードショートカット: マウスなしでロビー/リザルト画面を操作 ─────────────
function isTypingContext(target) {
    return target instanceof Element && (target.matches('input, select, textarea') || target.isContentEditable);
}

document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const typing = isTypingContext(e.target);

    // ロビー画面: Aキーでスタート（Aは英字なのでテキスト入力中は無視）、
    // Escキーでモールス打のトップ画面へ（制御キーなので入力中でも有効）
    const startScreen = document.getElementById('start-screen');
    const onLobbyScreen = startScreen && !startScreen.classList.contains('hidden');
    if (onLobbyScreen) {
        if (!typing && e.key.toUpperCase() === 'A') {
            e.preventDefault();
            unlockAndPrepare();
            return;
        }
        // ロビー画面: 1/3/5キーで制限時間タブ（1分/3分/5分）を切り替える
        // （ランキング画面の同種のショートカットと同じ仕組み。受信モードはMorse Board非対応のため通常のキー入力のみ）
        if (!typing && (e.key === '1' || e.key === '3' || e.key === '5')) {
            const seconds = { '1': '60', '3': '180', '5': '300' }[e.key];
            const timeBtn = document.querySelector(`#time-tabs .time-tab[data-value="${seconds}"]`);
            if (timeBtn) {
                e.preventDefault();
                selectTimeTab(timeBtn, 'updateRxUrlState');
            }
            return;
        }
        // ロビー画面: Cキーで音声チェック(SOSループ)のON/OFFを切り替える
        // （チェックボックスをクリックした場合と全く同じ処理:onchangeハンドラ toggleSosCheck を呼ぶ）
        if (!typing && e.key.toUpperCase() === 'C') {
            e.preventDefault();
            const audioCheckBox = document.getElementById('audio-check');
            if (audioCheckBox) {
                audioCheckBox.checked = !audioCheckBox.checked;
                toggleSosCheck(audioCheckBox.checked);
            }
            return;
        }
        // ロビー画面: 単語種別タブの切り替え。E=欧文コールサイン、J=和文単語
        // （Cキーは既に音声チェックのトグルに使用済みのため、送信モードと共通のE/Jキーを使う。
        // 受信モードはMorse Board非対応のため通常のキー入力のみ）
        if (!typing) {
            const wcKey = e.key.toUpperCase();
            if (wcKey === 'E' || wcKey === 'J') {
                e.preventDefault();
                selectWordCategory({ E: 'CALLSIGN', J: 'WABUN' }[wcKey]);
                return;
            }
            // ロビー画面: Oキーで一発勝負（ミスで即終了）トグルをON/OFF切り替える
            if (wcKey === 'O') {
                e.preventDefault();
                const oneshotCheck = document.getElementById('oneshot-mode-check');
                if (oneshotCheck) {
                    oneshotCheck.checked = !oneshotCheck.checked;
                    setOneshotMode(oneshotCheck.checked);
                }
                return;
            }
        }
        // シークレットショートカット: Sキーで、現在選択中の制限時間タブの状態を保ったまま
        // 受信モードのランキング画面へ。使い方ページのショートカット一覧にのみ記載し、UI上には明示しない。
        if (!typing && e.key.toUpperCase() === 'S') {
            e.preventDefault();
            const minutes = Math.round(parseInt(document.getElementById('time-select').value) / 60);
            const base = (LANG === 'en') ? '/ranking-en.html' : '/ranking.html';
            location.href = `${base}?mode=RX&wordcat=${wordCategory}&time=${minutes}`;
            return;
        }
        // ロビー画面: Escキーでモールス打のトップ画面へ（制御キーなので入力中でも有効）
        // 英語モードで開いている場合は英語版トップ（index-en.html）へ戻す
        if (e.code === 'Escape') {
            e.preventDefault();
            location.href = (LANG === 'en') ? '/index-en.html' : 'https://jl1gix.com';
            return;
        }
    }

    // リザルト画面: Escキーでロビーへ戻る（制御キーなので入力中でも常に有効）
    const resultScreen = document.getElementById('result-screen');
    if (resultScreen && !resultScreen.classList.contains('hidden')) {
        // 「/」キーでニックネーム入力欄へフォーカス（受信モードにMorse Boardはないため、
        // 確定は常に「設定する」ボタンかEnterキーのみ。再度「/」を押しても何もしない）
        if (e.key === '/') {
            const nicknameInput = document.getElementById('nickname-input');
            const regArea = document.getElementById('score-reg-area');
            if (nicknameInput && regArea && regArea.style.display !== 'none') {
                e.preventDefault();
                if (document.activeElement !== nicknameInput) {
                    nicknameInput.focus();
                }
                return;
            }
        }
        // リザルト画面: Sキーで、今プレイした制限時間（スコア登録済みならhlパラメータも含めて）の
        // 受信モードランキング画面へ（受信モードはMorse Board非対応のため通常のキー入力のみ）。
        if (!typing && e.key.toUpperCase() === 'S') {
            e.preventDefault();
            const minutes = Math.round(initialSeconds / 60);
            const hl = _registeredId ? `&hl=${encodeURIComponent(_registeredId)}` : '';
            const base = (LANG === 'en') ? '/ranking-en.html' : '/ranking.html';
            location.href = `${base}?mode=${gameMode}&wordcat=${wordCategory}&time=${minutes}${hl}`;
            return;
        }
        if (e.code === 'Escape') {
            e.preventDefault();
            retryGame();
            return;
        }
    }

    // プレイ中: Escキーで強制的にロビーへ戻る（入力欄にフォーカスがあっても常に有効）
    if (e.code === 'Escape' && isPlaying) {
        const gameScreen = document.getElementById('game-screen');
        if (gameScreen && !gameScreen.classList.contains('hidden')) {
            e.preventDefault();
            quitGame();
            return;
        }
    }
});

// ── Beginner mode display ──────────────────────────────────────────────────────
function updateBeginnerDisplay() {
    if (!beginnerMode) return;
    const now = Date.now();
    const current = charSchedule.find(s => now >= s.startMs && now < s.endMs);
    const morse = current ? current.morse : null;
    if (morse === lastDisplayedMorse) return;
    lastDisplayedMorse = morse;
    if (!morse) { beginnerDisplay.innerHTML = ''; return; }
    beginnerDisplay.innerHTML = morse.split('').map(sym =>
        `<span class="${sym === '.' ? 'msym-dot' : 'msym-dash'}"></span>`
    ).join('');
}

// ── IC-7300 Spectrum Scope ─────────────────────────────────────────────────────
function initScope() {
    waterfallRows = [];
    for (let i = 0; i < FALL_H; i++) waterfallRows.push(new Float32Array(SCOPE_W).fill(0));
    smoothSpectrum = new Float32Array(SCOPE_W).fill(0);
    toneStrength = 0;
    scopeRunning = false;
    lastDisplayedMorse = null;
}

function genSpectrum(active) {
    const s = new Float32Array(SCOPE_W);
    for (let x = 0; x < SCOPE_W; x++) {
        s[x] = 0.04 + Math.random() * 0.055;
        if (Math.random() < 0.004) s[x] += Math.random() * 0.12;
    }
    if (active) {
        const peak = 0.78 + Math.random() * 0.09;
        const sig  = 3.5;
        for (let x = Math.max(0, CW_X - 28); x < Math.min(SCOPE_W, CW_X + 28); x++) {
            const d = x - CW_X;
            s[x] = Math.max(s[x], peak * Math.exp(-(d * d) / (2 * sig * sig)));
        }
    }
    return s;
}

function wfColor(v) {
    // 黒背景の水色スペクトラムに合わせたウォーターフォール配色（黒→紺→スカイブルー→明るい水色、水色の色相自体は維持）
    if (v < 0.10) { const t = v / 0.10; return [Math.round(8 + t * 2), Math.round(14 + t * 21), Math.round(11 + t * 39)]; }
    if (v < 0.30) { const t = (v - 0.10) / 0.20; return [Math.round(10 + t * 10), Math.round(35 + t * 35), Math.round(50 + t * 60)]; }
    if (v < 0.58) { const t = (v - 0.30) / 0.28; return [Math.round(20 + t * 20), Math.round(70 + t * 50), Math.round(110 + t * 70)]; }
    if (v < 0.82) { const t = (v - 0.58) / 0.24; return [Math.round(40 + t * 30), Math.round(120 + t * 50), Math.round(180 + t * 50)]; }
    { const t = Math.min(1, (v - 0.82) / 0.18); return [Math.round(70 + t * 70), Math.round(170 + t * 50), Math.round(230 + t * 25)]; }
}

function isToneOn() {
    const now = Date.now();
    return toneSchedule.some(s => now >= s.onTime && now <= s.offTime);
}

function startScopeAnimation() {
    scopeRunning = true;
    const canvas = document.getElementById('scope-canvas');
    const ctx = canvas.getContext('2d');
    const fallImgData = ctx.createImageData(SCOPE_W, FALL_H);
    let frameCount = 0;

    function draw() {
        if (!scopeRunning) return;
        requestAnimationFrame(draw);
        updateBeginnerDisplay();

        const toneActive = isPlaying && isToneOn();
        toneStrength = toneActive ? Math.min(1, toneStrength + 0.14) : Math.max(0, toneStrength - 0.09);

        const instant = genSpectrum(toneStrength > 0.25);
        for (let x = 0; x < SCOPE_W; x++) {
            smoothSpectrum[x] = smoothSpectrum[x] * 0.60 + instant[x] * 0.40;
        }

        frameCount++;
        if (frameCount % 3 === 0) {
            const row = new Float32Array(SCOPE_W);
            for (let x = 0; x < SCOPE_W; x++) row[x] = smoothSpectrum[x];
            waterfallRows.unshift(row);
            if (waterfallRows.length > FALL_H) waterfallRows.pop();
        }

        ctx.fillStyle = '#0a1b1208';
        ctx.fillRect(0, 0, SCOPE_W, SCOPE_H);
        ctx.fillStyle = '#0a1b12';
        ctx.fillRect(0, 0, SCOPE_W, SPEC_H);

        ctx.lineWidth = 0.5;
        for (let i = 1; i <= 4; i++) {
            const y = SPEC_H - (i / 4.5) * (SPEC_H - 14) - 4;
            ctx.strokeStyle = i === 2 ? 'rgba(30,136,190,0.4)' : 'rgba(30,136,190,0.22)';
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCOPE_W, y); ctx.stroke();
        }

        const freqOffsets = [-1000, -500, 0, 500, 1000];
        freqOffsets.forEach(f => {
            const x = CW_X + f * PX_PER_HZ;
            ctx.strokeStyle = f === 0 ? 'rgba(30,136,190,0.4)' : 'rgba(30,136,190,0.24)';
            ctx.lineWidth = f === 0 ? 0.8 : 0.5;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, SPEC_H); ctx.stroke();
        });

        ctx.fillStyle = 'rgba(3,155,229,0.10)';
        ctx.fillRect(FILT_X1, 0, FILT_X2 - FILT_X1, SPEC_H);
        ctx.strokeStyle = 'rgba(3,155,229,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(FILT_X1, 0); ctx.lineTo(FILT_X1, SPEC_H);
        ctx.moveTo(FILT_X2, 0); ctx.lineTo(FILT_X2, SPEC_H);
        ctx.stroke();

        const specTop = SPEC_H - 10;
        const fillGrad = ctx.createLinearGradient(0, 0, 0, SPEC_H);
        const fa = 0.22 + toneStrength * 0.38;
        fillGrad.addColorStop(0,   `rgba(77,195,245,${fa})`);
        fillGrad.addColorStop(0.45,`rgba(3,155,229,${fa * 0.55})`);
        fillGrad.addColorStop(1,   'rgba(3,155,229,0)');
        ctx.fillStyle = fillGrad;
        ctx.beginPath(); ctx.moveTo(0, SPEC_H);
        for (let x = 0; x < SCOPE_W; x++) {
            const y = SPEC_H - smoothSpectrum[x] * specTop;
            x === 0 ? ctx.lineTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.lineTo(SCOPE_W - 1, SPEC_H); ctx.closePath(); ctx.fill();

        const la = 0.65 + toneStrength * 0.35;
        ctx.strokeStyle = `rgba(2,120,185,${la})`;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = `rgba(3,155,229,${toneStrength * 0.85})`;
        ctx.shadowBlur = 2 + toneStrength * 10;
        ctx.beginPath();
        for (let x = 0; x < SCOPE_W; x++) {
            const y = SPEC_H - smoothSpectrum[x] * specTop;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.shadowBlur = 0;

        if (toneStrength > 0.2) {
            const peakY = SPEC_H - smoothSpectrum[CW_X] * specTop;
            ctx.strokeStyle = `rgba(2,120,185,${toneStrength * 0.3})`;
            ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
            ctx.beginPath(); ctx.moveTo(CW_X, peakY + 2); ctx.lineTo(CW_X, SPEC_H); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = `rgba(60,170,230,${toneStrength * 0.95})`;
            ctx.beginPath(); ctx.arc(CW_X, peakY, 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = `rgba(2,120,185,${toneStrength * 0.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(CW_X, peakY, 5, 0, Math.PI * 2); ctx.stroke();
        }

        ctx.font = '7px Consolas, monospace';
        ctx.textAlign = 'center';
        freqOffsets.forEach(f => {
            const x = CW_X + f * PX_PER_HZ;
            const lbl = f === 0 ? '750Hz' : (f > 0 ? `+${f >= 1000 ? f/1000+'k' : f}` : `${f <= -1000 ? f/1000+'k' : f}`);
            ctx.fillStyle = f === 0 ? `rgba(2,120,185,${0.5 + toneStrength * 0.5})` : 'rgba(30,136,190,0.55)';
            ctx.fillText(lbl, x, SPEC_H - 2);
        });

        const cwAlpha = 0.5 + toneStrength * 0.5;
        ctx.fillStyle = `rgba(2,120,185,${cwAlpha})`;
        ctx.beginPath();
        ctx.moveTo(CW_X - 4, SPEC_H + 1);
        ctx.lineTo(CW_X + 4, SPEC_H + 1);
        ctx.lineTo(CW_X, SPEC_H - 5);
        ctx.closePath(); ctx.fill();

        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(30,136,190,0.55)';
        ['S9+', 'S9', 'S7', 'S5'].forEach((lbl, i) => {
            const y = SPEC_H - ((3 - i) / 4.5) * (SPEC_H - 14) - 4;
            ctx.fillText(lbl, SCOPE_W - 2, y - 2);
        });

        ctx.strokeStyle = 'rgba(30,136,190,0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, SPEC_H); ctx.lineTo(SCOPE_W, SPEC_H); ctx.stroke();

        const d = fallImgData.data;
        for (let row = 0; row < Math.min(waterfallRows.length, FALL_H); row++) {
            const rowData = waterfallRows[row];
            const base = row * SCOPE_W * 4;
            for (let x = 0; x < SCOPE_W; x++) {
                const [r, g, b] = wfColor(rowData[x]);
                const i = base + x * 4;
                d[i] = r; d[i+1] = g; d[i+2] = b; d[i+3] = 255;
            }
        }
        ctx.putImageData(fallImgData, 0, SPEC_H);

        ctx.fillStyle = 'rgba(3,155,229,0.07)';
        ctx.fillRect(FILT_X1, SPEC_H, FILT_X2 - FILT_X1, FALL_H);
        ctx.strokeStyle = 'rgba(3,155,229,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(FILT_X1, SPEC_H); ctx.lineTo(FILT_X1, SPEC_H + FALL_H);
        ctx.moveTo(FILT_X2, SPEC_H); ctx.lineTo(FILT_X2, SPEC_H + FALL_H);
        ctx.stroke();

        ctx.fillStyle = 'rgba(30,136,190,0.5)';
        ctx.font = '7px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('WFALL', 4, SPEC_H + 10);
    }
    draw();
}

// ── End / Quit ─────────────────────────────────────────────────────────────────
function quitGame() {
    isPlaying = false; scopeRunning = false;
    document.getElementById('game-start-overlay').classList.add('hidden');
    if (gameStartTimer) { clearTimeout(gameStartTimer); gameStartTimer = null; }
    clearInterval(timerId); killCurrentAudio(); stopNoiseAudio();
    score = 0;
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    document.documentElement.classList.remove('game-active');
    document.body.classList.remove('game-active');
}

function retryGame() {
    document.getElementById('result-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
}

function endGame() {
    isPlaying = false; scopeRunning = false;
    clearInterval(timerId); killCurrentAudio(); stopNoiseAudio();
    const minutes = Math.round(initialSeconds / 60);
    document.getElementById('final-result-text').innerText =
        `${score} ${score === 1 ? 'character' : 'characters'} / ${minutes} min`;
    const nicknameInputEl = document.getElementById('nickname-input');
    nicknameInputEl.value = '';
    nicknameInputEl.disabled = false; // 前回のプレイで設定済みになっていても、次のプレイでは再入力できるようにする
    const btn = document.getElementById('submit-score-btn');
    btn.disabled = false;
    btn.textContent = t('setNameBtn');
    document.getElementById('score-reg-area').style.display = score > 0 ? '' : 'none';
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
    document.documentElement.classList.remove('game-active');
    document.body.classList.remove('game-active');
    if (score > 0) {
        autoRegister();
        setTimeout(() => {
            const reg = document.getElementById('score-reg-area');
            if (reg) reg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 300);
    }
}

// ── SNS Share ──────────────────────────────────────────────────────────────────
function getShareText() {
    const minutes = Math.round(initialSeconds / 60);
    const wordSuffix = (wordCategory === 'WABUN') ? (LANG === 'en' ? ' (Wabun)' : '（和文）') : '';
    return t('shareText', minutes, score, wordSuffix);
}
function shareX() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

// ── Score registration ─────────────────────────────────────────────────────────
let _registeredId = null;
async function autoRegister(retryCount = 0) {
    if (retryCount === 0) _registeredId = null;
    const minutes = Math.round(initialSeconds / 60);
    const regResult = document.getElementById('score-reg-result');
    if (retryCount === 0) {
        regResult.innerHTML = `<span style="color:var(--primary-dim);font-size:0.75rem;">${t('registering')}</span>`;
    }
    if (!_registeredId) {
        try {
            const res = await fetch('https://api.jl1gix.com/api/scores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nickname: 'noname', score, mode: getScoreModeKey(), is_beginner: beginnerMode ? 1 : 0, minutes })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            _registeredId = data.id;
        } catch (e) {
            if (retryCount < 2) {
                regResult.innerHTML = `<span style="color:var(--primary-dim);font-size:0.75rem;">${t('registeringRetry', retryCount + 1)}</span>`;
                setTimeout(() => autoRegister(retryCount + 1), (retryCount + 1) * 1000);
            } else {
                regResult.innerHTML =
                    `<span style="color:var(--error); font-size:0.75rem;">${t('regFailed')}　</span>` +
                    `<button onclick="autoRegister(0)" style="font-size:0.7rem;padding:4px 12px;margin:0;margin-top:4px;">${t('retryBtn')}</button>`;
            }
            return;
        }
    }
    let pct = '－';
    try {
        const rankRes = await fetch(`https://api.jl1gix.com/api/scores/rank?score=${score}&mode=${getScoreModeKey()}&minutes=${minutes}`);
        const rankData = await rankRes.json();
        if (rankData.percentile !== undefined) pct = rankData.percentile;
    } catch (e) {}
    // hl: 今プレイして登録したスコアのID。ランキングページ側でこのIDの行を光らせて
    // 自分の順位がすぐわかるようにする。
    const rankHref = (LANG === 'en' ? '/ranking-en.html' : '/ranking.html') + `?mode=${gameMode}&wordcat=${wordCategory}&time=${minutes}&hl=${encodeURIComponent(_registeredId)}`;
    regResult.innerHTML =
        `<span style="color:var(--success);">${t('regDone')}</span>　${t('topPct', pct)}　` +
        `<a href="${rankHref}" style="color:var(--primary); text-decoration:none; border:1px solid var(--border); padding:4px 14px; font-size:0.75rem; letter-spacing:1px; border-radius:2px;">${t('rankingLink')}</a>`;
}

// ニックネーム欄: 全角で入力されても自動で半角に変換し、アルファベットは大文字に統一
function toHankakuUpperNick(s) {
    // 全角英数字・記号を半角に変換
    s = s.replace(/[！-～]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
    // ランキング表示側(formatNickname)と同じ規則で、半角英数字以外(かな・漢字・記号など)は除去。
    // ここで揃えておくことで、「入力時は通ったのにランキングではnonameになる」という
    // 見た目と結果の不一致を防ぐ。
    s = s.replace(/[^A-Za-z0-9]/g, '');
    return s.toUpperCase();
}

async function setNickname() {
    const nickname = toHankakuUpperNick(document.getElementById('nickname-input').value).trim();
    if (!nickname) return;  // 未入力なら何もしない（初期登録のnonameのまま）
    if (!_registeredId) return;
    const btn = document.getElementById('submit-score-btn');
    btn.disabled = true;
    btn.textContent = t('settingBtn');
    try {
        await fetch(`https://api.jl1gix.com/api/scores/${_registeredId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nickname })
        });
        btn.textContent = t('setDoneBtn');
        document.getElementById('nickname-input').disabled = true;
    } catch (e) {
        btn.disabled = false;
        btn.textContent = t('setNameBtn');
        alert(t('setFailAlert'));
    }
}

// Initial load — URLパラメータがあればチェックボックス(初心者モード)の設定を復元
(function() {
    const params = new URLSearchParams(window.location.search);
    const beginnerCheck = document.getElementById('beginner-mode-check');
    if (beginnerCheck && params.get('beginner') === '1') beginnerCheck.checked = true;
    const timeSelect = document.getElementById('time-select');
    const timeParam = params.get('time');
    if (timeSelect && ['60', '180', '300'].includes(timeParam)) timeSelect.value = timeParam;
    // 雑音レベルは初心者モード・制限時間と同じく、URLのクエリ文字列のみで状態を保持する
    // (localStorageは使わない)。これによりリロード・戻るではURLに残ったパラメータから
    // 設定が復元され、クエリ文字列の無い新規リンクからのアクセスでは常にデフォルト(オフ)になる。
    const noiseSelect = document.getElementById('noise-select');
    if (noiseSelect) {
        const noiseParam = params.get('noise');
        const validLevels = ['0', '1', '2', '3', '4', '5'];
        if (validLevels.includes(noiseParam)) {
            noiseSelect.value = noiseParam;
        }
    }
    // 単語種別タブ（欧文コールサイン/和文単語）の復元。selectWordCategory()を呼ばず
    // 直接state+表示を同期するのは、他のチェックボックスと同じく、この時点ではまだ
    // 呼び出す必要の無い副作用(updateRxModeDesc/updateRxUrlState)を避けるため
    // (updateRxModeDesc()はこのIIFEの後で改めて1回だけ呼ばれる)。
    const wordcatParam = params.get('wordcat');
    if (['CALLSIGN', 'WABUN'].includes(wordcatParam)) wordCategory = wordcatParam;
    const wcCallsignBtn = document.getElementById('wc-callsign');
    const wcWabunBtn    = document.getElementById('wc-wabun');
    if (wcCallsignBtn) wcCallsignBtn.classList.toggle('active', wordCategory === 'CALLSIGN');
    if (wcWabunBtn)    wcWabunBtn.classList.toggle('active',    wordCategory === 'WABUN');
    const rxArea     = document.getElementById('rx-area');
    const rxKanaArea = document.getElementById('rx-kana-area');
    if (rxArea)     rxArea.classList.toggle('hidden', wordCategory === 'WABUN');
    if (rxKanaArea) rxKanaArea.classList.toggle('hidden', wordCategory !== 'WABUN');
    // 一発勝負(ミスで即終了)トグルの復元
    const oneshotCheck = document.getElementById('oneshot-mode-check');
    if (oneshotCheck && params.get('oneshot') === '1') { oneshotCheck.checked = true; oneshotMode = true; }
    syncTimeTabs();
})();

// ── Initialize WPM readout on page load ─────────────────────────────────────────
updateWpmReadout('wpm-select', 'wpm-readout-val', 'wpm-readout-band');
syncTimeTabs();
updateRxModeDesc();
