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

// ── i18n (ja/en shared UI strings for dynamically-generated text) ──────────────
const LANG = (document.documentElement.lang === 'en') ? 'en' : 'ja';
const I18N = {
    keyWaiting:          { ja: '… キー入力待ち …', en: '… press a key …' },
    errDashConflict:     { ja: '長点と同じキーは設定できません', en: 'Cannot use the same key as Dash' },
    errDotConflict:      { ja: '短点と同じキーは設定できません', en: 'Cannot use the same key as Dot' },
    startHintMorseBoard: { ja: '（・　ー）打鍵でスタート', en: 'Key (・ ー) to start' },
    startHintKey:        { ja: 'キーでスタート', en: 'Press a key to start' },
    // 単語種別(wordCategory)に応じて切り替わる、ロビーの説明文の冒頭部分
    modeDescWordPart_GENERAL: {
        ja: `身近な英単語が表示される。`,
        en: `A familiar English word is shown. `
    },
    modeDescWordPart_CALLSIGN: {
        ja: `コールサインとコンテストナンバーが交互に表示される。`,
        en: `A callsign and contest number are shown in turn. `
    },
    // 単語ごとの制限時間切れ(QSB)の警告文。普通/一発勝負のいずれも、QSBで
    // その場でゲーム全体が終了する（初心者モードのみ、この制限時間の仕組み自体が無い）ため、
    // 初心者モードがONの間はこの文を表示しない（updateTxModeDesc()側で分岐）。
    modeDescQsbWarning: {
        ja: `制限時間内にキーイングしないとシグナルが途切れ(QSB)、その場でゲーム終了！`,
        en: `Key it before the signal fades (QSB), or the game ends right there!`
    },
    modeDescMorseBoardRest: {
        ja: `Morse BoardをPCに接続し、表示された文字をパドルで入力。<br>キーボードとして入力された英数字を、そのまま解答として判定します。`,
        en: `Connect a Morse Board to your PC and key the displayed characters on the paddle.<br>Alphanumeric characters received as keyboard input are judged directly as your answer.`
    },
    modeDescTouchRest: {
        ja: `スマホ・タブレットは画面の「トン/ツー」をタップして送信。<br>キーボードでも操作可（右記参照）。<br>長押しで連続、両方同時押しで交互（アイアンビック）。離すと自動判定。`,
        en: `On phone/tablet, tap the on-screen "DIT/DAH" buttons to send.<br>Keyboard input also works (see right).<br>Hold for repeats, hold both together to alternate (Iambic). Release to auto-judge.`
    },
    modeDescDesktopRest: (dotLabel, dashLabel) => ({
        ja: `${dotLabel}キー長押し＝連続短点（・・・）、${dashLabel}キー長押し＝連続長点（－－－）<br>両方同時押しで交互（アイアンビック）。離すと自動判定。`,
        en: `Hold ${dotLabel} = repeated dits (・・・), hold ${dashLabel} = repeated dahs (－－－)<br>Hold both together to alternate (Iambic). Release to auto-judge.`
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
    qsbLost: (word) => ({ ja: `📉 QSB (ロストシグナル): ${word}`, en: `📉 QSB (signal lost): ${word}` }),
    resultSuffix: (n) => ({ ja: `（${n}単語クリア）`, en: ` (${n} word${n === 1 ? '' : 's'} cleared)` }),
    setNameBtn:    { ja: '✏️ 名前を設定', en: '✏️ Set Name' },
    settingBtn:    { ja: '設定中...', en: 'Setting...' },
    setDoneBtn:    { ja: '✓ 設定済み', en: '✓ Done' },
    setFailAlert:  { ja: '設定に失敗しました。もう一度お試しください。', en: 'Failed to set name. Please try again.' },
    shareText: (minutes, score, words) => ({
        ja: `【モールス打】\nお遊びモード\n${minutes}分間で${score}文字\n#モールス打 #アマチュア無線 #CW #モールス信号\nhttps://jl1gix.com`,
        en: `[Morseda]\nFun Mode\n${score} characters in ${minutes} min\n#Morseda #AmateurRadio #CW #MorseCode\nhttps://jl1gix.com/en/`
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
    // ── 単語種別・プレイスタイル選択 (2026-10 第2弾) ──────────────────────────────
    variantPrefix_ONESHOT: {
        ja: '⚠ 一発勝負: 一度でもミスした時点でゲーム終了。手加減なし。<br>',
        en: '⚠ One Shot: A single mistake ends the game immediately. No mercy.<br>'
    },
    oneShotEliminatedHeadline: { ja: '🔥 ELIMINATED（ミス/QSBで即終了）', en: '🔥 ELIMINATED (mistake or QSB)' },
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
let txCharTimer = null;
let wordTimeoutTimer = null; // お題単語ごとの制限時間タイマー
let txWordHasMistake = false; // 現在の単語で誤入力(ミス)が一度でもあったか（時間延長ボーナス判定用）
let asobiMistakeCounts = {}; // 文字ごとの打ち間違え回数（リザルト画面の「ミスが多かった文字」表示用）
let wordsCompleted = 0, wordsMissed = 0;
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
                selectTimeTab(timeBtn, 'updateAsobiUrlState');
            }
            return;
        }
        // ロビー画面: N/Oキー（Morse Boardで対応する符号を打鍵した場合も同じキー入力として届く）で
        // プレイスタイルタブ（普通/一発勝負）を切り替える（ランキング画面の同種のショートカットと同じ仕組み）
        if (!typing && !_capturingFor && (e.key.toUpperCase() === 'N' || e.key.toUpperCase() === 'O')) {
            e.preventDefault();
            selectGameVariant(e.key.toUpperCase() === 'N' ? 'NORMAL' : 'ONESHOT');
            return;
        }
        // ロビー画面: G/Cキー（Morse Boardで対応する符号を打鍵した場合も同じキー入力として届く）で
        // 単語種別タブ（身近な単語/コールサイン+コンテストナンバー）を切り替える
        // （ランキング画面の同種のショートカットと同じ仕組み）
        if (!typing && !_capturingFor && (e.key.toUpperCase() === 'G' || e.key.toUpperCase() === 'C')) {
            e.preventDefault();
            selectWordCategory(e.key.toUpperCase() === 'G' ? 'GENERAL' : 'CALLSIGN');
            return;
        }
        // ロビー画面: Fキー（Morse BoardでFを打鍵した場合も同じキー入力として届く）でフリー入力モードへ
        if (!typing && !_capturingFor && e.key.toUpperCase() === 'F') {
            e.preventDefault();
            startFreeMode();
            return;
        }
        // シークレットショートカット: Sキー（Morse Boardでsを打鍵した場合も同じキー入力として届く）
        // で、現在選択中の単語種別・プレイスタイル・制限時間タブの状態を保ったまま
        // お遊びモードのランキング画面へ。使い方ページのショートカット一覧にのみ記載し、UI上には明示しない。
        if (!typing && !_capturingFor && e.key.toUpperCase() === 'S') {
            e.preventDefault();
            const minutes = Math.round(parseInt(document.getElementById('time-select').value) / 60);
            location.href = `${asobiRankingBase()}&time=${minutes}`;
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
        // 今プレイした単語種別・プレイスタイル・制限時間（スコア登録済みならhlパラメータも含めて）
        // のお遊びモードランキング画面へ。
        if (!typing && e.key.toUpperCase() === 'S') {
            e.preventDefault();
            const minutes = Math.round(initialSeconds / 60);
            const hl = _registeredId ? `&hl=${encodeURIComponent(_registeredId)}` : '';
            location.href = `${asobiRankingBase()}&time=${minutes}${hl}`;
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
function updateTxModeDesc() {
    const morseBoardModeCheck = document.getElementById('morse-board-mode-check');
    const isMorseBoard = Boolean(morseBoardModeCheck && morseBoardModeCheck.checked);
    const wpmSettingItem = document.getElementById('wpm-setting-item');
    if (wpmSettingItem) wpmSettingItem.classList.toggle('hidden', isMorseBoard);
    const settingsGrid = wpmSettingItem && wpmSettingItem.parentElement;
    if (settingsGrid) settingsGrid.classList.toggle('morse-board-settings', isMorseBoard);
    const startHintLabel = document.getElementById('start-hint-label');
    if (startHintLabel) startHintLabel.textContent = isMorseBoard ? t('startHintMorseBoard') : t('startHintKey');

    let desc;
    const wordPart = (wordCategory === 'CALLSIGN') ? t('modeDescWordPart_CALLSIGN') : t('modeDescWordPart_GENERAL');
    const beginnerModeOn = Boolean(document.getElementById('beginner-mode-check')?.checked);
    const qsbPart = beginnerModeOn ? '' : (t('modeDescQsbWarning') + '<br>');
    let deviceRest;
    if (isMorseBoard) {
        deviceRest = t('modeDescMorseBoardRest');
    } else {
        const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        deviceRest = isTouchDevice ? t('modeDescTouchRest') : t('modeDescDesktopRest', getKeyLabel(dotKey), getKeyLabel(dashKey));
    }
    desc = wordPart + qsbPart + deviceRest;
    if (gameVariant === 'ONESHOT') desc = t('variantPrefix_ONESHOT') + desc;
    document.getElementById('mode-description').innerHTML = desc;
    updateKeyAssignDisplay();
}

// ── 単語種別・プレイスタイル選択（ロビー画面） ───────────────────────────────────
function applySelectorVisibility() {
    const isOneShot = (gameVariant === 'ONESHOT');
    const beginnerCheck = document.getElementById('beginner-mode-check');
    const beginnerItem = beginnerCheck ? beginnerCheck.closest('.setting-item') : null;
    if (beginnerItem) beginnerItem.classList.toggle('hidden', isOneShot);
    if (isOneShot && beginnerCheck) beginnerCheck.checked = false;
}
// 新規訪問(リンクを踏んだ/URLを直接入力した)か、再訪問(リロード/戻る・進むボタン)かを判定する。
// タブ保存されたローカル設定は再訪問時のみ復元し、新規訪問時は常にデフォルト設定から始める。
function isReturningVisit() {
    try {
        const nav = performance.getEntriesByType('navigation')[0];
        if (!nav) return false; // Navigation Timing API未対応時は安全側(新規扱い)に倒す
        return nav.type === 'reload' || nav.type === 'back_forward';
    } catch (e) {
        return false;
    }
}

// ロビー画面のタブ選択(単語種別/プレイスタイル)をlocalStorageにも保存する。
// クエリ文字列なしで(他ページからのリンクやブックマーク経由で)アクセスした場合でも、
// 前回選択していたタブを復元できるようにするため。
const ASOBI_LOBBY_STORAGE_WC = 'morseda_asobi_lobby_wc';
const ASOBI_LOBBY_STORAGE_VARIANT = 'morseda_asobi_lobby_variant';

function saveAsobiLobbyTabState() {
    try {
        localStorage.setItem(ASOBI_LOBBY_STORAGE_WC, wordCategory);
        localStorage.setItem(ASOBI_LOBBY_STORAGE_VARIANT, gameVariant);
    } catch (e) {}
}

// 現在選択中のタブ(単語種別/プレイスタイル)とチェックボックス(初心者モード/Morse Board)を
// URLのクエリ文字列に反映する。リロード時に下の初期化処理がこのURLを読み直すため、設定を保ったままリロードできる。
function updateAsobiUrlState() {
    const params = new URLSearchParams(window.location.search);
    params.set('wc', wordCategory);
    params.set('variant', gameVariant);
    const beginnerCheck = document.getElementById('beginner-mode-check');
    const morseBoardCheck = document.getElementById('morse-board-mode-check');
    const timeSelect = document.getElementById('time-select');
    params.set('beginner', (beginnerCheck && beginnerCheck.checked) ? '1' : '0');
    params.set('morseboard', (morseBoardCheck && morseBoardCheck.checked) ? '1' : '0');
    if (timeSelect) params.set('time', timeSelect.value);
    history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    saveAsobiLobbyTabState();
}
function selectWordCategory(cat) {
    wordCategory = cat;
    document.getElementById('wc-general').classList.toggle('active', cat === 'GENERAL');
    document.getElementById('wc-callsign').classList.toggle('active', cat === 'CALLSIGN');
    applySelectorVisibility();
    updateTxModeDesc();
    updateAsobiUrlState();
}
function selectGameVariant(variant) {
    gameVariant = variant;
    document.getElementById('var-normal').classList.toggle('active', variant === 'NORMAL');
    document.getElementById('var-oneshot').classList.toggle('active', variant === 'ONESHOT');
    applySelectorVisibility();
    updateTxModeDesc();
    updateAsobiUrlState();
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

// ── お題単語（身近な英単語） ─────────────────────────────────────────────────────
const WORD_LIST = [
    'CAT','DOG','SUN','RUN','PEN','CAR','BUS','MAP','BOX','KEY','TEA','CUP','BAG','HAT','EGG',
    'RAIN','BIRD','FISH','MOON','STAR','TREE','BOOK','DESK','LAMP','DOOR','WALL','ROOM','GAME',
    'PLAY','WORK','TIME','YEAR','HAND','FOOT','HEAD','EYES','HAIR','FACE','SHOE','WIND','SNOW',
    'CLOUD','LIGHT','SMILE','HEART','MUSIC','DANCE','HOUSE','TABLE','CHAIR','PHONE','WATCH','CLOCK',
    'APPLE','BREAD','MILK','RICE','MEAT','FRUIT','WATER','EARTH','FIRE','HAPPY','SLEEP','SMALL',
    'GREEN','BLACK','WHITE','WHEEL','TRAIN','PLANE','SHIP','ROAD','PARK','SCHOOL','FRIEND','FAMILY',
    'MORSE','RADIO','PADDLE','SIGNAL','ANTENNA','CONTEST','SOS',
    // 2026-09 追加分（お遊びモードの単語バリエーション増加）
    'SKY','ICE','TOY','JAM','OWL','BEE','ANT','COW','PIG','FOX','BAT','ARM','LEG',
    'EAR','LIP','JOB','ZOO','BOY','WEB','SEA','TOP','BED','CAP','JAR','VAN','WOLF',
    'DEER','DUCK','GOAT','LION','BEAR','FROG','CRAB','CAKE','SOUP','CORN','MEAL','SALT','SOAP',
    'WOOD','ROCK','LAKE','HILL','LEAF','GOLD','GATE','GIFT','COIN','FLAG','RING','BELL','DRUM',
    'HORN','WIRE','CODE','BAND','DIAL','TUNE','BEAM','WAVE','VOLT','UNIT','TEST','TEAM','GOAL',
    'RACE','OCEAN','RIVER','STORM','BEACH','FIELD','GRASS','STONE','GLASS','PAPER','PLANT','POWER','SOUND',
    'VOICE','SPACE','BRAVE','QUIET','SHARP','QUICK','FRESH','SWEET','YOUNG','THANK','SORRY','TODAY','NIGHT',
    'CANDY','JUICE','MONEY','PARTY','PIZZA','PLATE','SPOON','KNIFE','TOWEL',
    // 2026-10 追加分
    'HANA','BORN','BLOOM',
    // 2026-11 追加分
    'DROP','ROSE','FLOWER','BURN','BLUE','JEANS','BAD','LOVE','BODY','STOP','COLD','ALL','GIRL','ARREST',
    // 2026-12 追加分
    'CITY','404','AMATEUR','HAM','PINK','MAGIC','HOLE','FLIP'
];
let lastAsobiWord = '';
// 「身近な単語」の出題を完全ランダムではなく、袋(bag)から1つずつ引く方式にする。
// WORD_LISTをシャッフルして袋に入れ、引ききる(1周)までは同じ単語が再び出ないようにし、
// 1周使い切ったら次の周として改めてシャッフルし直す(周ごとの並びはランダム)。
let asobiWordBag = [];
function shuffleWordList(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function refillAsobiWordBag() {
    asobiWordBag = shuffleWordList(WORD_LIST);
    // 周の継ぎ目(前の周の最後の単語と新しい周の最初の単語)で連続しないよう調整
    if (asobiWordBag.length > 1 && asobiWordBag[asobiWordBag.length - 1] === lastAsobiWord) {
        const swapIdx = Math.floor(Math.random() * (asobiWordBag.length - 1));
        const lastIdx = asobiWordBag.length - 1;
        [asobiWordBag[lastIdx], asobiWordBag[swapIdx]] = [asobiWordBag[swapIdx], asobiWordBag[lastIdx]];
    }
}
// 新しいゲーム開始時に呼び、袋を空にして次のpickWord()で新しい1周目から始まるようにする
function resetAsobiWordBag() {
    asobiWordBag = [];
    lastAsobiWord = '';
}
function pickWord() {
    if (WORD_LIST.length <= 1) return WORD_LIST[0];
    if (asobiWordBag.length === 0) refillAsobiWordBag();
    const w = asobiWordBag.pop();
    lastAsobiWord = w;
    return w;
}

// コンテストナンバーの「カットナンバー」表記: 1→A(・－)、0→O(－－－)/T(－)。
// 送信モードと同様、コンテストナンバー部分では本来の数字の符号に加えて、
// これらのカットナンバーでも正解とする（コールサイン部分は対象外）。表示は常に本来の符号。
const CUT_NUMBER_ACCEPT = { '1': ['A'], '0': ['O', 'T'], '9': ['N'] };
// ── コールサイン+コンテストナンバー（送信モードの生成ロジックを移植）────────────────
// tx.js の generateCallsign()/generateRST() と同一ロジック。コールサイン→ナンバー→コールサイン…と交互に出題する。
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
    return '5NN' + areas[Math.floor(Math.random() * areas.length)] + ['H','M','L','P'][Math.floor(Math.random()*4)];
}
let nextAsobiCallType = 'CALLSIGN';
// 現在出題中の単語がコールサインかどうか(falseならコンテストナンバー＝カットナンバー許容対象)
let asobiCurrentIsCallsign = true;
// コンテストナンバー「5NN」の「NN」部分の599入力対応: 1文字目でN/9どちらを打ったか記録し、
// 2文字目はそれと同じ流儀(N→N、9→9)の場合のみ正解とする（59Nや5N9のような混在は不正解）。
// 新しい単語に進むたび(nextTxWord())にnullへ戻す。
let rstNineChoice = null;
function pickCallsignWord() {
    const isCallsign = (nextAsobiCallType === 'CALLSIGN');
    asobiCurrentIsCallsign = isCallsign;
    nextAsobiCallType = isCallsign ? 'RST' : 'CALLSIGN';
    return isCallsign ? generateCallsign() : generateRST();
}
// 現在選択中の単語種別に応じて出題を切り替えるディスパッチャ
function pickCurrentWord() {
    return (wordCategory === 'CALLSIGN') ? pickCallsignWord() : pickWord();
}

// ── お遊びモード: 単語種別 × プレイスタイル (2026-10 第2弾) ─────────────────────
// wordCategory: 'GENERAL'(身近な単語) | 'CALLSIGN'(コールサイン+コンテストナンバー)
// gameVariant : 'NORMAL'(普通) | 'ONESHOT'(一発勝負・ミスで即終了)
let wordCategory = 'GENERAL';
let gameVariant = 'NORMAL';
let totalCorrectKeys = 0; // 正確率計算用：ノーミス入力の総数
let oneShotEliminated = false; // 一発勝負モードで脱落したか

// ── 単語ごとの制限時間（Sメーター風シグナルバーが尽きるとアウト） ──────────────────────
// 現在のWPMで単語を打つのに理想的にかかる時間(秒)を見積もる
function estimateWordMorseSeconds(word) {
    let units = 0;
    for (let i = 0; i < word.length; i++) {
        const code = MORSE_CODE[word[i]];
        if (!code) continue;
        for (let j = 0; j < code.length; j++) {
            units += (code[j] === '.') ? 1 : 3;
            if (j < code.length - 1) units += 1; // 同一文字内の要素間ギャップ
        }
        if (i < word.length - 1) units += 3; // 文字間ギャップ
    }
    return units * TX_DOT_TIME;
}
// 単語の制限時間(ミリ秒)。理想時間の3.5倍(初心者は4.5倍)＋余裕を持たせる
function getWordTimeLimitMs(word) {
    const idealSec = estimateWordMorseSeconds(word);
    // 一発勝負モードは通常より切り詰めた猶予にして「QSBで落ちる」緊張感を出す
    const multiplier = (gameVariant === 'ONESHOT') ? 2.4 : (beginnerMode ? 4.5 : 3.5);
    return Math.max(3500, idealSec * 1000 * multiplier + 800);
}
function clearWordTimer() {
    if (wordTimeoutTimer) { clearTimeout(wordTimeoutTimer); wordTimeoutTimer = null; }
}
function startWordTimer(word) {
    clearWordTimer();
    const track = document.getElementById('word-timer-track');
    const fill  = document.getElementById('word-timer-fill');
    if (!track || !fill) return;
    // 初心者モードでは単語ごとの制限時間(QSBで落ちる仕組み)を撤廃する
    if (beginnerMode) {
        track.classList.add('hidden');
        fill.style.transition = 'none';
        fill.style.transform = 'scaleX(1)';
        return;
    }
    track.classList.remove('hidden');
    const limitMs = getWordTimeLimitMs(word);
    fill.style.transition = 'none';
    fill.style.transform = 'scaleX(1)';
    void track.offsetWidth; // reflow
    fill.style.transition = `transform ${limitMs}ms linear`;
    requestAnimationFrame(() => {
        fill.style.transform = 'scaleX(0)';
    });
    wordTimeoutTimer = setTimeout(handleWordTimeout, limitMs);
}
function handleWordTimeout() {
    wordTimeoutTimer = null;
    wordsMissed++;
    // 枠の点滅(.flash-error)は、実際に境界線が見える#tx-word-display(お題表示の枠)に対して行う。
    // #tx-areaは枠を持たないラッパーdivのため、従来はここに点滅クラスを付けても見た目上何も起きていなかった。
    const txArea = document.getElementById('tx-word-display');
    if (txArea) {
        txArea.classList.remove('flash-correct');
        txArea.classList.add('flash-error');
        setTimeout(() => txArea.classList.remove('flash-error'), 400);
    }
    document.getElementById('status-msg').innerText = t('qsbLost', txWord.join(''));
    // 非初心者モードでは、普通/一発勝負のいずれも、単語の制限時間切れ(QSB)で即ゲーム終了する
    // （以前はONESHOTのみ即終了し、普通は次の単語に進んでいたが、1単語の制限時間内に
    //   打ち終えられなかった時点でその場で終了する仕様に変更）
    if (gameVariant === 'ONESHOT') {
        oneShotEliminated = true;
    }
    setTimeout(() => endGame(), 350);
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
    totalCorrectKeys = 0;
    wordsCompleted = 0; wordsMissed = 0;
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
    txCharIndex = 0; txMorseInput = ''; txCharTimer = null;
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; lastSentSym = null; keyerPending = false;
    asobiMistakeCounts = {};
    oneShotEliminated = false;
    nextAsobiCallType = 'CALLSIGN';
    resetAsobiWordBag();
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

    const gameContainer = document.getElementById('game-container');
    if (gameContainer) gameContainer.classList.toggle('oneshot-active', gameVariant === 'ONESHOT');

    nextTxWord();
}

function nextTxWord() {
    const raw = pickCurrentWord();
    txWord = raw.split('');
    txCharIndex = 0; txMorseInput = ''; rstNineChoice = null;
    txWordHasMistake = false;
    renderTxInput();
    updateTxDisplay();
    if (beginnerMode) updateTxBeginnerDisplay();
    document.getElementById('status-msg').innerText = morseBoardMode ? 'MORSE BOARD READY...' : 'TRANSMIT...';
    startWordTimer(raw);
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
    const ch = txWord[txCharIndex];
    if (!ch) { beginnerDisplay.innerHTML = ''; beginnerDisplay.classList.remove('tx-beginner'); return; }
    const code = MORSE_CODE[ch];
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
    const decoded  = MORSE_REVERSE[txMorseInput] || null;
    txMorseInput = '';
    renderTxInput();
    lastSentSym = null;
    evaluateTxChar(decoded);
}

function evaluateTxChar(decoded) {
    const expected = txWord[txCharIndex];
    // 枠の点滅(.flash-error/.flash-correct)は、実際に境界線が見える#tx-word-display
    // (お題表示の枠)に対して行う。#tx-areaは枠を持たないラッパーdivのため、
    // 従来はここに点滅クラスを付けても見た目上何も起きていなかった。
    const txArea   = document.getElementById('tx-word-display');
    // コールサイン+ナンバーのコンテストナンバー部分のみ、カットナンバーも正解として許容する
    // (送信モードと同じ挙動。コールサイン部分や「身近な単語」カテゴリでは対象外)
    const cutAlts = (wordCategory === 'CALLSIGN' && !asobiCurrentIsCallsign && CUT_NUMBER_ACCEPT[expected]) || [];
    const isRstNN = (wordCategory === 'CALLSIGN' && !asobiCurrentIsCallsign && expected === 'N');
    let isCorrect;
    if (isRstNN) {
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
        txCharIndex++;
        score++;
        totalCorrectKeys++;
        document.getElementById('score').innerText = score;
        txArea.classList.remove('flash-error');
        txArea.classList.add('flash-correct');
        setTimeout(() => txArea.classList.remove('flash-correct'), 400);
        document.getElementById('status-msg').innerText = `✓ ${expected}`;
        if (txCharIndex >= txWord.length) {
            wordsCompleted++;
            // その単語をノーミス（誤入力ゼロ）で打ち切れた場合、全体の制限時間を1秒延長する
            if (!txWordHasMistake) {
                timeLeft++;
                const m = Math.floor(timeLeft / 60), s = timeLeft % 60;
                document.getElementById('timer').innerText = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
                showTimeBonusEffect();
            }
            nextTxWord();
        } else {
            updateTxDisplay();
            if (beginnerMode) updateTxBeginnerDisplay();
        }
    } else {
        txWordHasMistake = true;
        asobiMistakeCounts[expected] = (asobiMistakeCounts[expected] || 0) + 1;
        txArea.classList.remove('flash-correct');
        txArea.classList.add('flash-error');
        setTimeout(() => txArea.classList.remove('flash-error'), 400);
        if (gameVariant === 'ONESHOT') {
            document.getElementById('status-msg').innerText = `✗ MISS: ${expected}`;
            oneShotEliminated = true;
            setTimeout(() => endGame(), 350);
            return;
        }
        document.getElementById('status-msg').innerText = `✗ RETRY: ${expected}`;
    }
}

// 時間延長ボーナスの視覚エフェクト（TIME表示のそばに「+1s」がふわっと浮かび、TIME自体もグロー点滅する）
function showTimeBonusEffect() {
    const timerEl = document.getElementById('timer');
    if (!timerEl) return;
    const timerStat = timerEl.closest('.stat-item');
    if (timerStat) {
        const pop = document.createElement('span');
        pop.className = 'time-bonus-pop';
        pop.textContent = '+1s';
        timerStat.appendChild(pop);
        pop.addEventListener('animationend', () => pop.remove());
    }
    timerEl.classList.remove('time-bonus-flash');
    void timerEl.offsetWidth; // reflow（連続ボーナス時にアニメーションを再始動させる）
    timerEl.classList.add('time-bonus-flash');
    setTimeout(() => timerEl.classList.remove('time-bonus-flash'), 500);
}

function cleanupTx() {
    document.removeEventListener('keydown', onTxKeyDown);
    document.removeEventListener('keyup',   onTxKeyUp);
    dotHeld = false; dashHeld = false; dotLatched = false; dashLatched = false; keyerPending = false;
    if (txCharTimer) { clearTimeout(txCharTimer); txCharTimer = null; }
    clearWordTimer();
    const pa = document.getElementById('tx-paddle-area');
    if (pa) pa.classList.add('hidden');
    beginnerDisplay.classList.remove('tx-beginner');
    const txArea = document.getElementById('tx-area');
    if (txArea) txArea.classList.remove('hidden');
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) gameContainer.classList.remove('oneshot-active');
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
    document.getElementById('free-morse-render').innerHTML = txMorseInput.split('').map(sym =>
        `<span class="${sym === '.' ? 'msym-dot-lg' : 'msym-dash-lg'}"></span>`
    ).join('');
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

// ミスが多かった文字を多い順に並べてリザルト画面に表示する
function renderMistakeBreakdown() {
    const area = document.getElementById('asobi-mistake-area');
    const list = document.getElementById('asobi-mistake-list');
    if (!area || !list) return;
    const entries = Object.entries(asobiMistakeCounts).sort((a, b) => b[1] - a[1]);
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

function endGame() {
    isPlaying = false; scopeRunning = false;
    setGameplayViewportLock(false);
    clearInterval(timerId); killCurrentAudio();
    cleanupTx();
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');

    const headlineEl = document.getElementById('result-headline');
    if (headlineEl) headlineEl.textContent = (gameVariant === 'ONESHOT' && oneShotEliminated) ? t('oneShotEliminatedHeadline') : 'MISSION END';
    const minutes = Math.round(initialSeconds / 60);
    document.getElementById('final-result-text').innerText =
        `${score} ${score === 1 ? 'character' : 'characters'} / ${minutes} min` + t('resultSuffix', wordsCompleted);
    const accuracyEl = document.getElementById('accuracy-result-text');
    if (accuracyEl) {
        const totalMistakes = Object.values(asobiMistakeCounts).reduce((a, b) => a + b, 0);
        const totalAttempts = totalCorrectKeys + totalMistakes;
        if (totalAttempts > 0) {
            const pct = Math.round((totalCorrectKeys / totalAttempts) * 1000) / 10;
            accuracyEl.textContent = t('accuracyRate', pct, totalCorrectKeys, totalAttempts);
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
    return t('shareText', minutes, score, wordsCompleted);
}
function shareX() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

// ── Score registration ─────────────────────────────────────────────────────────
// 単語種別(wordCategory) × プレイスタイル(gameVariant) の組み合わせ(計4通り)ごとに、
// 得点を登録するバックエンドの mode 値を切り替える。身近な単語+普通モードは従来からの
// 'ASOBI' をそのまま使い(過去スコアとの継続性を維持)、他の3通りは新設の mode 値を使う。
// (正確重視モードは撤廃済み。ASOBI_GEN_ACC/ASOBI_CALL_ACCは過去の記録用の値として
//  バックエンド側にのみ残っており、新規登録では使用しない)
const ASOBI_MODE_TABLE = {
    'GENERAL_NORMAL':   'ASOBI',
    'GENERAL_ONESHOT':  'ASOBI_GEN_ONE',
    'CALLSIGN_NORMAL':  'ASOBI_CALL_NORM',
    'CALLSIGN_ONESHOT': 'ASOBI_CALL_ONE',
};
function asobiBackendMode() {
    return ASOBI_MODE_TABLE[`${wordCategory}_${gameVariant}`] || 'ASOBI';
}
function asobiRankingBase() {
    const base = (LANG === 'en') ? '/ranking-asobi-en.html' : '/ranking-asobi.html';
    return `${base}?wordcat=${wordCategory}&variant=${gameVariant}`;
}

let _registeredId = null;
async function autoRegister(retryCount = 0) {
    if (retryCount === 0) _registeredId = null;
    const minutes = Math.round(initialSeconds / 60);
    const backendMode = asobiBackendMode();
    const regResult = document.getElementById('score-reg-result');
    if (retryCount === 0) {
        regResult.innerHTML = `<span style="color:var(--primary-dim);font-size:0.75rem;">${t('registering')}</span>`;
    }
    if (!_registeredId) {
        try {
            const res = await fetch('https://api.jl1gix.com/api/scores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nickname: 'noname', score, mode: backendMode, is_beginner: beginnerMode ? 1 : 0, minutes })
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
        const rankRes = await fetch(`https://api.jl1gix.com/api/scores/rank?score=${score}&mode=${backendMode}&minutes=${minutes}`);
        const rankData = await rankRes.json();
        if (rankData.percentile !== undefined) pct = rankData.percentile;
    } catch (e) {}
    // hl: 今プレイして登録したスコアのID。ランキングページ側でこのIDの行を光らせて
    // 自分の順位がすぐわかるようにする。
    const rankHref = asobiRankingBase() + `&time=${minutes}&hl=${encodeURIComponent(_registeredId)}`;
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

// Initial load — URLパラメータがあれば単語種別・プレイスタイル・チェックボックスの設定を復元
(function() {
    const params = new URLSearchParams(window.location.search);
    const wcParam = params.get('wc');
    const variantParam = params.get('variant');
    let savedWc = null, savedVariant = null;
    try {
        savedWc = localStorage.getItem(ASOBI_LOBBY_STORAGE_WC);
        savedVariant = localStorage.getItem(ASOBI_LOBBY_STORAGE_VARIANT);
    } catch (e) {}
    const isReturning = isReturningVisit();
    if (wcParam === 'GENERAL' || wcParam === 'CALLSIGN') {
        wordCategory = wcParam;
    } else if (isReturning && (savedWc === 'GENERAL' || savedWc === 'CALLSIGN')) {
        // URL指定が無い場合、タブ保存の復元はリロード/戻る操作の時だけ行う。
        // 新規にリンクを踏んで来た場合は常にデフォルトのタブから始める。
        wordCategory = savedWc;
    }
    document.getElementById('wc-general').classList.toggle('active', wordCategory === 'GENERAL');
    document.getElementById('wc-callsign').classList.toggle('active', wordCategory === 'CALLSIGN');
    if (['NORMAL', 'ONESHOT'].includes(variantParam)) {
        gameVariant = variantParam;
    } else if (isReturning && ['NORMAL', 'ONESHOT'].includes(savedVariant)) {
        gameVariant = savedVariant;
    }
    document.getElementById('var-normal').classList.toggle('active', gameVariant === 'NORMAL');
    document.getElementById('var-oneshot').classList.toggle('active', gameVariant === 'ONESHOT');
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
    if (timeSelect && ['60', '180', '300'].includes(timeParam)) timeSelect.value = timeParam;
    syncTimeTabs();
    saveAsobiLobbyTabState();
})();

// ── Initialize mode description on page load ───────────────────────────────────
applySelectorVisibility();
updateTxModeDesc();
updateWpmReadout('wpm-select', 'wpm-readout-val', 'wpm-readout-band');
updateWpmReadout('free-wpm-select', 'free-wpm-readout-val', 'free-wpm-readout-band');
syncTimeTabs();
