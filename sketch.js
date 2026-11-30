let currentStyle = 'MINIMAL_CLASSICAL';
let songs = [];
let currentSongIndex = -1;

let currentTree = null;
let growthProgress = 0.0; 
let isPlaying = false;

let amp;
let currentAmplitude = 0;

// 按钮配置
let btnSize = 60; 
let btnSpacing = 20;
let btnY;

// 核心逻辑：按需加载（只有点了才会去下载这首歌）
function triggerSong(index) {
  // 唤醒手机音频
  userStartAudio(); 
  let ctx = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  // 如果点的是同一首正在播放的歌，就不打断它
  if (currentSongIndex === index && isPlaying) return; 
  
  // 停止之前的音乐
  if (currentSongIndex !== -1 && songs[currentSongIndex] && songs[currentSongIndex].isPlaying()) {
    songs[currentSongIndex].stop();
  }
  
  // 重置画面状态
  growthProgress = 0.0;
  isPlaying = false;
  currentSongIndex = index;
  
  // 设定风格名字和对应的文件名
  let names = ['MINIMAL_CLASSICAL', 'AFRICAN_DRUMMING', 'IMPROV_JAZZ', 'THRASH_METAL', 'DUBSTEP'];
  let files = ['classical.mp3', 'drumming.mp3', 'jazz.mp3', 'metal.mp3', 'dubstep.mp3'];
  currentStyle = names[index];

  // 🚨 重点：如果这首歌还没下载过，现在才开始下载
  if (!songs[index]) {
    songs[index] = loadSound(files[index], 
      () => { // 下载成功后的回调
        songs[index].play();
        amp.setInput(songs[index]);
        isPlaying = true;
        currentTree = new Tree(currentStyle);
      },
      (err) => { // 下载失败的回调
        alert(files[index] + " 加载失败，请检查网络！");
      }
    );
  } else {
    // 如果之前已经下载过了，直接播放
    songs[index].play();
    amp.setInput(songs[index]);
    isPlaying = true;
    currentTree = new Tree(currentStyle);
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100);
  
  amp = new p5.Amplitude();
  
  // 根据屏幕高度计算按钮的Y坐标
  btnY = height - 150; 
}

function draw() {
  let bgBrightness = 15 + (currentAmplitude * 30);
  background(0, 0, bgBrightness); 
  
  if (isPlaying && currentSongIndex !== -1 && songs[currentSongIndex] && songs[currentSongIndex].isLoaded()) {
    currentAmplitude = amp.getLevel();
    
    if (growthProgress < 1.0) {
      let baseSpeed = 0.0002; 
      let amplifiedVol = constrain(currentAmplitude * 5.0, 0, 1.0); 
      let beatImpact = pow(amplifiedVol, 2.0) * 0.008; 
      let growthSpeed = baseSpeed + beatImpact; 
      
      // 删除了之前按住鼠标减速的代码，防止手机误触卡死
      growthProgress += growthSpeed;
      if (growthProgress > 1.0) growthProgress = 1.0;
    }
  }

  push();
  translate(width/2, height/2);
  
  if (isPlaying) {
    let shakeIntensity = 0.005 + (currentAmplitude * 0.15); 
    rotate(sin(frameCount * 0.05) * shakeIntensity);
    let scaleFactor = 1.0 + (currentAmplitude * 0.1);
    scale(scaleFactor);
  }
  
  if (currentTree !== null) {
    currentTree.display(growthProgress, currentAmplitude);
  }
  pop();
  
  drawUI();
}

function drawUI() {
  fill(255, 80);
  textAlign(LEFT, TOP);
  textSize(24); 
  text("风格: " + currentStyle, 30, 30);
  
  fill(255, 30);
  rect(30, 70, 200, 10);
  fill(255, 150);
  rect(30, 70, 200 * growthProgress, 10);
  
  // 绘制底部 5 个按钮
  let totalWidth = 5 * btnSize + 4 * btnSpacing;
  let startX = width / 2 - totalWidth / 2;
  
  let colors = [[200, 80, 100], [25, 90, 100], [0, 80, 100], [80, 100, 100], [320, 90, 100]]; 
  
  for (let i = 0; i < 5; i++) {
    let x = startX + i * (btnSize + btnSpacing);
    
    // 判断是否加载完成
    let isLoaded = songs[i] && songs[i].isLoaded();
    
    if (isLoaded) {
      fill(colors[i][0], colors[i][1], colors[i][2], 100);
    } else {
      fill(0, 0, 50, 50); // 没加载完变成灰色半透明
    }
    
    stroke(255, 200); 
    strokeWeight(2);
    ellipse(x + btnSize/2, btnY + btnSize/2, btnSize, btnSize);
    
    noStroke();
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(24);
    text(isLoaded ? (i + 1) : "...", x + btnSize/2, btnY + btnSize/2);
  }
}

// ================= 核心触发逻辑 =================
function triggerSong(index) {
  if (currentSongIndex !== -1 && songs[currentSongIndex]) {
    songs[currentSongIndex].stop();
  }
  
  growthProgress = 0.0;
  isPlaying = false;
  currentSongIndex = index;
  
  if (index === 0) currentStyle = 'MINIMAL_CLASSICAL';
  else if (index === 1) currentStyle = 'AFRICAN_DRUMMING';
  else if (index === 2) currentStyle = 'IMPROV_JAZZ';
  else if (index === 3) currentStyle = 'THRASH_METAL';
  else if (index === 4) currentStyle = 'DUBSTEP';
  
  if (songs[currentSongIndex]) {
    if (songs[currentSongIndex].isLoaded()) {
      songs[currentSongIndex].play();
      amp.setInput(songs[currentSongIndex]); 
      isPlaying = true;
      currentTree = new Tree(currentStyle);
    } else {
      alert("音频还在加载中，请稍等两秒再点！");
    }
  }
}

// 电脑键盘按键
function keyPressed() {
  if (key === 's' || key === 'S') {
    let filename = "DigitalBlossom-" + year() + nf(month(),2) + nf(day(),2) + "_" + nf(hour(),2) + nf(minute(),2) + nf(second(),2);
    saveCanvas(filename, 'png');
    return;
  }
  
  if (key === '1') triggerSong(0);
  else if (key === '2') triggerSong(1);
  else if (key === '3') triggerSong(2);
  else if (key === '4') triggerSong(3);
  else if (key === '5') triggerSong(4);
}

// ================= 手机触摸屏幕触发 =================
function touchStarted() {
  userStartAudio(); // 🔈 强行唤醒 iPhone 音频引擎
  
  // 强行解锁底层 AudioContext (针对 iPhone)
  let ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  
  let totalWidth = 5 * btnSize + 4 * btnSpacing;
  let startX = width / 2 - totalWidth / 2;
  
  for (let i = 0; i < 5; i++) {
    let x = startX + i * (btnSize + btnSpacing);
    if (dist(mouseX, mouseY, x + btnSize/2, btnY + btnSize/2) < btnSize/2) {
      triggerSong(i);
      return false; // 阻止手机网页的默认滚动行为
    }
  }
}

// ================= 电脑鼠标点击触发 =================
function mousePressed() {
  userStartAudio(); 
  
  let ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  let totalWidth = 5 * btnSize + 4 * btnSpacing;
  let startX = width / 2 - totalWidth / 2;
  
  for (let i = 0; i < 5; i++) {
    let x = startX + i * (btnSize + btnSpacing);
    if (dist(mouseX, mouseY, x + btnSize/2, btnY + btnSize/2) < btnSize/2) {
      triggerSong(i);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  btnY = height - 150; 
}

// ================= 核心树类 (保持不变) =================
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
