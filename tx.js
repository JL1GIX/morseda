// ── Morse code ─────────────────────────────────────────────────────────────────
const MORSE_CODE = {
    'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---',
    'K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-',
    'U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..',
    '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....',
    '6':'-....','7':'--...','8':'---..','9':'----.',
    '/':'-..-.', // ポータブル
    '?':'..--..','!':'-.-.--',':':'---...','.':'.-.-.-','@':'.--.-.', // モールス符号表の記号
};
const MORSE_REVERSE = {};
Object.entries(MORSE_CODE).forEach(([ch, code]) => { MORSE_REVERSE[code] = ch; });


// 「身近な単語」カテゴリ: お遊びモードから移植した単語リスト。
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

// ── i18n (ja/en shared UI strings for dynamically-generated text) ──────────────
// 静的なHTMLテキストはja/en各ページ側で直接翻訳しているが、JSが実行時に生成する
// テキスト（アラート・ボタン文言の切替・共有テキスト等）はこの辞書で切り替える。
const LANG = (document.documentElement.lang === 'en') ? 'en' : 'ja';
const I18N = {
    keyWaiting:          { ja: '… キー入力待ち …', en: '… press a key …' },
    errDashConflict:     { ja: '長点と同じキーは設定できません', en: 'Cannot use the same key as Dash' },
    errDotConflict:      { ja: '短点と同じキーは設定できません', en: 'Cannot use the same key as Dot' },
    startHintMorseBoard: { ja: '（・　ー）打鍵でスタート', en: 'Key (・ ー) to start' },
    startHintKey:        { ja: 'キーでスタート', en: 'Press a key to start' },
    modeDescWordPart_CONTEST: { ja: '日本国内のコールサインとRST(エリア番号+電力区分)が表示される。', en: 'A Japanese callsign and Japan-style exchange (599 + prefecture number + power category) are shown.' },
    modeDescWordPart_CONTEST_DX: { ja: '世界各国のコールサインとRST(CQゾーン)が表示される。', en: 'An international callsign and CQWW-style exchange (RST + CQ zone) are shown.' },
    modeDescWordPart_VOCABULARY:   { ja: '単語が表示される。', en: 'An English word is shown.' },
    modeDescMorseBoard: (wordPart) => ({
        ja: `${wordPart}<br>Morse BoardをPCに接続し、表示された文字をパドルで入力。<br>キーボードとして入力された文字を、そのまま解答として判定します。`,
        en: `${wordPart}<br>Connect a Morse Board to your PC and key the displayed characters on the paddle.<br>Characters received as keyboard input are judged directly as your answer.`
    }),
    modeDescTouch: (wordPart) => ({
        ja: `${wordPart}<br>スマホ・タブレットは画面の「トン/ツー」をタップして送信。<br>キーボードでも操作可（右記参照）。<br>長押しで連続、両方同時押しで交互（アイアンビック）。離すと自動判定。`,
        en: `${wordPart}<br>On phone/tablet, tap the on-screen "DIT/DAH" buttons to send.<br>Keyboard input also works (see right).<br>Hold for repeats, hold both together to alternate (Iambic). Release to auto-judge.`
    }),
    modeDescDesktop: (wordPart, dotLabel, dashLabel) => ({
        ja: `${wordPart}<br>${dotLabel}キー長押し＝連続短点（・・・）、${dashLabel}キー長押し＝連続長点（－－－）<br>両方同時押しで交互（アイアンビック）。離すと自動判定。`,
        en: `${wordPart}<br>Hold ${dotLabel} = repeated dits (・・・), hold ${dashLabel} = repeated dahs (－－－)<br>Hold both together to alternate (Iambic). Release to auto-judge.`
    }),
    dotLabel:  { ja: '・ 短点', en: '・ Dot' },
    dashLabel: { ja: '－ 長点', en: '－ Dash' },
    freeKeyCustomizeBtn: { ja: '⌨ キー設定', en: '⌨ Key Settings' },
    paddleSideDot:  { ja: '左', en: 'LEFT' },
    paddleSideDash: { ja: '右', en: 'RIGHT' },
    gameplayHintMorseBoard: { ja: 'クエスチョン（・・－－・・）', en: 'Question mark key (・・－－・・)' },
    gameplayHintEsc:        { ja: '（Escキー）', en: '(Esc key)' },
    resultHintMorseBoard:   { ja: '（Escキー / R打鍵）', en: '(Esc key / R key)' },
    resultHintEsc:          { ja: '（Escキー）', en: '(Esc key)' },
    setNameBtn:    { ja: '✏️ 名前を設定', en: '✏️ Set Name' },
    settingBtn:    { ja: '設定中...', en: 'Setting...' },
    setDoneBtn:    { ja: '✓ 設定済み', en: '✓ Done' },
    setFailAlert:  { ja: '設定に失敗しました。もう一度お試しください。', en: 'Failed to set name. Please try again.' },
    shareText: (minutes, score, wordSuffix) => ({
        ja: `【モールス打】\n送信モード${wordSuffix}\n${minutes}分間で${score}文字\n#モールス打 #アマチュア無線 #CW #モールス信号\nhttps://jl1gix.com`,
        en: `[Morseda]\nTransmit Mode${wordSuffix}\n${score} characters in ${minutes} min\n#Morseda #AmateurRadio #CW #MorseCode\nhttps://jl1gix.com/en/`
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
    accuracyRate: (pct, correct, total) => ({
        ja: `正確率: ${pct}% (${correct}/${total}打鍵)`,
        en: `Accuracy: ${pct}% (${correct}/${total} keys)`
    }),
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
// 単語種別タブ（コールサイン/単語）のクリック処理。
// ページによっては一部のボタン(例: 受信モードにはwc-generalが無い)が存在しないため、
// 各ボタンの有無はgetElementByIdのnullチェックで吸収している。
function selectWordCategory(cat) {
    wordCategory = cat;
    const wcCallsignBtn = document.getElementById('wc-callsign');
    const wcDxBtn       = document.getElementById('wc-dx');
    const wcGeneralBtn  = document.getElementById('wc-general');
    if (wcCallsignBtn) wcCallsignBtn.classList.toggle('active', cat === 'CONTEST');
    if (wcDxBtn)        wcDxBtn.classList.toggle('active',       cat === 'CONTEST_DX');
    if (wcGeneralBtn)  wcGeneralBtn.classList.toggle('active',  cat === 'VOCABULARY');
    updateTxModeDesc();
    updateTxUrlState();
}
// スコア提出・ランキング集計で使う単語種別バケットキー。コールサインは従来通り
// 'TX'のまま(過去データとの継続性を保つ)、単語は別バケットに分離する。
function getScoreModeKey() {
    if (wordCategory === 'VOCABULARY') return 'TX_GENERAL';
    if (wordCategory === 'CONTEST_DX') return 'TX_DX';
    return 'TX';
}
// 一発勝負(ミスで即終了)トグルの変更処理
function setOneshotMode(checked) {
    oneshotMode = checked;
    updateTxUrlState();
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
// 初心者帯(WPM)では、符号入力後の「文字区切り」判定までの猶予（TX_CHAR_GAP）を通常より少し長めに取る。
// 初心者は次の符号を打ち始めるまでの反応が遅れがちで、通常倍率のままだと文字の途中で区切られてしまい
// 一文字も正しく打てない事態になり得るための救済措置（中級者以上は従来通りの倍率のまま変更なし）。
const BEGINNER_CHAR_GAP_BOOST = 1.3;
function computeCharGap(dotTime, isTouch, wpmVal) {
    const baseMult = isTouch ? 5.0 : 2.0;
    const mult = (wpmBandKey(wpmVal) === 'beginner') ? baseMult * BEGINNER_CHAR_GAP_BOOST : baseMult;
    return Math.round(dotTime * 1000 * mult);
}

// コンテストナンバーの「カットナンバー」表記: 1→A(・－)、0→O(－－－)/T(－)。
// 送信モードでは本来の数字の符号に加えて、これらのカットナンバーでも正解とする
// （コールサイン打鍵時は対象外。コンテストナンバーのみ）。表示は常に本来の符号。
const CUT_NUMBER_ACCEPT = { '1': ['A'], '0': ['O', 'T'], '9': ['N'] };

// ── State ──────────────────────────────────────────────────────────────────────
let audioCtx = null, masterGain = null;
let timeLeft, initialSeconds, score = 0, isPlaying = false;
let timerId, gameStartTimer = null, activeOscillators = [];
let DOT_TIME = 0.06;
let beginnerMode = false;
let morseBoardMode = false;
let gameMode = 'TX'; // 'TX' | 'FREE'
// TX mode state
let txWord = [], txCharIndex = 0, txMorseInput = '';
// txGroups: txWordの各表示文字を実際に打鍵・判定する「符号群」に展開した配列。
// コールサイン・単語では1文字=1群(txGroups === txWord相当)だが、和文単語の
// 濁音・半濁音(例: ガ)だけは[基本カナ, '゛'または'゜']の2群に展開される
// (詳細はwabunCharToGroups()・PROJECT_MEMO参照)。txGroupOwnerは各群が
// txWordの何文字目に属するかを示す(表示のハイライト・スコア加算に使用)。
let txGroups = [], txGroupOwner = [], txGroupIndex = 0;
let nextTxType = 'CALLSIGN';
let txWordIsCallsign = true; // 現在のtxWordがコールサインかどうか（カットナンバーはコンテストナンバーのみに適用）
// wordCategory: 'CONTEST'(国内コンテスト) | 'CONTEST_DX'(海外コンテスト) | 'VOCABULARY'(単語)。URL/表示用の内部値であり、
// バックエンドのスコア保存キー生成（getScoreModeKey）は従来通りの文字列に変換されるため、過去のランキングデータに影響しない
let wordCategory = 'CONTEST';
// oneshotMode: 一発勝負(ミスで即終了)。全モード共通のトグル。
let oneshotMode = false;
let txCharTimer = null;
let txMistakeCounts = {}; // 文字ごとの打ち間違え回数（リザルト画面の「ミスが多かった文字」表示用）
// コンテストナンバー「5NN」の「NN」部分の599入力対応: 1文字目でN/9どちらを打ったか記録し、
// 2文字目はそれと同じ流儀(N→N、9→9)の場合のみ正解とする（59Nや5N9のような混在は不正解）。
// 新しい単語に進むたび(nextTxWord())にnullへ戻す。
let rstNineChoice = null;
let TX_CHAR_GAP = 280;
let TX_DOT_TIME = 1.2 / 15; // 15 WPM デフォルト、設定で 10-30 から選択可能
// Iambic keyer state
let dotHeld = false, dashHeld = false;
// dotLatched/dashLatched: キーを「押した」事実を、keyup で即座に消さずkeyerStep()が
// 実際にその符号を送信するまで保持するためのラッチ。素早いタップ（押してすぐ離す）だと、
// 次のkeyerStep()実行タイミング（前の符号送出＋ギャップ分、後）までにkeyup済みとなり
// dotHeld/dashHeldだけで判定すると符号が消えてしまう（例: N=－・でJ(長点)の直後に
// SPACE(短点)を素早くタップすると短点が無効になる）不具合の対策。
let dotLatched = false, dashLatched = false;
let lastSentSym = null;
let keyerPending = false;
// Key bindings
let dotKey  = 'Space';
let dashKey = 'KeyJ';
let _pendingDotKey = null, _pendingDashKey = null, _capturingFor = null;
// Scope state
let scopeRunning = false;
const SCOPE_W = 600, SCOPE_H = 160;
const SPEC_H = 92, FALL_H = 68;
const CW_X = SCOPE_W / 2;
const PX_PER_HZ = SCOPE_W / 3000;
const FILT_X1 = CW_X - 250 * PX_PER_HZ;
const FILT_X2 = CW_X + 250 * PX_PER_HZ;
let waterfallRows = [];
let smoothSpectrum = new Float32Array(SCOPE_W).fill(0);
let toneStrength = 0;
let toneSchedule = [];
// DOM refs
const beginnerDisplay = document.getElementById('beginner-display');
// Free mode
let freeTextBuffer = '';

// ゲーム中は外部キーボードの Space / 矢印キーなどによるページ移動を無効化する。
// capture 段階で処理し、モバイルブラウザの既定動作より先に preventDefault する。
const VIEWPORT_SCROLL_KEYS = new Set([
    'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar'
]);

function preventGameplayViewportMovement(e) {
    if (!document.documentElement.classList.contains('game-active')) return;
    const target = e.target;
    if (target instanceof Element && (target.matches('input, select, textarea') || target.isContentEditable)) return;
    if (VIEWPORT_SCROLL_KEYS.has(e.code) || VIEWPORT_SCROLL_KEYS.has(e.key)) {
        e.preventDefault();
    }
}

function setGameplayViewportLock(active) {
    document.documentElement.classList.toggle('game-active', active);
    document.body.classList.toggle('game-active', active);
    if (active && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
    }
}

document.addEventListener('keydown', preventGameplayViewportMovement, { capture: true, passive: false });
document.addEventListener('keyup', preventGameplayViewportMovement, { capture: true, passive: false });

// ── キーボードショートカット: マウスなしでロビー/リザルト画面を操作 ─────────────
function isTypingContext(target) {
    return target instanceof Element && (target.matches('input, select, textarea') || target.isContentEditable);
}

document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const typing = isTypingContext(e.target);

    // ロビー画面: Aキー（Morse BoardでAを打鍵した場合も同じキー入力として届く）でスタート
    // ※テキスト入力中（英字なので）、およびキー設定モーダル表示中は無視する
    const kcModalOpen = document.getElementById('key-customize-modal')?.classList.contains('open');
    const startScreen = document.getElementById('start-screen');
    const onLobbyScreen = startScreen && !startScreen.classList.contains('hidden');
    if (onLobbyScreen && !kcModalOpen) {
        if (!typing && !_capturingFor && e.key.toUpperCase() === 'A') {
            e.preventDefault();
            unlockAndPrepare();
            return;
        }
        // ロビー画面: 1/3/5キー（Morse Boardで対応する符号を打鍵した場合も同じキー入力として届く）で
        // 制限時間タブ（1分/3分/5分）を切り替える（ランキング画面の同種のショートカットと同じ仕組み）
        if (!typing && !_capturingFor && (e.key === '1' || e.key === '3' || e.key === '5')) {
            const seconds = { '1': '60', '3': '180', '5': '300' }[e.key];
            const timeBtn = document.querySelector(`#time-tabs .time-tab[data-value="${seconds}"]`);
            if (timeBtn) {
                e.preventDefault();
                selectTimeTab(timeBtn, 'updateTxUrlState');
            }
            return;
        }
        // ロビー画面: Fキー（Morse BoardでFを打鍵した場合も同じキー入力として届く）でフリー入力モードへ
        if (!typing && !_capturingFor && e.key.toUpperCase() === 'F') {
            e.preventDefault();
            startFreeMode();
            return;
        }
        // ロビー画面: 単語種別タブの切り替え。J=コンテスト(国内)、W=コンテスト(海外)、V=単語
        // （いずれもMorse Boardで対応する符号を打鍵した場合も同じキー入力として届く。
        // ランキング画面の単語種別サブタブとも同じキー割り当てで揃えている）。
        if (!typing && !_capturingFor) {
            const key = e.key.toUpperCase();
            if (key === 'J' || key === 'W' || key === 'V') {
                e.preventDefault();
                selectWordCategory({ J: 'CONTEST', W: 'CONTEST_DX', V: 'VOCABULARY' }[key]);
                return;
            }
            // ロビー画面: Oキー（Morse BoardでOを打鍵した場合も同じキー入力として届く）で
            // 一発勝負（ミスで即終了）トグルをON/OFF切り替える
            if (key === 'O') {
                e.preventDefault();
                const oneshotCheck = document.getElementById('oneshot-mode-check');
                if (oneshotCheck) {
                    oneshotCheck.checked = !oneshotCheck.checked;
                    setOneshotMode(oneshotCheck.checked);
                }
                return;
            }
        }
        // シークレットショートカット: Sキー（Morse Boardでsを打鍵した場合も同じキー入力として届く）
        // で、現在選択中の制限時間タブの状態を保ったまま送信モードのランキング画面へ。
        // 使い方ページのショートカット一覧にのみ記載し、UI上には明示しない。
        if (!typing && !_capturingFor && e.key.toUpperCase() === 'S') {
            e.preventDefault();
            const minutes = Math.round(parseInt(document.getElementById('time-select').value) / 60);
            const base = (LANG === 'en') ? '/ranking-en.html' : '/ranking.html';
            location.href = `${base}?mode=TX&wordcat=${wordCategory}&time=${minutes}`;
            return;
        }
        // ロビー画面（Morse Board）: ？打鍵（・・－－・・）でモールス打のトップ画面へ戻る
        // ※morseBoardMode変数はゲーム開始時にしか同期されないため、ロビーではチェックボックスを直接見る
        const lobbyMorseBoardOn = document.getElementById('morse-board-mode-check')?.checked;
        if (!typing && !_capturingFor && lobbyMorseBoardOn && e.key === '?') {
            e.preventDefault();
            location.href = (LANG === 'en') ? '/index-en.html' : 'https://jl1gix.com';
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

    // リザルト画面: Escキーは常に、Morse Boardモードで遊んだ回はR打鍵でもロビーへ戻る
    // ※Rは英字なのでテキスト入力中は無視するが、Escは制御キーなので入力中でも有効
    const resultScreen = document.getElementById('result-screen');
    if (resultScreen && !resultScreen.classList.contains('hidden')) {
        // 「/」キー（Morse Boardで/を打鍵した場合も同じキー入力として届く）でニックネーム入力欄へフォーカス。
        // フォーカス済みの状態で再度「/」が押された場合、Morse Boardモードのみ Enter と同様に確定する
        // （非Morse Boardモードでは確定は「設定する」ボタンかEnterキーのみ）。
        if (e.key === '/') {
            const nicknameInput = document.getElementById('nickname-input');
            const regArea = document.getElementById('score-reg-area');
            if (nicknameInput && regArea && regArea.style.display !== 'none') {
                e.preventDefault();
                if (document.activeElement === nicknameInput) {
                    if (morseBoardMode) setNickname();
                } else {
                    nicknameInput.focus();
                }
                return;
            }
        }
        // リザルト画面: Sキー（Morse BoardでSを打鍵した場合も同じキー入力として届く）で
        // 今プレイしたモード・制限時間（スコア登録済みならhlパラメータも含めて）のランキング画面へ。
        if (!typing && e.key.toUpperCase() === 'S') {
            e.preventDefault();
            const minutes = Math.round(initialSeconds / 60);
            const hl = _registeredId ? `&hl=${encodeURIComponent(_registeredId)}` : '';
            const base = (LANG === 'en') ? '/ranking-en.html' : '/ranking.html';
            location.href = `${base}?mode=TX&wordcat=${wordCategory}&time=${minutes}${hl}`;
            return;
        }
        if (e.code === 'Escape' || (!typing && morseBoardMode && e.key.toUpperCase() === 'R')) {
            e.preventDefault();
            retryGame();
            return;
        }
    }

    // フリー入力画面(送信モード・お遊びモード共通)でプレイ中: Rキーでそれまで打った文字をリセットする
    // （RESETボタンと同じ処理。ロビーへ戻るEsc等、他のショートカットは変更しない）
    if (!typing && !_capturingFor && !kcModalOpen && e.key.toUpperCase() === 'R' && isPlaying) {
        const freeScreenForReset = document.getElementById('free-screen');
        if (freeScreenForReset && !freeScreenForReset.classList.contains('hidden')) {
            e.preventDefault();
            resetFreeMode();
            return;
        }
    }

    // プレイ中: Escキーで強制的にロビーへ戻る（送信モード・フリー入力モード共通）
    // ※Escは制御キーなので、入力欄にフォーカスがあっても常に有効にする
    // ※Morse Boardモードでプレイ中は、？打鍵（・・－－・・）でも同様に扱う
    if ((e.code === 'Escape' || (!typing && morseBoardMode && e.key === '?')) && isPlaying) {
        const gameScreen = document.getElementById('game-screen');
        const freeScreen = document.getElementById('free-screen');
        if (gameScreen && !gameScreen.classList.contains('hidden')) {
            e.preventDefault();
            quitGame();
            return;
        }
        if (freeScreen && !freeScreen.classList.contains('hidden')) {
            e.preventDefault();
            quitFreeMode();
            return;
        }
    }
});

// ── Key label helper ───────────────────────────────────────────────────────────
function getKeyLabel(code) {
    if (code === 'Space') return 'SPACE';
    if (code.startsWith('Key'))   return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    const arrowMap = {ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→'};
    if (arrowMap[code]) return arrowMap[code];
    return code;
}

// ── Key Customize ──────────────────────────────────────────────────────────────
function openKeyCustomize() {
    _pendingDotKey  = dotKey;
    _pendingDashKey = dashKey;
    _capturingFor   = null;
    document.getElementById('kc-error').textContent = '';
    updateKcBtns();
    // プレイ中(特にフリー入力画面)に開かれた場合に備え、押しっぱなし状態をリセットして
    // キーヤーループが鳴り続けたままにならないようにする
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false;
    document.getElementById('key-customize-modal').classList.add('open');
    document.addEventListener('keydown', onKeyCapture);
}
function closeKeyCustomize() {
    _capturingFor = null;
    document.getElementById('key-customize-modal').classList.remove('open');
    document.removeEventListener('keydown', onKeyCapture);
}
function updateKcBtns() {
    const db = document.getElementById('dot-key-btn');
    const ab = document.getElementById('dash-key-btn');
    db.textContent = _capturingFor === 'dot'  ? t('keyWaiting') : getKeyLabel(_pendingDotKey);
    ab.textContent = _capturingFor === 'dash' ? t('keyWaiting') : getKeyLabel(_pendingDashKey);
    db.classList.toggle('listening', _capturingFor === 'dot');
    ab.classList.toggle('listening', _capturingFor === 'dash');
}
function startKeyCapture(which) {
    _capturingFor = which;
    document.getElementById('kc-error').textContent = '';
    updateKcBtns();
}
function onKeyCapture(e) {
    if (!_capturingFor) return;
    e.preventDefault();
    if (e.code === 'Escape') { closeKeyCustomize(); return; }
    if (e.code === 'Enter')  { saveKeyCustomize();  return; }
    const code = e.code;
    if (_capturingFor === 'dot') {
        if (code === _pendingDashKey) {
            document.getElementById('kc-error').textContent = t('errDashConflict');
            _capturingFor = null; updateKcBtns(); return;
        }
        _pendingDotKey = code;
    } else {
        if (code === _pendingDotKey) {
            document.getElementById('kc-error').textContent = t('errDotConflict');
            _capturingFor = null; updateKcBtns(); return;
        }
        _pendingDashKey = code;
    }
    _capturingFor = null;
    document.getElementById('kc-error').textContent = '';
    updateKcBtns();
}
function saveKeyCustomize() {
    dotKey  = _pendingDotKey;
    dashKey = _pendingDashKey;
    updateTxModeDesc();
    closeKeyCustomize();
}
// 初心者モード／Morse Boardモードのチェックボックス状態をURLのクエリ文字列に反映する。
// リロード時に下の初期化処理がこのURLを読み直すため、設定を保ったままリロードできる
// (初心者モード・Morse Board・一発勝負はlocalStorageを使わないため、クエリ文字列の無い
// 新規リンクからのアクセスでは常にデフォルトになる。ただし単語種別タブ・制限時間タブの2つは、
// ランキング画面と同様にlocalStorageにも保存し、リロード・戻るで再度開いた場合に前回選んだ
// 内容を復元できるようにしている。新規リンクからのアクセス時は従来通りデフォルトになる)。
// 言語切替ボタン(🌐)のリンク先にも、現在のURLクエリ文字列（タブ状態）をそのまま引き継がせる。
// これが無いと、タブを切り替えた状態から言語を切り替えた際にデフォルト状態のページへ
// 飛んでしまい、選択していたタブ状態が失われてしまう。
function updateLangSwitchHref(queryString) {
    const langLink = document.getElementById('lang-switch-btn');
    if (!langLink) return;
    const base = langLink.getAttribute('href').split('?')[0];
    langLink.href = base + queryString;
}
// performance APIのnavigation typeから、リロード・戻る/進むによる再訪問かどうかを判定する
// (ランキング画面のisReturningVisit()と同じ考え方。新規リンクからのアクセスでは単語種別/
// 制限時間タブの復元を行わないための判定に使う)。
function isReturningVisit() {
    try {
        const nav = performance.getEntriesByType('navigation')[0];
        if (!nav) return false;
        return nav.type === 'reload' || nav.type === 'back_forward';
    } catch (e) {
        return false;
    }
}
const TX_STORAGE_WORDCAT = 'morseda_tx_wordcat';
const TX_STORAGE_TIME = 'morseda_tx_time';
function updateTxUrlState() {
    const params = new URLSearchParams(window.location.search);
    const beginnerCheck = document.getElementById('beginner-mode-check');
    const morseBoardCheck = document.getElementById('morse-board-mode-check');
    const timeSelect = document.getElementById('time-select');
    params.set('beginner', (beginnerCheck && beginnerCheck.checked) ? '1' : '0');
    params.set('morseboard', (morseBoardCheck && morseBoardCheck.checked) ? '1' : '0');
    if (timeSelect) params.set('time', timeSelect.value);
    params.set('wordcat', wordCategory);
    params.set('oneshot', oneshotMode ? '1' : '0');
    history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    updateLangSwitchHref('?' + params.toString());
    // 単語種別タブ・制限時間タブはlocalStorageにも保存し、次回リロード・戻るでの復元に使う。
    try {
        localStorage.setItem(TX_STORAGE_WORDCAT, wordCategory);
        if (timeSelect) localStorage.setItem(TX_STORAGE_TIME, timeSelect.value);
    } catch (e) {}
}
function updateTxModeDesc() {
    const morseBoardModeCheck = document.getElementById('morse-board-mode-check');
    const isMorseBoard = Boolean(morseBoardModeCheck && morseBoardModeCheck.checked);
    const wpmSettingItem = document.getElementById('wpm-setting-item');
    if (wpmSettingItem) wpmSettingItem.classList.toggle('hidden', isMorseBoard);
    const settingsGrid = wpmSettingItem && wpmSettingItem.parentElement;
    if (settingsGrid) settingsGrid.classList.toggle('morse-board-settings', isMorseBoard);
    const startHintLabel = document.getElementById('start-hint-label');
    if (startHintLabel) startHintLabel.textContent = isMorseBoard ? t('startHintMorseBoard') : t('startHintKey');
    const wordPart = t('modeDescWordPart_' + wordCategory);
    if (isMorseBoard) {
        document.getElementById('mode-description').innerHTML = t('modeDescMorseBoard', wordPart);
        updateKeyAssignDisplay();
        return;
    }
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouchDevice) {
        document.getElementById('mode-description').innerHTML = t('modeDescTouch', wordPart);
    } else {
        document.getElementById('mode-description').innerHTML = t('modeDescDesktop', wordPart, getKeyLabel(dotKey), getKeyLabel(dashKey));
    }
    updateKeyAssignDisplay();
}

// キーラベルを、実物のキー形状に近いアイコンで描画する（Space＝横長の長方形、それ以外＝正方形）
function renderKeyCap(label) {
    const isSpace = (label === 'SPACE');
    if (isSpace) {
        return `<span style="display:inline-block; min-width:76px; height:34px; line-height:30px; padding:0 12px; border:2.5px solid var(--primary); border-radius:6px; background:rgba(0,192,96,0.14); font-weight:bold; font-size:1rem; text-align:center; box-shadow:0 0 8px rgba(0,192,96,0.35); vertical-align:middle;">${label}</span>`;
    }
    return `<span style="display:inline-block; width:38px; height:34px; line-height:30px; border:2.5px solid var(--primary); border-radius:6px; background:rgba(0,192,96,0.14); font-weight:bold; font-size:1.1rem; text-align:center; box-shadow:0 0 8px rgba(0,192,96,0.35); vertical-align:middle;">${label}</span>`;
}

// 送信モード/フリー入力モードのプレイ画面に、短点・長点の現在のキー割り当てを横並びで常時表示する
function updateKeyAssignRow(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (morseBoardMode) {
        el.style.display = 'none';
        return;
    }
    el.style.display = 'flex';
    // フリー入力画面の常時表示行にだけ、その場でキー設定を変更できる小さなボタンを添える
    const customizeBtn = (elementId === 'free-key-assign-row')
        ? `<button onclick="openKeyCustomize()" style="margin:0 0 0 10px; padding:4px 12px; font-size:0.7rem; letter-spacing:1px;">${t('freeKeyCustomizeBtn')}</button>`
        : '';
    el.innerHTML =
        `<span style="color:var(--primary);font-weight:bold;font-size:0.78rem;">${t('dotLabel')}</span> ${renderKeyCap(getKeyLabel(dotKey))}` +
        `<span style="color:var(--primary);font-weight:bold;font-size:0.78rem;margin-left:6px;">${t('dashLabel')}</span> ${renderKeyCap(getKeyLabel(dashKey))}` +
        customizeBtn;
}

// ロビー画面のキー設定欄用の小さめキーキャップ表示
function renderKeyCapSmall(label) {
    const isSpace = (label === 'SPACE');
    const base = 'display:inline-block; border:1.5px solid var(--primary); border-radius:4px; background:rgba(0,192,96,0.14); font-weight:bold; text-align:center; line-height:1; vertical-align:middle;';
    if (isSpace) {
        return `<span style="${base} min-width:38px; padding:3px 7px; font-size:0.6rem;">${label}</span>`;
    }
    return `<span style="${base} width:19px; height:19px; line-height:16px; font-size:0.62rem;">${label}</span>`;
}

// 送信モードのロビー画面右側に、短点・長点の現在のキー割り当てを一目でわかるよう表示する
function updateKeyAssignDisplay() {
    const el = document.getElementById('key-assign-display');
    if (!el) return;
    const morseBoardModeCheck = document.getElementById('morse-board-mode-check');
    if (morseBoardModeCheck && morseBoardModeCheck.checked) {
        el.style.display = 'none';
        return;
    }
    el.style.display = '';
    el.innerHTML =
        `<div style="display:flex; align-items:center; justify-content:flex-end; gap:6px; margin-bottom:5px;">
            <span style="color:var(--primary);font-weight:bold;">${t('dotLabel')}</span>
            ${renderKeyCapSmall(getKeyLabel(dotKey))}
        </div>
        <div style="display:flex; align-items:center; justify-content:flex-end; gap:6px;">
            <span style="color:var(--primary);font-weight:bold;">${t('dashLabel')}</span>
            ${renderKeyCapSmall(getKeyLabel(dashKey))}
        </div>`;
}

// ── Callsign / RST ─────────────────────────────────────────────────────────────
function generateJapanCallsign() {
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
function generateJapanRST() {
    const areas = ['101','102','103','104','105','106','107','108','109','110','111','112','113','114'];
    for (let i = 2; i <= 48; i++) areas.push(i.toString().padStart(2,'0'));
    return '5NN' + areas[Math.floor(Math.random() * areas.length)] + ['H','M','L','P'][Math.floor(Math.random()*4)];
}

// ── 世界基準コールサイン/コンテストナンバー(CQ World-Wide DX Contest方式) ────────────
// 「コンテスト（海外）」タブ(wordCategory === 'CONTEST_DX')選択時に、日本語版・英語版を問わず、
// 日本に限らず世界各国の局を模したコールサイン・交換ナンバー(RST+CQゾーン)を生成する。
// 参考: https://cqww.com/ (CQ World-Wide DX Contest)。
// 各国の重みは実際のアマチュア無線局数(2024年版ランキング、出典:
// https://hb9v.ch/en/radioamateurs-monde-classement-pays/ )の平方根をもとに算出した相対値。
// 局数そのままの比率だと日本・米国だけで7割以上を占めてミックス感が薄れてしまうため、
// 平方根で緩和しつつ、実際の規模感の大小関係(日本・米国が多く、他国が続く)は保っている。
// プレフィックスは https://en.wikipedia.org/wiki/ITU_prefix 等で裏取りした代表的なもの。
// zone: その国のCQゾーン(単一ゾーンの国)。zoneByDigit: 複数ゾーンにまたがる国(USA/カナダ/ロシア/
// オーストラリア)で、コールサイン中の地域番号(桁)ごとの実際のCQゾーン対応(出典:
// https://www.mapability.com/ei8ic/contest/cqz.php )。これにより、コールサインとRSTのCQゾーンが
// 矛盾しないようにしている(以前はコールサインの国と無関係にCQゾーンを完全ランダム生成していたため、
// 例えば日本のコールサインに北米のゾーンが付くなどの矛盾があった)。
const WORLDWIDE_PREFIX_POOL = [
    { prefixes: ['W','K','N','AA','AC','AE'],              weight: 88, zoneByDigit: {'0':4,'1':5,'2':5,'3':5,'4':5,'5':4,'6':3,'7':3,'8':4,'9':4} }, // USA（約78.0万局）
    { prefixes: ['HS'],                                     weight: 38, zone: 26 }, // Thailand（約14.1万局）
    { prefixes: ['HL'],                                     weight: 38, zone: 25 }, // South Korea（約14.1万局）
    { prefixes: ['DL','DK','DJ','DF','DG','DH','DO'],       weight: 28, zone: 14 }, // Germany（約8.0万局）
    { prefixes: ['BV','BM','BX'],                           weight: 26, zone: 24 }, // Taiwan（約6.9万局）
    { prefixes: ['EA'],                                     weight: 24, zone: 14 }, // Spain（約5.9万局）
    { prefixes: ['G','M'],                                  weight: 24, zone: 14 }, // UK（約5.8万局）
    { prefixes: ['VE','VA'],                                weight: 21, zoneByDigit: {'0':4,'1':5,'2':5,'3':4,'4':4,'5':4,'6':4,'7':3,'8':4,'9':5} }, // Canada（約4.4万局）
    { prefixes: ['R','UA','RA','RK','RN','RU','RW','RZ'],   weight: 19, zoneByDigit: {'0':19,'1':16,'2':16,'3':16,'4':16,'5':16,'6':16,'7':16,'8':16,'9':17} }, // Russia（約3.8万局）
    { prefixes: ['PY','PP','PU'],                           weight: 18, zone: 11 }, // Brazil（約3.2万局）
    { prefixes: ['I','IK','IZ','IW','IU'],                  weight: 17, zone: 15 }, // Italy（約3.0万局）
    { prefixes: ['YB','YC','YD'],                           weight: 17, zone: 28 }, // Indonesia（約2.8万局）
    { prefixes: ['F'],                                      weight: 14, zone: 14 }, // France（約1.9万局）
    { prefixes: ['UR','UT','UX','UY'],                      weight: 13, zone: 16 }, // Ukraine（約1.7万局）
    { prefixes: ['LU','LW'],                                weight: 13, zone: 13 }, // Argentina（約1.7万局）
    { prefixes: ['SP','SQ','SN'],                           weight: 13, zone: 15 }, // Poland（約1.6万局）
    { prefixes: ['VK'],                                     weight: 12, zoneByDigit: {'0':30,'1':30,'2':30,'3':30,'4':30,'5':30,'6':29,'7':30,'8':29,'9':30} }, // Australia（約1.5万局）
    { prefixes: ['PA','PE','PD'],                           weight: 12, zone: 14 }, // Netherlands（約1.5万局）
];
const WORLDWIDE_JAPAN_WEIGHT = 114; // Japan（約129.6万局、同資料で世界第1位。日本も忘れず混ぜる）
const WORLDWIDE_JAPAN_ZONE = 25; // 日本のCQゾーン
// generateWorldwideCallsign()で選ばれた局の実際のCQゾーンを、直後のgenerateWorldwideRST()呼び出しまで
// 保持する変数(コールサインとRSTのCQゾーンが矛盾しないようにするため。コールサイン→RSTの順で必ず
// 交互に出題される既存のnextWord()/nextTxWord()の挙動を前提にしている)。
let _pendingWorldwideZone = null;
function generateWorldwideCallsign() {
    const rAZ = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
    const r09 = () => Math.floor(Math.random() * 10).toString();
    const poolTotal = WORLDWIDE_PREFIX_POOL.reduce((s, e) => s + e.weight, 0);
    let r = Math.random() * (poolTotal + WORLDWIDE_JAPAN_WEIGHT);
    if (r < WORLDWIDE_JAPAN_WEIGHT) {
        _pendingWorldwideZone = WORLDWIDE_JAPAN_ZONE;
        return generateJapanCallsign();
    }
    r -= WORLDWIDE_JAPAN_WEIGHT;
    let entry = WORLDWIDE_PREFIX_POOL[WORLDWIDE_PREFIX_POOL.length - 1];
    for (const e of WORLDWIDE_PREFIX_POOL) {
        if (r < e.weight) { entry = e; break; }
        r -= e.weight;
    }
    const pfx = entry.prefixes[Math.floor(Math.random() * entry.prefixes.length)];
    const suffixLen = (Math.random() < 0.6) ? 3 : 2;
    let suffix = '';
    for (let i = 0; i < suffixLen; i++) suffix += rAZ();
    const digit = r09();
    _pendingWorldwideZone = entry.zoneByDigit ? entry.zoneByDigit[digit] : entry.zone;
    const call = pfx + digit + suffix;
    if (Math.random() < 0.3) return call + '/' + r09();
    return call;
}
// CQ World-Wide DX Contestの交換ナンバー形式(RST+CQゾーン)。CQゾーンは直前のコールサインの
// 国・地域と矛盾しないよう_pendingWorldwideZoneの値を使う(念のためnullの場合のみランダムに1〜40へ)。
// 日本語版の「電力区分(H/M/L/P)」のような追加サフィックスは付けない。
function generateWorldwideRST() {
    const zoneNum = (_pendingWorldwideZone != null) ? _pendingWorldwideZone : (1 + Math.floor(Math.random() * 40));
    const zone = String(zoneNum).padStart(2, '0');
    return '5NN' + zone;
}

function generateCallsign() {
    return (wordCategory === 'CONTEST_DX') ? generateWorldwideCallsign() : generateJapanCallsign();
}
function generateRST() {
    return (wordCategory === 'CONTEST_DX') ? generateWorldwideRST() : generateJapanRST();
}

// ── Audio unlock + prepare ─────────────────────────────────────────────────────
function unlockAndPrepare() {
    gameMode = 'TX';
    const wpmVal = parseInt(document.getElementById('wpm-select').value);
    TX_DOT_TIME = 1.2 / wpmVal;
    morseBoardMode = document.getElementById('morse-board-mode-check').checked;
    document.getElementById('wpm-display').innerText = morseBoardMode ? 'KEY' : wpmVal;
    const gameplayKeyHint = document.getElementById('gameplay-key-hint');
    if (gameplayKeyHint) gameplayKeyHint.textContent = morseBoardMode ? t('gameplayHintMorseBoard') : t('gameplayHintEsc');
    beginnerMode = document.getElementById('beginner-mode-check').checked;
    document.getElementById('game-screen').classList.toggle('beginner-compact', beginnerMode);
    if (beginnerMode) {
        beginnerDisplay.classList.remove('hidden');
    } else {
        // 前回のプレイで残った初心者表示を消す
        beginnerDisplay.classList.add('hidden');
        beginnerDisplay.classList.remove('tx-beginner');
        beginnerDisplay.innerHTML = '';
    }
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(1, 0);
        masterGain.connect(audioCtx.destination);
    }
    const doResume = (audioCtx.state === 'suspended') ? audioCtx.resume() : Promise.resolve();
    const unlockBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.1, audioCtx.sampleRate);
    const unlockSrc = audioCtx.createBufferSource();
    unlockSrc.buffer = unlockBuf;
    unlockSrc.connect(masterGain);
    unlockSrc.start(0);
    audioCtx.onstatechange = () => { if (audioCtx.state === 'suspended') audioCtx.resume(); };
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    updateKeyAssignRow('game-key-assign-row');
    setGameplayViewportLock(true);
    document.getElementById('game-start-overlay').classList.remove('hidden');
    document.getElementById('tx-target-text').textContent = '';
    document.getElementById('tx-input-render').textContent = '';
    beginnerDisplay.innerHTML = '';
    document.getElementById('status-msg').innerText = 'READY...';
    const selectedSeconds = parseInt(document.getElementById('time-select').value);
    const selectedMinutes = Math.floor(selectedSeconds / 60);
    const selectedRemainder = selectedSeconds % 60;
    document.getElementById('timer').innerText =
        `${String(selectedMinutes).padStart(2,'0')}:${String(selectedRemainder).padStart(2,'0')}`;
    document.getElementById('score').innerText = '0';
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
    masterGain.gain.setValueAtTime(1, audioCtx.currentTime);
    timerId = setInterval(tick, 1000);
    startTxGame();
}

// ── Audio helpers ──────────────────────────────────────────────────────────────
function killCurrentAudio() {
    activeOscillators.forEach(o => { try { o.stop(); } catch(e){} });
    activeOscillators = [];
    toneSchedule = [];
}

function tick() {
    if (!isPlaying) return;
    timeLeft--;
    const m = Math.floor(timeLeft / 60), s = timeLeft % 60;
    document.getElementById('timer').innerText = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    if (timeLeft <= 0) endGame();
}

// ── TX Game ────────────────────────────────────────────────────────────────────
function startTxGame() {
    txCharIndex = 0; txGroupIndex = 0; txMorseInput = ''; txCharTimer = null;
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; lastSentSym = null; keyerPending = false;
    nextTxType = 'CALLSIGN';
    txMistakeCounts = {};
    resetAllWordBags();
    // 前回プレイの短点・長点表示をクリア
    const _txMorseBox = document.getElementById('tx-morse-input');
    const _txMorseRender = document.getElementById('tx-input-render');
    if (_txMorseRender) _txMorseRender.innerHTML = '';
    if (_txMorseBox) _txMorseBox.style.display = (beginnerMode && !morseBoardMode) ? '' : 'none';
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    TX_CHAR_GAP = computeCharGap(TX_DOT_TIME, isTouch, Math.round(1.2 / TX_DOT_TIME));  // モバイル: dit×5.0 / デスクトップ: dit×2.0 (どちらもWPM連動、初心者帯はさらに1.3倍)
    if (isTouch && !morseBoardMode) document.getElementById('tx-paddle-area').classList.remove('hidden');
    document.getElementById('status-msg').innerText = morseBoardMode ? 'MORSE BOARD READY...' : 'TRANSMIT...';
    document.addEventListener('keydown', onTxKeyDown);
    document.addEventListener('keyup',   onTxKeyUp);
    nextTxWord();
}

function nextTxWord() {
    rstNineChoice = null;
    if (wordCategory === 'CONTEST' || wordCategory === 'CONTEST_DX') {
        txWordIsCallsign = (nextTxType === 'CALLSIGN');
        const raw = txWordIsCallsign ? generateCallsign() : generateRST();
        nextTxType = txWordIsCallsign ? 'RST' : 'CALLSIGN';
        txWord = raw.split('');
        txGroups = txWord.slice();
        txGroupOwner = txWord.map((_, i) => i);
    } else {
        txWordIsCallsign = false;
        const raw = pickWordFromBag(wordCategory, GENERAL_WORD_LIST);
        txWord = Array.from(raw);
        txGroups = txWord.slice();
        txGroupOwner = txWord.map((_, i) => i);
    }
    txCharIndex = 0; txGroupIndex = 0; txMorseInput = '';
    renderTxInput();
    updateTxDisplay();
    if (beginnerMode) updateTxBeginnerDisplay();
    document.getElementById('status-msg').innerText = morseBoardMode ? 'MORSE BOARD READY...' : 'TRANSMIT...';
}

function updateTxDisplay() {
    const target = document.getElementById('tx-target-text');
    target.innerHTML = txWord.map((ch, i) => {
        if (i < txCharIndex) return `<span class="tx-char-done">${ch}</span>`;
        if (i === txCharIndex) return `<span class="tx-char-current">${ch}</span>`;
        return `<span class="tx-char-next">${ch}</span>`;
    }).join('');
    fitTxTargetText();
}

// PC・スマホとも基本は同じ3.5remで表示し、枠からはみ出す場合だけ縮小する。
function fitTxTargetText() {
    const target = document.getElementById('tx-target-text');
    const display = document.getElementById('tx-word-display');
    if (!target || !display || !target.textContent) return;

    target.style.fontSize = '3.5rem';
    const availableWidth = Math.max(0, display.clientWidth - 8);
    if (target.scrollWidth <= availableWidth) return;

    let lower = 16;
    let upper = parseFloat(getComputedStyle(target).fontSize);
    for (let i = 0; i < 9; i++) {
        const middle = (lower + upper) / 2;
        target.style.fontSize = `${middle}px`;
        if (target.scrollWidth <= availableWidth) lower = middle;
        else upper = middle;
    }
    target.style.fontSize = `${lower}px`;
}

window.addEventListener('resize', () => {
    if (isPlaying && gameMode === 'TX') fitTxTargetText();
});

function updateTxBeginnerDisplay() {
    if (!beginnerMode) return;
    const grp = txGroups[txGroupIndex];
    if (!grp) { beginnerDisplay.innerHTML = ''; beginnerDisplay.classList.remove('tx-beginner'); return; }
    // 表示は常に本来の1・0の符号のまま（カットナンバーは正解判定でのみ別解として許容）
    const code = MORSE_CODE[grp];
    if (!code) { beginnerDisplay.innerHTML = ''; beginnerDisplay.classList.remove('tx-beginner'); return; }
    beginnerDisplay.classList.add('tx-beginner');
    beginnerDisplay.innerHTML = code.split('').map(sym => {
        const isDot = sym === '.';
        const symSpan = `<span class="${isDot ? 'msym-dot-lg' : 'msym-dash-lg'}"></span>`;
        // Morse Boardモード時は、モールス未経験者でもどちらのパドル側を打てばよいか
        // わかるように、各符号の下に左右どちらのパドルかを示すラベルを添える。
        if (morseBoardMode) {
            const label = t(isDot ? 'paddleSideDot' : 'paddleSideDash');
            return `<span class="msym-key-wrap">${symSpan}<span class="msym-key-label">${label}</span></span>`;
        }
        return symSpan;
    }).join('');
}

function renderTxInput() {
    const box = document.getElementById('tx-morse-input');
    // 送信モード(TX)で初心者モードOFFなら打鍵中の短点・長点は非表示(音だけで判断)
    if (gameMode === 'TX' && (morseBoardMode || !beginnerMode)) {
        box.style.display = 'none';
        document.getElementById('tx-input-render').innerHTML = '';
        return;
    }
    box.style.display = '';
    // 打鍵のたびにinnerHTMLを総入れ替えすると、既に表示済みの符号まで出現アニメーションが
    // 再生され直してしまい、画面がガタついて見える原因になるため、新しく打った符号だけを
    // 追加する(リセット時や短くなった場合のみ総入れ替えする)。
    // また、符号が0個の状態は枠の高さがmin-heightまで縮んでしまい、1文字分打ち終えて
    // 次の文字に移るたびに枠が上下に戻る("がたつく")ため、符号が無いときも高さ確保用の
    // 見えないプレースホルダーを1つ置き、枠の高さを常に符号表示時と同じに保つ。
    const render = document.getElementById('tx-input-render');
    const target = txMorseInput.length;
    const hasPlaceholder = render.children.length === 1 && render.children[0].classList.contains('msym-placeholder');
    if (target === 0) {
        if (!hasPlaceholder) {
            render.innerHTML = '';
            const ph = document.createElement('span');
            ph.className = 'msym-dot-lg msym-placeholder';
            render.appendChild(ph);
        }
        return;
    }
    if (hasPlaceholder || target < render.children.length) render.innerHTML = '';
    for (let i = render.children.length; i < target; i++) {
        const span = document.createElement('span');
        span.className = txMorseInput[i] === '.' ? 'msym-dot-lg' : 'msym-dash-lg';
        render.appendChild(span);
    }
}

// ── Iambic keyer ───────────────────────────────────────────────────────────────
function keyerStep() {
    keyerPending = false;
    if (!isPlaying || (gameMode !== 'TX' && gameMode !== 'FREE')) return;
    // 物理的に押されているか(Held)、まだ消費されていないタップがあるか(Latched)のどちらかで判定する
    const dotActive = dotHeld || dotLatched;
    const dashActive = dashHeld || dashLatched;
    if (!dotActive && !dashActive) {
        if (txMorseInput && !txCharTimer) {
            txCharTimer = setTimeout(
                gameMode === 'FREE' ? decodeFreeChar : decodeTxChar,
                TX_CHAR_GAP
            );
        }
        return;
    }
    if (txCharTimer) { clearTimeout(txCharTimer); txCharTimer = null; }
    let sym;
    if (dotActive && dashActive) {
        sym = (lastSentSym === '.') ? '-' : '.';
    } else {
        sym = dotActive ? '.' : '-';
    }
    // 今回送信した符号のラッチだけを消費する（もう一方はまだ未処理の可能性があるため残す）
    if (sym === '.') dotLatched = false; else dashLatched = false;
    lastSentSym = sym;
    playSidetone(sym === '-');
    txMorseInput += sym;
    if (gameMode === 'FREE') renderFreeInput(); else renderTxInput();
    const elemMs = (sym === '.' ? TX_DOT_TIME : TX_DOT_TIME * 3) * 1000;
    const gapMs  = TX_DOT_TIME * 1000;
    keyerPending = true;
    setTimeout(keyerStep, elemMs + gapMs);
}

function startKeyerLoop() {
    if (!keyerPending) keyerStep();
}

function tapSymbol(isDash) {
    if (!isPlaying || (gameMode !== 'TX' && gameMode !== 'FREE')) return;
    if (txCharTimer) { clearTimeout(txCharTimer); txCharTimer = null; }
    const sym = isDash ? '-' : '.';
    playSidetone(isDash);
    txMorseInput += sym;
    if (gameMode === 'FREE') renderFreeInput(); else renderTxInput();
    txCharTimer = setTimeout(
        gameMode === 'FREE' ? decodeFreeChar : decodeTxChar,
        TX_CHAR_GAP
    );
}

// タッチパドル(長押し対応): touchstart で押下→キーヤーループ開始、touchend/cancel で解放
function paddleDown(isDash) {
    if (!isPlaying || (gameMode !== 'TX' && gameMode !== 'FREE')) return;
    // タッチパドルでも同様に、リロード直後などで音が止まったままになっている場合に回復させる
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    if (isDash) {
        if (!dashHeld) { dashHeld = true; dashLatched = true; startKeyerLoop(); }
    } else {
        if (!dotHeld) { dotHeld = true; dotLatched = true; startKeyerLoop(); }
    }
}
function paddleUp(isDash) {
    if (isDash) dashHeld = false;
    else dotHeld = false;
}

function onTxKeyDown(e) {
    // キー設定モーダル表示中は、キャプチャ用のリスナー(onKeyCapture)に処理を一任する
    if (document.getElementById('key-customize-modal').classList.contains('open')) return;
    if (!isPlaying || (gameMode !== 'TX' && gameMode !== 'FREE')) return;
    // ブラウザの自動再生ポリシーによりAudioContextのresume()が失敗し、無音のまま打鍵だけ
    // 反応してしまうことがある。ここ(実際のキー入力＝本物のユーザー操作)で再度resume()を
    // 試みて、次の打鍵から音が出るように回復させる。
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    if (gameMode === 'TX' && morseBoardMode) {
        handleMorseBoardKey(e);
        return;
    }
    if (e.code === dotKey) {
        e.preventDefault();
        if (!dotHeld) { dotHeld = true; dotLatched = true; startKeyerLoop(); }
    } else if (e.code === dashKey) {
        e.preventDefault();
        if (!dashHeld) { dashHeld = true; dashLatched = true; startKeyerLoop(); }
    }
}

// Morse Boardはデコード済みの文字を通常のキーボード入力として送信する。
// 短点・長点へ変換せず、入力された文字をそのまま現在の出題と照合する。
function handleMorseBoardKey(e) {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!e.key || e.key.length !== 1) return;
    const decoded = e.key.toUpperCase();
    // クエスチョン（・・－－・・）打鍵でプレイ中のロビーへの強制送還コマンドとする
    if (decoded === '?') {
        if (isPlaying) { e.preventDefault(); quitGame(); }
        return;
    }
    if (!MORSE_CODE[decoded]) return;
    e.preventDefault();
    evaluateTxChar(decoded);
}

function onTxKeyUp(e) {
    if (document.getElementById('key-customize-modal').classList.contains('open')) return;
    if (e.code === dotKey) {
        e.preventDefault();
        dotHeld = false;
    } else if (e.code === dashKey) {
        e.preventDefault();
        dashHeld = false;
    }
}

// ── CW音色生成: レイズドコサイン(無線機のキークリック防止回路と同じ原理)で
// 音の立ち上がり・立ち下がりをなめらかにし、デジタル合成特有の硬さを減らして
// 実機の受信音/サイドトーンに近い、丸みのある自然な音色にする。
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

function playSidetone(isDash) {
    if (!audioCtx || !masterGain) return;
    // 音声再生(Web Audio API呼び出し)が何らかの理由で失敗しても、打鍵のデコード自体は
    // 必ず続行できるよう、ここで例外を握りつぶす(呼び出し元でtxMorseInputへの追記が
    // 行われる前に例外で処理が止まり、無音どころか入力自体が反応しなくなるのを防ぐ)。
    try {
        const dur = isDash ? TX_DOT_TIME * 3 : TX_DOT_TIME;
        const t   = audioCtx.currentTime;
        const ms  = Date.now();
        scheduleCwTone(audioCtx, masterGain, t, dur, 0.4, 0.01);
        toneSchedule.push({ onTime: ms, offTime: ms + dur * 1000 });
    } catch (err) {}
}

function decodeTxChar() {
    txCharTimer = null;
    const decoded = MORSE_REVERSE[txMorseInput] || null;
    txMorseInput = '';
    renderTxInput();
    lastSentSym = null;
    evaluateTxChar(decoded);
}

function evaluateTxChar(decoded, comboGroups) {
    comboGroups = comboGroups || 1;
    const expected = txGroups[txGroupIndex];
    // 枠の点滅(.flash-error/.flash-correct)は、実際に境界線が見える#tx-word-display
    // (お題表示の枠)に対して行う。#tx-areaは枠を持たないラッパーdivのため、
    // 従来はここに点滅クラスを付けても見た目上何も起きていなかった。
    const txArea   = document.getElementById('tx-word-display');
    // カットナンバー・RST「NN」の599入力特例は、コールサインカテゴリのRST部分のみに適用する
    // （単語・和文単語カテゴリではtxWordIsCallsignは常にfalseだが、これらの特例は対象外）。
    const isRstContext = ((wordCategory === 'CONTEST' || wordCategory === 'CONTEST_DX') && !txWordIsCallsign);
    // コールサインの1・0は本来の符号のみ正解（カットナンバー不可）。
    // コンテストナンバーの1・0は本来の符号に加え、カットナンバー（1→A、0→O/T）も正解とする。
    const cutAlts = (isRstContext && CUT_NUMBER_ACCEPT[expected]) || [];
    let isCorrect;
    if (isRstContext && expected === 'N') {
        // コンテストナンバー「5NN」の「NN」部分: 599入力(9)も正解にするが、
        // NNの1文字目と2文字目で599/5NN流儀が混在した場合（例: 59N, 5N9）は不正解にする。
        if (rstNineChoice === null) {
            isCorrect = (decoded === 'N') || (decoded === '9');
            if (isCorrect) rstNineChoice = (decoded === '9');
        } else {
            isCorrect = rstNineChoice ? (decoded === '9') : (decoded === 'N');
        }
    } else {
        isCorrect = (decoded === expected) || cutAlts.includes(decoded);
    }
    if (isCorrect) {
        // 和文単語の濁音・半濁音(例: ガ)は[基本カナ, '゛'/'゜']の2群で構成される。
        // 1群目(基本カナ)だけ正解しても、まだ同じ表示文字(txWord[prevOwner])の続きが
        // 残っているため、スコア加算・次の表示文字への進行はせずそのまま待つ。
        const prevOwner = txGroupOwner[txGroupIndex];
        txGroupIndex += comboGroups;
        const reachedEnd = txGroupIndex >= txGroups.length;
        const sameCharContinues = !reachedEnd && (txGroupOwner[txGroupIndex] === prevOwner);
        txArea.classList.remove('flash-error');
        txArea.classList.add('flash-correct');
        setTimeout(() => txArea.classList.remove('flash-correct'), 400);
        document.getElementById('status-msg').innerText = `✓ ${expected}`;
        if (sameCharContinues) {
            // 濁音・半濁音の1群目だけ正解した状態。初心者モードのヒントを、残っている
            // 2群目(濁点/半濁点)の符号に更新する(更新しないと、1群目の符号のまま
            // 表示され続けてしまい、2群目の打鍵が必要なことにユーザーが気づけない)。
            if (beginnerMode) updateTxBeginnerDisplay();
            return;
        }
        txCharIndex = prevOwner + 1;
        score++;
        document.getElementById('score').innerText = score;
        if (reachedEnd) {
            nextTxWord();
        } else {
            updateTxDisplay();
            if (beginnerMode) updateTxBeginnerDisplay();
        }
    } else {
        txMistakeCounts[expected] = (txMistakeCounts[expected] || 0) + 1;
        txArea.classList.remove('flash-correct');
        txArea.classList.add('flash-error');
        setTimeout(() => txArea.classList.remove('flash-error'), 400);
        // 一発勝負モード: ミス1回で即ゲーム終了（全カテゴリ共通）
        if (oneshotMode) {
            document.getElementById('status-msg').innerText = `✗ MISS: ${expected}`;
            setTimeout(() => endGame(), 350);
            return;
        }
        document.getElementById('status-msg').innerText = `✗ RETRY: ${expected}`;
    }
}

function cleanupTx() {
    document.removeEventListener('keydown', onTxKeyDown);
    document.removeEventListener('keyup',   onTxKeyUp);
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; keyerPending = false;
    if (txCharTimer) { clearTimeout(txCharTimer); txCharTimer = null; }
    const pa = document.getElementById('tx-paddle-area');
    if (pa) pa.classList.add('hidden');
    beginnerDisplay.classList.remove('tx-beginner');
}

// ── Free Input Mode ────────────────────────────────────────────────────────────
function startFreeMode() {
    // 音声初期化(AudioContext関連)のどこかで例外が起きても、打鍵・デコード自体は
    // 必ず使えるようにする(音が出ないことはあっても、入力が完全に無反応にはならないようにする)。
    let doResume = Promise.resolve();
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx) {
            audioCtx = new AC();
            masterGain = audioCtx.createGain();
            masterGain.gain.setValueAtTime(1, 0);
            masterGain.connect(audioCtx.destination);
        }
        doResume = (audioCtx.state === 'suspended') ? audioCtx.resume() : Promise.resolve();
        const unlockBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.1, audioCtx.sampleRate);
        const unlockSrc = audioCtx.createBufferSource();
        unlockSrc.buffer = unlockBuf;
        unlockSrc.connect(masterGain);
        unlockSrc.start(0);
        audioCtx.onstatechange = () => { if (audioCtx.state === 'suspended') audioCtx.resume(); };
    } catch (err) {
        doResume = Promise.resolve();
    }
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('free-screen').classList.remove('hidden');
    updateKeyAssignRow('free-key-assign-row');
    setGameplayViewportLock(true);
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouch) document.getElementById('free-paddle-area').classList.add('visible');
    doResume.then(() => { setTimeout(launchFreeMode, 300); })
            .catch(() => { setTimeout(launchFreeMode, 300); });
}

function launchFreeMode() {
    // masterGainが無い(音声初期化に失敗した)場合でも、以降の処理(打鍵の有効化)は必ず行う
    if (masterGain && audioCtx) {
        try { masterGain.gain.setValueAtTime(1, audioCtx.currentTime); } catch (err) {}
    }
    gameMode = 'FREE';
    // 開始画面の速度設定を引き継ぎ、フリー入力画面側のセレクタにも反映
    document.getElementById('free-wpm-select').value = document.getElementById('wpm-select').value;
    updateWpmReadout('free-wpm-select', 'free-wpm-readout-val', 'free-wpm-readout-band');
    const wpmValFree = parseInt(document.getElementById('free-wpm-select').value);
    TX_DOT_TIME = 1.2 / wpmValFree;
    isPlaying = true;
    freeTextBuffer = '';
    txMorseInput = ''; txCharTimer = null;
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; lastSentSym = null; keyerPending = false;
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    TX_CHAR_GAP = computeCharGap(TX_DOT_TIME, isTouch, wpmValFree);  // モバイル: dit×5.0 / デスクトップ: dit×2.0 (どちらもWPM連動、初心者帯はさらに1.3倍)
    renderFreeInput();
    renderFreeText();
    document.addEventListener('keydown', onTxKeyDown);
    document.addEventListener('keyup',   onTxKeyUp);
}

function changeFreeWpm() {
    const wpmVal = parseInt(document.getElementById('free-wpm-select').value);
    TX_DOT_TIME = 1.2 / wpmVal;
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    TX_CHAR_GAP = computeCharGap(TX_DOT_TIME, isTouch, wpmVal);  // モバイル: dit×5.0 / デスクトップ: dit×2.0 (どちらもWPM連動、初心者帯はさらに1.3倍)
    // 開始画面のセレクタとも同期しておく
    const mainSel = document.getElementById('wpm-select');
    if (mainSel) mainSel.value = String(wpmVal);
    updateWpmReadout('free-wpm-select', 'free-wpm-readout-val', 'free-wpm-readout-band');
    updateWpmReadout('wpm-select', 'wpm-readout-val', 'wpm-readout-band');
}

function decodeFreeChar() {
    txCharTimer = null;
    const decoded = MORSE_REVERSE[txMorseInput] || '?';
    txMorseInput = '';
    lastSentSym = null;
    renderFreeInput();
    freeTextBuffer += decoded;
    renderFreeText();
}

function renderFreeInput() {
    // renderTxInput()と同様、総入れ替えによる既存符号のアニメーション再生と、
    // 符号0個時に枠が縮む高さの揺れを避けるため、新しく打った符号だけを追加し、
    // 符号が無いときは高さ確保用の見えないプレースホルダーを1つ置く。
    const render = document.getElementById('free-morse-render');
    const target = txMorseInput.length;
    const hasPlaceholder = render.children.length === 1 && render.children[0].classList.contains('msym-placeholder');
    if (target === 0) {
        if (!hasPlaceholder) {
            render.innerHTML = '';
            const ph = document.createElement('span');
            ph.className = 'msym-dot-lg msym-placeholder';
            render.appendChild(ph);
        }
        return;
    }
    if (hasPlaceholder || target < render.children.length) render.innerHTML = '';
    for (let i = render.children.length; i < target; i++) {
        const span = document.createElement('span');
        span.className = txMorseInput[i] === '.' ? 'msym-dot-lg' : 'msym-dash-lg';
        render.appendChild(span);
    }
}

function renderFreeText() {
    const el = document.getElementById('free-text-display');
    el.textContent = freeTextBuffer;
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    el.appendChild(cursor);
    el.scrollTop = el.scrollHeight;
}

function resetFreeMode() {
    freeTextBuffer = '';
    txMorseInput = '';
    if (txCharTimer) { clearTimeout(txCharTimer); txCharTimer = null; }
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; keyerPending = false; lastSentSym = null;
    renderFreeInput();
    renderFreeText();
}

function quitFreeMode() {
    isPlaying = false;
    setGameplayViewportLock(false);
    gameMode = 'TX';
    document.removeEventListener('keydown', onTxKeyDown);
    document.removeEventListener('keyup',   onTxKeyUp);
    if (txCharTimer) { clearTimeout(txCharTimer); txCharTimer = null; }
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; keyerPending = false;
    document.getElementById('free-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    updateTxModeDesc();
}

// ── IC-7300 Spectrum Scope ─────────────────────────────────────────────────────
function initScope() {
    waterfallRows = [];
    for (let i = 0; i < FALL_H; i++) waterfallRows.push(new Float32Array(SCOPE_W).fill(0));
    smoothSpectrum = new Float32Array(SCOPE_W).fill(0);
    toneStrength = 0;
    scopeRunning = false;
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
    setGameplayViewportLock(false);
    document.getElementById('game-start-overlay').classList.add('hidden');
    if (gameStartTimer) { clearTimeout(gameStartTimer); gameStartTimer = null; }
    clearInterval(timerId); killCurrentAudio();
    cleanupTx();
    score = 0;
    gameMode = 'TX';
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    updateTxModeDesc();
}

function retryGame() {
    gameMode = 'TX';
    document.getElementById('result-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    updateTxModeDesc();
}

// ミスが多かった文字を多い順に並べてリザルト画面に表示する
function renderMistakeBreakdown() {
    const area = document.getElementById('tx-mistake-area');
    const list = document.getElementById('tx-mistake-list');
    if (!area || !list) return;
    const entries = Object.entries(txMistakeCounts).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) {
        area.classList.add('hidden');
        list.innerHTML = '';
        return;
    }
    const top = entries.slice(0, 8); // 表示件数は上位8件まで
    list.innerHTML = top.map(([ch, count]) =>
        `<span style="display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border:1px solid var(--border); border-radius:3px; background:rgba(231,76,60,0.12); font-size:0.85rem;">` +
        `<b style="color:var(--error);">${ch}</b><span style="color:var(--text-secondary); font-size:0.7rem;">×${count}</span></span>`
    ).join('');
    area.classList.remove('hidden');
}

function endGame() {
    isPlaying = false; scopeRunning = false;
    setGameplayViewportLock(false);
    clearInterval(timerId); killCurrentAudio();
    cleanupTx();
    const minutes = Math.round(initialSeconds / 60);
    document.getElementById('final-result-text').innerText =
        `${score} ${score === 1 ? 'character' : 'characters'} / ${minutes} min`;
    const accuracyEl = document.getElementById('accuracy-result-text');
    if (accuracyEl) {
        const totalMistakes = Object.values(txMistakeCounts).reduce((a, b) => a + b, 0);
        const totalAttempts = score + totalMistakes;
        if (totalAttempts > 0) {
            const pct = Math.round((score / totalAttempts) * 1000) / 10;
            accuracyEl.textContent = t('accuracyRate', pct, score, totalAttempts);
            accuracyEl.style.display = '';
        } else {
            accuracyEl.style.display = 'none';
        }
    }
    renderMistakeBreakdown();
    const resultKeyHint = document.getElementById('result-key-hint');
    if (resultKeyHint) resultKeyHint.textContent = morseBoardMode ? t('resultHintMorseBoard') : t('resultHintEsc');
    const nicknameInputEl = document.getElementById('nickname-input');
    nicknameInputEl.value = '';
    nicknameInputEl.disabled = false; // 前回のプレイで設定済みになっていても、次のプレイでは再入力できるようにする
    const btn = document.getElementById('submit-score-btn');
    btn.disabled = false;
    btn.textContent = t('setNameBtn');
    document.getElementById('score-reg-area').style.display = score > 0 ? '' : 'none';
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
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
    const wordSuffix = '';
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
    const rankHref = (LANG === 'en' ? '/ranking-en.html' : '/ranking.html') + `?mode=TX&wordcat=${wordCategory}&time=${minutes}&hl=${encodeURIComponent(_registeredId)}`;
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

// Initial load — URLパラメータがあればチェックボックス(初心者モード/Morse Board)の設定を復元
(function() {
    const params = new URLSearchParams(window.location.search);
    const returningVisit = isReturningVisit();
    let savedWordCat = null, savedTime = null;
    try {
        savedWordCat = localStorage.getItem(TX_STORAGE_WORDCAT);
        savedTime = localStorage.getItem(TX_STORAGE_TIME);
    } catch (e) {}
    const beginnerCheck = document.getElementById('beginner-mode-check');
    if (beginnerCheck && params.get('beginner') === '1') beginnerCheck.checked = true;
    const morseBoardCheck = document.getElementById('morse-board-mode-check');
    if (morseBoardCheck) {
        const morseboardParam = params.get('morseboard');
        const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        if (morseboardParam === '1') {
            morseBoardCheck.checked = true;
        } else if (morseboardParam === '0') {
            morseBoardCheck.checked = false;
        } else if (isTouchDevice) {
            // モバイル(タッチ)端末では誤操作しやすいため、Morse Boardモードはデフォルトで有効にしない
            morseBoardCheck.checked = false;
        }
    }
    const timeSelect = document.getElementById('time-select');
    const timeParam = params.get('time');
    // 制限時間タブの復元: URLに明示指定があればそれを優先し、無ければリロード・戻るでの
    // 再訪問時に限りlocalStorageの前回値を復元する(新規リンクからのアクセスはデフォルトのまま)。
    if (timeSelect && ['60', '180', '300'].includes(timeParam)) {
        timeSelect.value = timeParam;
    } else if (timeSelect && returningVisit && ['60', '180', '300'].includes(savedTime)) {
        timeSelect.value = savedTime;
    }
    syncTimeTabs();
    // 単語種別タブ（コールサイン/単語）の復元。
    // selectWordCategory()を呼ばず直接state+表示を同期するのは、他のチェックボックス
    // (beginner/morseboard)と同じく、この時点ではまだ呼び出す必要の無い副作用
    // (updateTxModeDesc/updateTxUrlState)を避けるため（updateTxModeDesc()はこの
    // IIFEの後で改めて1回だけ呼ばれる）。
    // URLに明示指定があればそれを優先し、無ければリロード・戻るでの再訪問時に限り
    // localStorageの前回値を復元する(新規リンクからのアクセスはデフォルトのまま)。
    const wordcatParam = params.get('wordcat');
    const VALID_WORDCATS = ['CONTEST', 'CONTEST_DX', 'VOCABULARY'];
    if (VALID_WORDCATS.includes(wordcatParam)) {
        wordCategory = wordcatParam;
    } else if (returningVisit && VALID_WORDCATS.includes(savedWordCat)) {
        wordCategory = savedWordCat;
    }
    const wcCallsignBtn = document.getElementById('wc-callsign');
    const wcDxBtn       = document.getElementById('wc-dx');
    const wcGeneralBtn  = document.getElementById('wc-general');
    if (wcCallsignBtn) wcCallsignBtn.classList.toggle('active', wordCategory === 'CONTEST');
    if (wcDxBtn)        wcDxBtn.classList.toggle('active',       wordCategory === 'CONTEST_DX');
    if (wcGeneralBtn)  wcGeneralBtn.classList.toggle('active',  wordCategory === 'VOCABULARY');
    // 一発勝負(ミスで即終了)トグルの復元
    const oneshotCheck = document.getElementById('oneshot-mode-check');
    if (oneshotCheck && params.get('oneshot') === '1') { oneshotCheck.checked = true; oneshotMode = true; }
    // ナビゲーションの「フリー入力モード」リンク（tx.html?free=1）から直接入れるようにする
    if (params.get('free') === '1') startFreeMode();
    // #lang-switch-btn はこのスクリプトタグより後（HTML末尾付近）に書かれているため、
    // このIIFE実行時点ではまだDOMに存在しない。DOMContentLoadedまで遅延させる。
    document.addEventListener('DOMContentLoaded', function() {
        updateLangSwitchHref(window.location.search);
    });
})();

// ── Initialize mode description on page load ───────────────────────────────────
updateTxModeDesc();
updateWpmReadout('wpm-select', 'wpm-readout-val', 'wpm-readout-band');
updateWpmReadout('free-wpm-select', 'free-wpm-readout-val', 'free-wpm-readout-band');
syncTimeTabs();
