let serialPort = null;
let serialWriter = null;
let isConnected = false;

const connectBtn = document.getElementById('connectBtn');
const statusDot = document.getElementById('statusDot');

connectBtn.addEventListener('click', async () => {
  if (!('serial' in navigator)) {
    return;
  }
  try {
    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: 115200 });
    const textEncoder = new TextEncoderStream();
    textEncoder.readable.pipeTo(serialPort.writable);
    serialWriter = textEncoder.writable.getWriter();

    isConnected = true;
    statusDot.classList.remove('offline');
    statusDot.classList.add('online');
    connectBtn.textContent = 'ARDUINO LINKED';
  } catch (err) {
  }
});

async function sendToArduino(command) {
  if (isConnected && serialWriter) {
    try {
      await serialWriter.write(command + '\n');
    } catch (e) {
    }
  }
}

function showIdleVideo(videoId, imgId) {
  const vid = document.getElementById(videoId);
  const img = document.getElementById(imgId);
  if (vid && img) {
    img.classList.add('hidden');
    vid.classList.remove('hidden');
    if (typeof vid.play === 'function') {
      vid.play().catch(() => {});
    }
  }
}

function showHandSprite(videoId, imgId, spriteSrc) {
  const vid = document.getElementById(videoId);
  const img = document.getElementById(imgId);
  if (vid && img) {
    vid.classList.add('hidden');
    img.src = spriteSrc;
    img.classList.remove('hidden');
  }
}

function switchView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');

  if (viewId === 'view-rps') {
    showIdleVideo('rps-idle-video', 'rps-hand-img');
    document.getElementById('rps-counter').textContent = '1... 2... 3';
    document.getElementById('rps-result-label').textContent = 'READY TO PLAY';
  } else if (viewId === 'view-cricket') {
    showIdleVideo('hc-idle-video', 'hc-hand-img');
    document.getElementById('hc-counter').textContent = '1... 2... 3';
    document.getElementById('hc-selected-number').textContent = 'Shows number selected';
  } else if (viewId === 'view-custom') {
    updateCustomFingers();
  }
}

function playRPS() {
  const btn = document.getElementById('rps-play-btn');
  const counterEl = document.getElementById('rps-counter');
  const labelEl = document.getElementById('rps-result-label');

  btn.disabled = true;
  labelEl.textContent = 'GET READY...';
  counterEl.classList.add('counting');
  showHandSprite('rps-idle-video', 'rps-hand-img', 'images/rock.png');

  const steps = ['3...', '2...', '1...'];
  let idx = 0;
  counterEl.textContent = steps[0];

  const timer = setInterval(() => {
    idx++;
    if (idx < steps.length) {
      counterEl.textContent = steps[idx];
    } else {
      clearInterval(timer);
      counterEl.classList.remove('counting');
      counterEl.textContent = 'SHOOT!';

      const choices = [
        { name: 'ROCK', cmd: 'ROCK', img: 'images/rock.png' },
        { name: 'PAPER', cmd: 'PAPER', img: 'images/paper.png' },
        { name: 'SCISSORS', cmd: 'SCISSORS', img: 'images/scissors.png' }
      ];

      const pick = choices[Math.floor(Math.random() * choices.length)];
      showHandSprite('rps-idle-video', 'rps-hand-img', pick.img);
      labelEl.textContent = pick.name;
      sendToArduino(pick.cmd);

      btn.disabled = false;
    }
  }, 650);
}

let userRuns = 0;
let botRuns = 0;
let totalBalls = 0;
let inning = 'USER_BATTING';
let targetScore = null;
let matchOver = false;

function setRunButtonsEnabled(enabled) {
  document.querySelectorAll('.calc-btn-grid .calc-btn').forEach(b => {
    b.disabled = !enabled;
  });
}

function playHandCricket() {
  if (matchOver) {
    resetScore();
  }

  const btn = document.getElementById('hc-play-btn');
  const counterEl = document.getElementById('hc-counter');
  const numLabel = document.getElementById('hc-selected-number');

  btn.disabled = true;
  numLabel.textContent = inning === 'USER_BATTING' ? 'BOWLING...' : 'BATTING...';
  counterEl.classList.add('counting');
  showHandSprite('hc-idle-video', 'hc-hand-img', 'images/rock.png');

  const steps = ['3...', '2...', '1...'];
  let idx = 0;
  counterEl.textContent = steps[0];

  const timer = setInterval(() => {
    idx++;
    if (idx < steps.length) {
      counterEl.textContent = steps[idx];
    } else {
      clearInterval(timer);
      counterEl.classList.remove('counting');
      counterEl.textContent = 'THROW!';

      const cricketMoves = [
        { num: 1, label: '1 RUN', img: 'images/cricket_1.png' },
        { num: 2, label: '2 RUNS', img: 'images/cricket_2.png' },
        { num: 3, label: '3 RUNS', img: 'images/cricket_3.png' },
        { num: 4, label: '4 RUNS (FOUR!)', img: 'images/cricket_4.png' },
        { num: 5, label: '5 RUNS', img: 'images/cricket_5.png' },
        { num: 6, label: '6 RUNS (SIX!)', img: 'images/cricket_6.png' }
      ];

      const pick = cricketMoves[Math.floor(Math.random() * cricketMoves.length)];
      showHandSprite('hc-idle-video', 'hc-hand-img', pick.img);
      numLabel.textContent = `SELECTED: ${pick.label}`;
      document.getElementById('last-throw').textContent = pick.num;
      sendToArduino(String(pick.num));

      if (inning === 'USER_BATTING') {
        document.getElementById('calc-log').textContent = `Bot bowled ${pick.num}. Add your runs or click OUT! if matched.`;
      } else {
        totalBalls += 1;
        botRuns += pick.num;
        document.getElementById('total-balls').textContent = totalBalls;
        document.getElementById('bot-runs').textContent = botRuns;

        if (botRuns >= targetScore) {
          matchOver = true;
          document.getElementById('calc-log').textContent = `Bot scored ${pick.num} and chased ${targetScore}! BOT WINS!`;
        } else {
          const need = targetScore - botRuns;
          document.getElementById('calc-log').textContent = `Bot batted ${pick.num}! Bot needs ${need} more. Click OUT! if your bowl matched ${pick.num}.`;
        }
      }

      btn.disabled = false;
    }
  }, 600);
}

function addRuns(runs) {
  if (inning !== 'USER_BATTING' || matchOver) return;
  userRuns += runs;
  totalBalls += 1;
  document.getElementById('user-runs').textContent = userRuns;
  document.getElementById('total-balls').textContent = totalBalls;
  document.getElementById('calc-log').textContent = `+${runs} runs added! Your score: ${userRuns}`;
}

function triggerOut() {
  if (matchOver) return;

  if (inning === 'USER_BATTING') {
    targetScore = userRuns + 1;
    inning = 'BOT_BATTING';
    totalBalls = 0;

    const badge = document.getElementById('hc-inning-badge');
    badge.textContent = 'BOT IS BATTING (YOU BOWL)';
    badge.classList.add('bot-batting');

    document.getElementById('target-runs').textContent = targetScore;
    document.getElementById('total-balls').textContent = '0';
    setRunButtonsEnabled(false);
    document.getElementById('calc-log').textContent = `YOU ARE OUT at ${userRuns}! Bot starts batting (Target: ${targetScore}). Press PLAY!`;
  } else {
    matchOver = true;
    const lastBot = parseInt(document.getElementById('last-throw').textContent, 10);
    if (!isNaN(lastBot)) {
      botRuns = Math.max(0, botRuns - lastBot);
      document.getElementById('bot-runs').textContent = botRuns;
    }
    if (botRuns === userRuns) {
      document.getElementById('calc-log').textContent = `BOT IS OUT at ${botRuns}! MATCH TIED!`;
    } else {
      document.getElementById('calc-log').textContent = `BOT IS OUT at ${botRuns}! YOU WIN BY ${userRuns - botRuns} RUNS!`;
    }
  }
}

function resetScore() {
  userRuns = 0;
  botRuns = 0;
  totalBalls = 0;
  inning = 'USER_BATTING';
  targetScore = null;
  matchOver = false;

  const badge = document.getElementById('hc-inning-badge');
  badge.textContent = 'YOU ARE BATTING (BOT BOWLING)';
  badge.classList.remove('bot-batting');

  document.getElementById('user-runs').textContent = '0';
  document.getElementById('bot-runs').textContent = '0';
  document.getElementById('target-runs').textContent = '-';
  document.getElementById('total-balls').textContent = '0';
  document.getElementById('last-throw').textContent = '-';
  setRunButtonsEnabled(true);
  showIdleVideo('hc-idle-video', 'hc-hand-img');
  document.getElementById('calc-log').textContent = 'New match! Press PLAY to bowl, then add your runs or click OUT!';
}

let sliderTimeout = null;

function updateCustomFingers() {
  const angles = [];
  for (let i = 0; i < 5; i++) {
    const val = parseInt(document.getElementById(`slider-${i}`).value, 10);
    document.getElementById(`val-${i}`).textContent = `${val}°`;
    angles.push(val);
  }

  const open = angles.map(a => a < 90);
  const openCount = open.filter(Boolean).length;

  if (openCount === 5 && angles.every(a => a === 0)) {
    showIdleVideo('custom-idle-video', 'custom-hand-img');
  } else if (openCount === 0) {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/rock.png');
  } else if (open[0] && !open[1] && !open[2] && !open[3] && !open[4]) {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/cricket_6.png');
  } else if (!open[0] && open[1] && !open[2] && !open[3] && !open[4]) {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/cricket_1.png');
  } else if (!open[0] && open[1] && open[2] && !open[3] && !open[4]) {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/cricket_2.png');
  } else if (!open[0] && open[1] && open[2] && open[3] && !open[4]) {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/cricket_3.png');
  } else if (!open[0] && open[1] && open[2] && open[3] && open[4]) {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/cricket_4.png');
  } else {
    showHandSprite('custom-idle-video', 'custom-hand-img', 'images/paper.png');
  }

  const cmd = `C:${angles.join(',')}`;

  clearTimeout(sliderTimeout);
  sliderTimeout = setTimeout(() => {
    sendToArduino(cmd);
  }, 45);
}

function setPreset(angles) {
  for (let i = 0; i < 5; i++) {
    document.getElementById(`slider-${i}`).value = angles[i];
  }
  updateCustomFingers();
}
