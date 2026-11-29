let currentStyle = 'MINIMAL_CLASSICAL';
let songs = [];
let currentSongIndex = -1;

let currentTree = null;
let growthProgress = 0.0; 
let isPlaying = false;

let amp;
let currentAmplitude = 0;

// p5.js 专用：用于预加载音频
function preload() {
  soundFormats('wav', 'mp3');
  songs[0] = loadSound('classical.mp3');
  songs[1] = loadSound('drumming.mp3');
  songs[2] = loadSound('jazz.mp3');
  songs[3] = loadSound('metal.mp3');
  songs[4] = loadSound('dubstep.mp3');
}

function setup() {
  // 创建全屏画布
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100);
  
  // 初始化音频分析器
  amp = new p5.Amplitude();
  
  // p5.js 中不需要手动创建文件夹保存图片，浏览器会自动下载
}

function draw() {
  // 1. 背景脉冲
  let bgBrightness = 15 + (currentAmplitude * 30);
  background(0, 0, bgBrightness); 
  
  // 2. 音乐分析与生长逻辑
  if (isPlaying && currentSongIndex !== -1 && songs[currentSongIndex] && songs[currentSongIndex].isLoaded()) {
    // 获取当前音量 (0.0 到 1.0)
    currentAmplitude = amp.getLevel();
    
    if (growthProgress < 1.0) {
      let baseSpeed = 0.0002; 
      let amplifiedVol = constrain(currentAmplitude * 5.0, 0, 1.0); 
      let beatImpact = pow(amplifiedVol, 2.0) * 0.008; 
      let growthSpeed = baseSpeed + beatImpact; 
      
      if (mouseIsPressed) growthSpeed *= 0.1; 
      growthProgress += growthSpeed;
      if (growthProgress > 1.0) growthProgress = 1.0;
    }
  }

  // 3. 全局摇摆与缩放
  push();
  translate(width/2, height/2);
  
  if (isPlaying) {
    let shakeIntensity = 0.005 + (currentAmplitude * 0.15); 
    rotate(sin(frameCount * 0.05) * shakeIntensity);
    let scaleFactor = 1.0 + (currentAmplitude * 0.1);
    scale(scaleFactor);
  }
  
  // 4. 绘制树
  if (currentTree !== null) {
    currentTree.display(growthProgress, currentAmplitude);
  }
  pop();
  
  drawUI();
}

function keyPressed() {
  // 1. 保存图片逻辑 (按 S)
  if (key === 's' || key === 'S') {
    let filename = "DigitalBlossom-" + year() + nf(month(),2) + nf(day(),2) + "_" + nf(hour(),2) + nf(minute(),2) + nf(second(),2);
    saveCanvas(filename, 'png');
    console.log("✅ 图片已成功触发下载");
    return; // 阻止后续的切歌逻辑
  }

  // 2. 切歌与重置逻辑
  if (currentSongIndex !== -1 && songs[currentSongIndex]) {
    songs[currentSongIndex].stop();
  }
  
  growthProgress = 0.0;
  isPlaying = false;
  
  if (key === '1') { currentSongIndex = 0; currentStyle = 'MINIMAL_CLASSICAL'; }
  else if (key === '2') { currentSongIndex = 1; currentStyle = 'AFRICAN_DRUMMING'; }
  else if (key === '3') { currentSongIndex = 2; currentStyle = 'IMPROV_JAZZ'; }
  else if (key === '4') { currentSongIndex = 3; currentStyle = 'THRASH_METAL'; }
  else if (key === '5') { currentSongIndex = 4; currentStyle = 'DUBSTEP'; }
  else { return; }
  
  if (songs[currentSongIndex] && songs[currentSongIndex].isLoaded()) {
    songs[currentSongIndex].play();
    amp.setInput(songs[currentSongIndex]); // 将音频接入分析器
    isPlaying = true;
    currentTree = new Tree(currentStyle);
  }
}

function drawUI() {
  fill(255, 80);
  textAlign(LEFT, TOP);
  textSize(32); 
  text("风格: " + currentStyle, 50, 50);
  
  fill(255, 30);
  rect(50, 100, 300, 15);
  fill(255, 150);
  rect(50, 100, 300 * growthProgress, 15);
  
  textSize(20);
  fill(255, 50);
  text("按 1-5 选择风格开始生长 | 按 S 保存画面", 50, 140);
}

// 响应窗口大小变化
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// ================= 核心树类 =================
class Tree {
  constructor(style) {
    this.style = style;
    
    // 根据不同风格设定参数
    if (style === 'MINIMAL_CLASSICAL') { this.rootBranches = 6; this.maxDepth = 6; this.noiseStrength = 0.2; this.angleSpread = 0.4; this.lenShrink = 0.75; }
    else if (style === 'AFRICAN_DRUMMING') { this.rootBranches = 18; this.maxDepth = 7; this.noiseStrength = 0.2; this.angleSpread = 0.5; this.lenShrink = 0.75; }
    else if (style === 'IMPROV_JAZZ') { this.rootBranches = 15; this.maxDepth = 8; this.noiseStrength = 0.6; this.angleSpread = 0.4; this.lenShrink = 0.75; }
    else if (style === 'THRASH_METAL') { this.rootBranches = 8; this.maxDepth = 7; this.noiseStrength = 0.01; this.angleSpread = 0.8; this.lenShrink = 0.85; }
    else if (style === 'DUBSTEP') { this.rootBranches = 10; this.maxDepth = 8; this.noiseStrength = 0.4; this.angleSpread = 0.6; this.lenShrink = 0.75; }
  }
  
  display(progress, vol) {
    // 核心自适应算法
    let theoreticalMultiplier = (1 - pow(this.lenShrink, this.maxDepth)) / (1 - this.lenShrink);
    let safeMultiplier = theoreticalMultiplier * 1.6;
    let targetMaxRadius = min(width, height) * 0.5 * 0.85;
    let initialLength = targetMaxRadius / safeMultiplier;
    let baseWeight = map(min(width, height), 500, 2000, 2.0, 6.0);
    
    for (let i = 0; i < this.rootBranches; i++) {
      let angle = map(i, 0, this.rootBranches, 0, TWO_PI) + random(-0.1, 0.1);
      this.drawBranch(0, 0, initialLength, angle, baseWeight, 0, this.maxDepth, i, this.rootBranches, progress, vol);
    }
  }

  drawBranch(px, py, len, angle, weight, depth, maxDepth, rootIndex, totalRoots, progress, vol) {
    if (depth >= maxDepth || len < 1.0) return;

    let branchStart = depth / maxDepth;
    let branchEnd = (depth + 1) / maxDepth;
    
    if (progress < branchStart) return;
    
    let drawPercent = 1.0;
    if (progress < branchEnd) {
      drawPercent = (progress - branchStart) / (branchEnd - branchStart);
    }
    
    let noiseVal = noise(px * 0.01, py * 0.01, depth * 0.1);
    let angleOffset = map(noiseVal, 0, 1, -this.noiseStrength, this.noiseStrength);
    let currentAngle = angle + angleOffset;
    
    let swayAmount = 0; 
    if (progress >= 0.95) { 
       let swayScale = min(width, height) * 0.005;
       swayAmount = sin(frameCount * 0.1 + depth * 0.5 + rootIndex) * vol * (depth * swayScale);
    }

    let targetX = px + cos(currentAngle) * len + swayAmount;
    let targetY = py + sin(currentAngle) * len;
    let currentX = lerp(px, targetX, drawPercent);
    let currentY = lerp(py, targetY, drawPercent);

    this.setColorStyle(depth, rootIndex, totalRoots, vol);
    strokeWeight(weight * (1 + vol * 4)); 
    line(px, py, currentX, currentY);

    if (drawPercent < 1.0) return;

    let numBranches = 2;
    if (this.style === 'AFRICAN_DRUMMING') numBranches = 3;
    
    for (let i = 0; i < numBranches; i++) {
      let branchAngle = random(this.angleSpread * 0.5, this.angleSpread) * (i % 2 === 0 ? 1 : -1);
      let nextLen = len * (this.lenShrink + random(-0.05, 0.05));
      let nextWeight = weight * 0.8;
      
      if (this.style === 'DUBSTEP' && random(1) < 0.15) continue;
      if (this.style === 'THRASH_METAL') nextLen = len * (0.9 + random(-0.02, 0.02));

      this.drawBranch(currentX, currentY, nextLen, currentAngle + branchAngle, nextWeight, depth + 1, maxDepth, rootIndex, totalRoots, progress, vol);
    }
  }

  setColorStyle(currentDepth, rootIndex, totalRoots, vol) {
    let h = 0, s = 80, b = 90, a = 80;

    switch (this.style) {
      case 'MINIMAL_CLASSICAL':
        h = 200 + map(currentDepth, 0, 10, -20, 20); s = 30; a = map(currentDepth, 0, 10, 80, 20); 
        break;
      case 'AFRICAN_DRUMMING':
        h = 25 + map(currentDepth, 0, 10, -15, 15); s = 90;
        break;
      case 'IMPROV_JAZZ':
        h = map(rootIndex, 0, totalRoots, 0, 360) + random(-40, 40); s = 90;
        break;
      case 'THRASH_METAL':
        h = 80 + random(-10, 10); s = 100; b = 100; 
        break;
      case 'DUBSTEP':
        if (rootIndex % 2 === 0) { h = 350; } else { h = 180; } h += random(-10, 10); s = 90;
        break;
    }

    b = b + vol * 20;
    if (b > 100) b = 100;
    
    stroke(h % 360, s, b, a);
  }
}
 
    
    
 
