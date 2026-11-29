
let currentStyle = 'MINIMAL_CLASSICAL';
let currentTree = null;
let growthProgress = 0.0; 

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100);
  // 这里没有 loadSound，没有 Amplitude
}

function draw() {
  background(15); 
  
  // 假装有音乐，让树一直慢慢长
  if (growthProgress < 1.0) {
    growthProgress += 0.003; 
    if (growthProgress > 1.0) growthProgress = 1.0;
  }

  push();
  translate(width/2, height/2);
  
  // 假装有一点震动（正弦波代替音乐音量）
  let fakeVol = abs(sin(frameCount * 0.05)) * 0.1;
  scale(1.0 + fakeVol);
  
  if (currentTree !== null) {
    currentTree.display(growthProgress, fakeVol);
  }
  pop();
  
  // UI文字
  fill(255, 80);
  textAlign(LEFT, TOP);
  textSize(32); 
  text("风格: " + currentStyle, 50, 50);
  textSize(20);
  text("纯视觉测试版 - 按 1-5 切换", 50, 100);
}

function keyPressed() {
  if (key === '1') { currentStyle = 'MINIMAL_CLASSICAL'; }
  else if (key === '2') { currentStyle = 'AFRICAN_DRUMMING'; }
  else if (key === '3') { currentStyle = 'IMPROV_JAZZ'; }
  else if (key === '4') { currentStyle = 'THRASH_METAL'; }
  else if (key === '5') { currentStyle = 'DUBSTEP'; }
  
  currentTree = new Tree(currentStyle);
  growthProgress = 0.0;
}

// ================= 核心树类 (保持你原来的逻辑) =================
class Tree {
  constructor(style) {
    this.style = style;
    if (style === 'MINIMAL_CLASSICAL') { this.rootBranches = 6; this.maxDepth = 6; this.noiseStrength = 0.2; this.angleSpread = 0.4; this.lenShrink = 0.75; }
    else if (style === 'AFRICAN_DRUMMING') { this.rootBranches = 18; this.maxDepth = 7; this.noiseStrength = 0.2; this.angleSpread = 0.5; this.lenShrink = 0.75; }
    else if (style === 'IMPROV_JAZZ') { this.rootBranches = 15; this.maxDepth = 8; this.noiseStrength = 0.6; this.angleSpread = 0.4; this.lenShrink = 0.75; }
    else if (style === 'THRASH_METAL') { this.rootBranches = 8; this.maxDepth = 7; this.noiseStrength = 0.01; this.angleSpread = 0.8; this.lenShrink = 0.85; }
    else if (style === 'DUBSTEP') { this.rootBranches = 10; this.maxDepth = 8; this.noiseStrength = 0.4; this.angleSpread = 0.6; this.lenShrink = 0.75; }
  }
  
  display(progress, vol) {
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
      case 'MINIMAL_CLASSICAL': h = 200 + map(currentDepth, 0, 10, -20, 20); s = 30; a = map(currentDepth, 0, 10, 80, 20); break;
      case 'AFRICAN_DRUMMING': h = 25 + map(currentDepth, 0, 10, -15, 15); s = 90; break;
      case 'IMPROV_JAZZ': h = map(rootIndex, 0, totalRoots, 0, 360) + random(-40, 40); s = 90; break;
      case 'THRASH_METAL': h = 80 + random(-10, 10); s = 100; b = 100; break;
      case 'DUBSTEP': if (rootIndex % 2 === 0) { h = 350; } else { h = 180; } h += random(-10, 10); s = 90; break;
    }
    b = b + vol * 20;
    if (b > 100) b = 100;
    stroke(h % 360, s, b, a);
  }
}
