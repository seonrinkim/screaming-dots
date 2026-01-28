let mic;
let grid = [];
let cols, rows;
let spacing = 10;
let maxDotSize = 20;
let shrinkStartTime;
let shrinkStarted = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  mic = new p5.AudioIn();
  mic.start();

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
  shrinkStartTime = millis();
}

function draw() {
  background(255);

  let vol = mic.getLevel();
  let mappedVol = map(vol, 0, 0.2, 0, maxDotSize);

  if (millis() - shrinkStartTime > 10000) {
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

          // 👇 여기서 확실히 고정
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