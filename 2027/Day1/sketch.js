/// Genuary 2027 - Day 1: No AI could do this.
/// Marc Duiker
/// https://marcduiker.dev
/// Jan 2027

let word;
let colors = dreamhaze8;
let maxFontSize;
const fps = 15;
let bgColor;
let fonts = [];
let words = ["love you", "be happy", "make love", "be sad", "be angry", "care about you"]
let wordObject;
let windowW, windowH;
let index = 0;
let lifeSpan;

async function setup() {
  fonts.push(await loadFont('./assets/Arial.ttf'));
  fonts.push(await loadFont('./assets/Arial Bold.ttf'));
  fonts.push(await loadFont('./assets/Arial Italic.ttf'));
  fonts.push(await loadFont('./assets/Times New Roman.ttf'));
  fonts.push(await loadFont('./assets/Times New Roman Bold.ttf'));
  fonts.push(await loadFont('./assets/Times New Roman Italic.ttf'));
  fonts.push(await loadFont('./assets/AmericanTypewriter.ttc'));
  frameRate(fps);
  init();
  addWhiteToPalette(colors, 15);
}

function init() {
  windowW = windowWidth;
  windowH = windowHeight;
  createCanvas(windowW, windowH);
  maxFontSize = windowH * 0.25;
  wordObj = new WordObject(words[0]);
  lifeSpan = fps * 40;
  bgColor = colors[0];
}

function draw() {
  background(applyAlphaToColor(bgColor, 40));
  if (frameCount % 40 === 0) {
    index++;
    wordObj = new WordObject(words[index % words.length]);
  }

  wordObj.update();
  wordObj.draw();
}

function keyPressed() {
  if (key === 's') {
    let timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    saveGif(`${timestamp}-genuary-1`, 15);
  }
}

class WordObject {
  constructor(word) {
    this.word = word;
    this.init();
  }

  init() {
    this.t = 0;
    textSize(maxFontSize);
    textAlign(CENTER, CENTER);
    this.font = random(fonts);
    this.letters  = this.font.textToContours(this.word, windowW / 2, windowH / 1.75, { sampleFactor: 0.25 });
  }

  update() {
    let velocity = map(this.t, 0, lifeSpan, 0, 10);
    this.letters.forEach(letterObj => {
      letterObj.forEach(point => {
      point.x += random(-velocity, velocity);
      point.y += random(-velocity, velocity);
    });
    this.t++;
  });
  }

  draw() {
    fill(255);
    noStroke();
    
    textAlign(CENTER, CENTER);
    textSize(maxFontSize / 3);
    text('No AI could do this.', windowW / 2, windowH / 4);

    noFill();
    
    this.letters.forEach(letterObj => {
      letterObj.forEach(letterPoint => {
        let size = map(this.t, 0, lifeSpan, 5, 0.5) * random(0.5, 1.5);
        strokeWeight(size);
        let pointColor = random(colors);
        stroke(applyAlphaToColor(pointColor, map(this.t, 0, lifeSpan, 255, 0) * random(0.5, 1.5)));
        point(letterPoint.x, letterPoint.y);
      });
    });
  }
}

function applyAlphaToColor(col, alpha) {
    let c = color(col);
    return color(red(c), green(c), blue(c), alpha);
}

function windowResized() {
  init();
}

