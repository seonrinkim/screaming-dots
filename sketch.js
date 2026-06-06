let mic;
let grid = [];
let cols, rows;
let spacing = 10;
let maxDotSize = 20;
let shrinkStartTime;
let shrinkStarted = false;
let audioStarted = false;

function setup() {
  createCanvas(windowWidth, windowHeight);

  cols = floor(width / spacing);
  rows = floor(height / spacing);

  for (let y = 0; y < rows; y++) {
    grid[y] = [];
    for (let x = 0; x < cols; x++) {
      grid[y][x] = {
        size: 0,
        maxSizeEver: 0,
        minSize: 0
      };
    }
  }

  noStroke();
  fill(0);
}

async function startAudio() {
  if (audioStarted) return;
  try {
    await userStartAudio();
    mic = new p5.AudioIn();
    mic.start();
    audioStarted = true;
    shrinkStartTime = millis();

    let overlay = document.getElementById('start-overlay');
    if (overlay) overlay.remove();
  } catch (e) {
    console.error('Microphone access denied:', e);
  }
}

function mousePressed() {
  startAudio();
}

function draw() {
  background(255);

  let vol = audioStarted ? mic.getLevel() : 0;
  let mappedVol = map(vol, 0, 0.2, 0, maxDotSize);

  if (audioStarted && millis() - shrinkStartTime > 10000) {
    shrinkStarted = true;
  }

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let px = x * spacing + spacing / 2;
      let py = y * spacing + spacing / 2;

      let dToCursor = dist(px, py, mouseX, mouseY);
      let falloff = exp(-0.01 * dToCursor);
      let size = mappedVol * falloff;

      let dot = grid[y][x];

      if (size > dot.size) {
        dot.size = size;
      }

      if (dot.size > dot.maxSizeEver) {
        dot.maxSizeEver = dot.size;

        if (dot.maxSizeEver > maxDotSize * 0.5) {
          dot.minSize = max(dot.minSize, 1.2);
        }
      }

      if (shrinkStarted) {
        if (dot.maxSizeEver > maxDotSize * 0.5) {
          dot.size *= 0.98;

          if (dot.size < dot.minSize) {
            dot.size = dot.minSize;
          }
        } else {
          dot.size *= 0.98;
        }
      }

      if (dot.size > 0.1) {
        ellipse(px, py, dot.size);
      }
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  cols = floor(width / spacing);
  rows = floor(height / spacing);

  grid = [];
  for (let y = 0; y < rows; y++) {
    grid[y] = [];
    for (let x = 0; x < cols; x++) {
      grid[y][x] = {
        size: 0,
        maxSizeEver: 0,
        minSize: 0
      };
    }
  }
}
