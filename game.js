//settings 
var RADIUS = 20;                  
var SPEED = 3;                    
var BAR = 50;                     
var GAME_OVER_ON_OVERLAP = true;  
                                

//varibles
var balls = [];
var score = 0;
var best = Number(localStorage.getItem("bouncyBest")) || 0;
var playing = false;
var loopId = 0;

var bgCanvas, ballCanvas, fxCanvas;
var bgCtx, ballCtx, fxCtx;
var ringTime = 0;                 
var ringX = 0;
var ringY = 0;

showBest();
//actual project
function showBest() {
  var text = document.getElementById("highscoretext");
  if (best > 0) {
    text.textContent = "Best Score : " + best;
  } else {
    text.textContent = "";
  }
}

function animationplaybtn() {
  game();
}

function game() {
  cancelAnimationFrame(loopId);

  var gameDiv = document.getElementById("game");
  var template = document.getElementById("game-template");
  gameDiv.innerHTML = "";
  gameDiv.appendChild(template.content.cloneNode(true));

  document.getElementById("menu").style.display = "none";
  document.body.className = "playing";

  bgCanvas = document.getElementById("bg");
  ballCanvas = document.getElementById("hello");
  fxCanvas = document.getElementById("effect");
  bgCtx = bgCanvas.getContext("2d");
  ballCtx = ballCanvas.getContext("2d");
  fxCtx = fxCanvas.getContext("2d");

  balls = [];
  score = 0;
  ringTime = 0;
  playing = true;

  resize();

  document.getElementById("restartbtn").onclick = game;

  gameDiv.onclick = function (event) {
    if (!playing) { return; }
    if (event.target.closest("button")) { return; }

    var box = ballCanvas.getBoundingClientRect();
    var x = event.clientX - box.left;
    var y = event.clientY - box.top;
    if (y < 0) { return; }
    spawnBall(x, y);
  };

  loop();
}

function resize() {
  var w = window.innerWidth;
  var h = window.innerHeight - BAR;

  bgCanvas.width = w;
  bgCanvas.height = h;
  ballCanvas.width = w;
  ballCanvas.height = h;
  fxCanvas.width = w;
  fxCanvas.height = h;

  bgCtx.fillStyle = "black";
  bgCtx.fillRect(0, 0, w, h);
}

window.onresize = function () {
  if (bgCanvas) { resize(); }
};

function spawnBall(x, y) {
  // keep the ball inside the page
  x = Math.max(RADIUS, Math.min(ballCanvas.width - RADIUS, x));
  y = Math.max(RADIUS, Math.min(ballCanvas.height - RADIUS, y));

  for (var i = 0; i < balls.length; i++) {
    var dx = balls[i].x - x;
    var dy = balls[i].y - y;
    if (dx * dx + dy * dy < 4 * RADIUS * RADIUS) {
      if (GAME_OVER_ON_OVERLAP) {
        ringX = x;
        ringY = y;
        ringTime = 1;
        gameOver();
      }
      return;
    }
  }

  var angle = Math.random() * Math.PI * 2;
  balls.push({
    x: x,
    y: y,
    vx: Math.cos(angle) * SPEED,
    vy: Math.sin(angle) * SPEED
  });

  score = score + 1;
  document.getElementById("score").textContent = "Score : " + score;
}
//physics for th eballs balls balls balls balls
function update() {
  var w = ballCanvas.width;
  var h = ballCanvas.height;

  for (var i = 0; i < balls.length; i++) {
    var b = balls[i];
    b.x = b.x + b.vx;
    b.y = b.y + b.vy;

    if (b.x < RADIUS) { b.x = RADIUS; b.vx = Math.abs(b.vx); }
    if (b.x > w - RADIUS) { b.x = w - RADIUS; b.vx = -Math.abs(b.vx); }
    if (b.y < RADIUS) { b.y = RADIUS; b.vy = Math.abs(b.vy); }
    if (b.y > h - RADIUS) { b.y = h - RADIUS; b.vy = -Math.abs(b.vy); }
  }

  for (var i = 0; i < balls.length; i++) {
    for (var j = i + 1; j < balls.length; j++) {
      var a = balls[i];
      var c = balls[j];
      var dx = c.x - a.x;
      var dy = c.y - a.y;
      var dist2 = dx * dx + dy * dy;

      if (dist2 < 4 * RADIUS * RADIUS && dist2 > 0) {
        var dist = Math.sqrt(dist2);
        var nx = dx / dist;
        var ny = dy / dist;

        // push them apart so they don't stick
        var overlap = 2 * RADIUS - dist;
        a.x = a.x - nx * overlap / 2;
        a.y = a.y - ny * overlap / 2;
        c.x = c.x + nx * overlap / 2;
        c.y = c.y + ny * overlap / 2;

        // swap the speed they have along the line between them
        var p = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
        if (p > 0) {
          a.vx = a.vx - p * nx;
          a.vy = a.vy - p * ny;
          c.vx = c.vx + p * nx;
          c.vy = c.vy + p * ny;
        }
      }
    }
  }
}

function draw() {
  ballCtx.clearRect(0, 0, ballCanvas.width, ballCanvas.height);
  ballCtx.fillStyle = "white";
  for (var i = 0; i < balls.length; i++) {
    ballCtx.beginPath();
    ballCtx.arc(balls[i].x, balls[i].y, RADIUS, 0, Math.PI * 2);
    ballCtx.fill();
  }

  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  if (ringTime > 0) {
    fxCtx.strokeStyle = "red";
    fxCtx.lineWidth = 4;
    fxCtx.beginPath();
    fxCtx.arc(ringX, ringY, RADIUS, 0, Math.PI * 2);
    fxCtx.stroke();
  }
}

function loop() {
  if (!playing) { return; }
  update();
  draw();
  loopId = requestAnimationFrame(loop);
}

function gameOver() {
  playing = false;
  draw();

  if (score > best) {
    best = score;
    localStorage.setItem("bouncyBest", best);
  }
  showBest();

  document.getElementById("currentScoreValue").textContent = score;
  document.getElementById("highScoreValue").textContent = best;
  document.getElementById("gameOverMenu").classList.add("show");
}
