const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const uploadInput = document.getElementById("upload");
const motionSelect = document.getElementById("motionSelect");
const speedRange = document.getElementById("speedRange");
const speedValueLabel = document.getElementById("speedValue");
const colorPicker = document.getElementById("colorPicker");
const toggleAnimBtn = document.getElementById("toggleAnimBtn");
const downloadBtn = document.getElementById("downloadBtn");

const canvasSize = 128;

let img = new Image();
let animating = true;
let animationStartTime = 0;

let speedLevels = [1200, 800, 500, 300, 150]; // ms duration per cycle for 5 speed levels
let currentSpeedIndex = 2; // default middle

let currentMotion = "zoomIn";
let currentColor = colorPicker.value;

let animationFrameId;

uploadInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

img.onload = () => {
  animationStartTime = performance.now();
  startAnimation();
};

speedRange.addEventListener("input", (e) => {
  currentSpeedIndex = parseInt(e.target.value, 10) - 1;
  speedValueLabel.textContent = e.target.value;
});

motionSelect.addEventListener("change", (e) => {
  currentMotion = e.target.value;
  animationStartTime = performance.now();
});

colorPicker.addEventListener("input", (e) => {
  currentColor = e.target.value;
});

toggleAnimBtn.addEventListener("click", () => {
  animating = !animating;
  toggleAnimBtn.textContent = animating ? "Pause Animation" : "Play Animation";
  if (animating) {
    animationStartTime = performance.now() - elapsedTime;
    startAnimation();
  } else {
    cancelAnimationFrame(animationFrameId);
  }
});

downloadBtn.addEventListener("click", () => {
  // download current canvas as PNG
  canvas.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "emoji.png";
    a.click();
    URL.revokeObjectURL(a.href);
  });
});

let elapsedTime = 0;

function clearCanvas() {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
}

// We will draw the emoji in a colored square background with colorPicker color
function drawBackground() {
  ctx.fillStyle = currentColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);
}

function drawImageCentered(x, y, scale = 1, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -canvasSize / 2, -canvasSize / 2, canvasSize, canvasSize);
  ctx.restore();
}

// Motion implementations (all animations repeat infinitely)
function animate(timestamp) {
  if (!animationStartTime) animationStartTime = timestamp;
  elapsedTime = timestamp - animationStartTime;

  clearCanvas();
  drawBackground();

  let progress = (elapsedTime % speedLevels[currentSpeedIndex]) / speedLevels[currentSpeedIndex];
  let centerX = canvasSize / 2;
  let centerY = canvasSize / 2;

  switch (currentMotion) {
    case "zoomIn":
      // scale from 0.8 to 1.2 and back
      {
        let scale = 0.8 + 0.4 * Math.abs(Math.sin(progress * 2 * Math.PI));
        drawImageCentered(centerX, centerY, scale);
      }
      break;

    case "zoomOut":
      // scale from 1.2 to 0.8 and back
      {
        let scale = 1.2 - 0.4 * Math.abs(Math.sin(progress * 2 * Math.PI));
        drawImageCentered(centerX, centerY, scale);
      }
      break;

    case "swingLR":
      // swing left-right, amplitude 10px
      {
        let angle = 0.1 * Math.sin(progress * 2 * Math.PI); // radians ~5.7 deg
        drawImageCentered(centerX, centerY, 1, angle);
      }
      break;

    case "falling":
      // simulate falling leaves: vertical fall + sway side to side
      {
        let fallY = (progress * canvasSize * 1.5) % canvasSize;
        let swayX = 10 * Math.sin(progress * 4 * Math.PI);
        drawImageCentered(centerX + swayX, fallY, 1, 0);
      }
      break;

    case "swayVertical":
      // vertical sway up/down about +/-5px
      {
        let offsetY = 5 * Math.sin(progress * 2 * Math.PI);
        drawImageCentered(centerX, centerY + offsetY, 1, 0);
      }
      break;

    case "splitFade":
      // split left/right halves fade out from center horizontally
      {
        let fadeProgress = Math.min(progress * 2, 1);
        ctx.save();
        // Left half
        ctx.beginPath();
        ctx.rect(0, 0, centerX, canvasSize);
        ctx.clip();
        ctx.globalAlpha = 1 - fadeProgress;
        drawImageCentered(centerX - fadeProgress * centerX, centerY, 1, 0);
        ctx.restore();

        ctx.save();
        // Right half
        ctx.beginPath();
        ctx.rect(centerX, 0, centerX, canvasSize);
        ctx.clip();
        ctx.globalAlpha = 1 - fadeProgress;
        drawImageCentered(centerX + fadeProgress * centerX, centerY, 1, 0);
        ctx.restore();
      }
      break;

    case "rotate":
      // rotate around center
      {
        let angle = progress * 2 * Math.PI;
        drawImageCentered(centerX, centerY, 1, angle);
      }
      break;

    default:
      drawImageCentered(centerX, centerY, 1, 0);
  }

  if (animating) {
    animationFrameId = requestAnimationFrame(animate);
  }
}

// Start or resume animation loop
function startAnimation() {
  if (!animating) return;
  animationFrameId = requestAnimationFrame(animate);
}

