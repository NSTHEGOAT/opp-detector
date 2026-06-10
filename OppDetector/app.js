const video = document.getElementById('webcam');
const statusText = document.getElementById('status');

const audio = new Audio('meme.mp3');
let soundPlayed = false;

// 1. Boot up the app and load the AI models
async function startApp() {
    statusText.innerText = "Loading AI Models...";
    
    // We point to a reliable CDN host for the pre-trained neural net models
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
    
    try {
        await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        
        statusText.innerText = "Requesting Camera...";
        startCamera();
    } catch (err) {
        console.error(err);
        statusText.innerText = "Failed to load models.";
    }
}

// 2. Fire up the phone's back camera
function startCamera() {
    navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: "environment", // Uses the main back camera
            width: { ideal: 640 },
            height: { ideal: 480 }
        } 
    })
    .then(stream => {
        video.srcObject = stream;
    })
    .catch(err => {
        console.error("Camera access denied:", err);
        statusText.innerText = "Camera Error";
    });
}

// 3. Extract the face map numbers from your friend's photos
async function trainOppModel() {
    const label = 'opp';
    const descriptions = [];
    
    // Loops through 1.jpg, 2.jpg, 3.jpg
    // 3. Extract the face map numbers from your friend's photos
async function trainOppModel() {
    const label = 'opp';
    const descriptions = [];
    
    // Explicitly loading your exact files: 1.jpg, 2.jpg, 3.jpg
    const extensions = ['jpg', 'jpg', 'jpg'];
    
    for (let i = 1; i <= 3; i++) {
        try {
            const ext = extensions[i-1];
            const img = await faceapi.fetchImage(`labels/${label}/${i}.${ext}`);
            const detections = await faceapi.detectSingleFace(img)
                .withFaceLandmarks()
                .withFaceDescriptor();
                const faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors, 0.65);
            if (detections) {
                descriptions.push(detections.descriptor);
            } else {
                console.warn(`Could not detect a clear face in image: ${i}.${ext}`);
            }
        } catch (e) {
            console.error(`Error loading image labels/${label}/${i}.${extensions[i-1]}`, e);
        }
    }
    return [new faceapi.LabeledFaceDescriptors(label, descriptions)];
}
}

// 4. Start tracking when video begins playing
video.addEventListener('play', async () => {
    statusText.innerText = "Analyzing Target Photos...";
    
    const labeledFaceDescriptors = await trainOppModel();
    // 0.55 means it needs to be a 55% structural match or closer to trigger
    const faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors, 0.55); 
    
    statusText.innerText = "Scanning for Opps...";
    statusText.className = "scanning";

    // This loop runs every 400 milliseconds (fast and responsive)
    setInterval(async () => {
        const detections = await faceapi.detectAllFaces(video)
            .withFaceLandmarks()
            .withFaceDescriptors();
            
        const results = detections.map(d => faceMatcher.findBestMatch(d.descriptor));
        
        let oppDetected = false;
        results.forEach(result => {
            if (result.label === 'opp') {
                oppDetected = true;
            }
        });

        if (oppDetected) {
            statusText.innerText = "🚨 THE OPP IS HERE 🚨";
            statusText.className = "detected";
            
            if (!soundPlayed) {
                audio.play().catch(e => console.log("Audio play blocked by browser. Tap screen first.", e));
                soundPlayed = true;
                // Wait 6 seconds before allowing the sound to trigger again
                setTimeout(() => { soundPlayed = false; }, 6000); 
            }
        } else {
            statusText.innerText = "Scanning for Opps...";
            statusText.className = "scanning";
        }
    }, 400);
});

// Run everything!
startApp();