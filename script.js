import {
  FaceDetector,
  FilesetResolver
} from "https://jsdelivr.net";

const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");

// Distance estimation constants
const FOCAL_LENGTH_PX = 650;      // Calibrate at 1m for your specific camera
const AVG_EYE_DISTANCE_M = 0.063; // Average adult pupil distance (6.3 cm)

let faceDetector;
let lastVideoTime = -1;

// 1. Initialize the MediaPipe Face Detector
async function initDetector() {
  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://jsdelivr.net"
    );

    faceDetector = await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://googleapis.com",
        delegate: "GPU"
      },
      runningMode: "VIDEO"
    });

    statusText.textContent = "Starting webcam...";
    startWebcam();
  } catch (error) {
    statusText.textContent = "Error loading model. Check console for details.";
    console.error(error);
  }
}

// 2. Start the Webcam Stream
async function startWebcam() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 }
    });
    video.srcObject = stream;
    video.addEventListener("loadeddata", () => {
      statusText.textContent = "Webcam active. Move closer or further away.";
      predictWebcam();
    });
  } catch (error) {
    statusText.textContent = "Webcam access denied or unavailable.";
    console.error(error);
  }
}

// 3. Detect Faces and Calculate Distance on Every Frame
function predictWebcam() {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  if (video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const result = faceDetector.detectForVideo(video, performance.now());

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const detection of result.detections) {
      const box = detection.boundingBox;

      // Keypoints 0 (right eye) and 1 (left eye) are normalized (0.0 to 1.0)
      const rightEye = detection.keypoints[0];
      const leftEye = detection.keypoints[1];

      // Convert eye distance into pixels
      const dx = (leftEye.x - rightEye.x) * canvas.width;
      const dy = (leftEye.y - rightEye.y) * canvas.height;
      const eyeDistPx = Math.hypot(dx, dy);

      // Calculate distance in meters
      const distanceMeters = (AVG_EYE_DISTANCE_M * FOCAL_LENGTH_PX) / eyeDistPx;

      // Draw bounding box
      ctx.strokeStyle = "#00FF00";
      ctx.lineWidth = 3;
      ctx.strokeRect(box.originX, box.originY, box.width, box.height);

      // Draw eye markers
      ctx.fillStyle = "#FF3366";
      ctx.beginPath();
      ctx.arc(rightEye.x * canvas.width, rightEye.y * canvas.height, 4, 0, 2 * Math.PI);
      ctx.arc(leftEye.x * canvas.width, leftEye.y * canvas.height, 4, 0, 2 * Math.PI);
      ctx.fill();

      // Draw distance label above the box
      ctx.fillStyle = "#00FF00";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(
        `${distanceMeters.toFixed(2)} m`,
        box.originX,
        Math.max(24, box.originY - 10)
      );
    }
  }

  requestAnimationFrame(predictWebcam);
}

initDetector();

