const canvas = document.getElementById('areaDisegno');
const ctx = canvas.getContext('2d');

const colorPicker = document.getElementById('colorPicker');
const brushSize = document.getElementById('brushSize');
const eraserBtn = document.getElementById('eraserBtn');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');

let isDrawing = false;
let isErasing = false;

// Adatta la risoluzione reale del canvas alle dimensioni della finestra
function ridimensionaCanvas() {
    // Salva il disegno attuale prima del ridimensionamento
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    tempCanvas.getContext('2d').drawImage(canvas, 0, 0);

    // Imposta le nuove dimensioni
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Ripristina le impostazioni del tratto e il disegno precedente
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.drawImage(tempCanvas, 0, 0);
}

ridimensionaCanvas();
window.addEventListener('resize', ridimensionaCanvas);

function getCoordinates(e) {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX, y: clientY };
}

// Eventi Mouse e Touch
canvas.addEventListener('mousedown', inizia);
canvas.addEventListener('mousemove', mentre);
canvas.addEventListener('mouseup', fine);
canvas.addEventListener('mouseout', fine);

canvas.addEventListener('touchstart', inizia);
canvas.addEventListener('touchmove', mentre);
canvas.addEventListener('touchend', fine);

// Pulsanti
eraserBtn.addEventListener('click', () => {
    isErasing = !isErasing;
    eraserBtn.classList.toggle('active', isErasing);
});

colorPicker.addEventListener('input', () => {
    isErasing = false;
    eraserBtn.classList.remove('active');
});

clearBtn.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'disegno.png';
    link.href = canvas.toDataURL();
    link.click();
});

function ricarica(){
    location.reload();
}

// gestione eventi mause

function inizia(e){
    isDrawing = true;
    if(document.getElementById("Linea").checked)
        iniziaLinea(e);
    else if(document.getElementById("Scarabocchio").checked)
        iniziaScarabocchio(e);
    else if(document.getElementById("Raggi").checked)
        iniziaRaggi(e);
    else if(document.getElementById("Gomma").checked){
        ctx.globalCompositeOperation = 'destination-out';
        iniziaScarabocchio(e);
    }
}

function mentre(e){
    if(document.getElementById("Linea").checked)
        mentreLinea(e);
    else if(document.getElementById("Scarabocchio").checked)
        mentreScarabocchio(e);
    else if(document.getElementById("Raggi").checked)
        mentreRaggi(e);
    else if(document.getElementById("Gomma").checked)
        mentreScarabocchio(e);
}

function fine(e){
    if(document.getElementById("Linea").checked)
        fineLinea(e);
    else if(document.getElementById("Scarabocchio").checked)
        fineScarabocchio(e);
    else if(document.getElementById("Raggi").checked)
        fineRaggi(e);
    else if(document.getElementById("Gomma").checked){
        fineScarabocchio(e);
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = colorPicker.value;
    }
    isDrawing = false;
}

var startPointX;
var startPointY;
var snapshot;

//                                                                                   L I N E A
function iniziaLinea(e){
    const pos = getCoordinates(e);
    startPointX = pos.x;
    startPointY = pos.y;
    ctx.beginPath();
    ctx.moveTo(startPointX, startPointY);

    // Salviamo lo stato attuale del canvas prima di iniziare a tracciare la linea
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
}

function mentreLinea(e) {
    if (!isDrawing) return;
    const pos = getCoordinates(e);
    ctx.putImageData(snapshot, 0, 0);
    ctx.beginPath();
    ctx.moveTo(startPointX, startPointY);

    const dx = pos.x - startPointX;
    const dy = pos.y - startPointY;
    // Angolo attuale in gradi (-180 a 180)
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    
    // Angoli verso cui vuoi fare lo snap (es. verticali e diagonali a 30°/150°)
    const snapAngles = [90, -90, 30, -30, 150, -150];
    const tolerance = 8; // Gradi di tolleranza per attivare lo snap

    const matchedAngle = snapAngles.find(target => Math.abs(angleDeg - target) < tolerance);

    if (matchedAngle !== undefined) {
        snapLine(pos, matchedAngle);
    } else {
        ctx.lineTo(pos.x, pos.y);
    }

    ctx.lineWidth = brushSize.value;
    ctx.strokeStyle = colorPicker.value;
    ctx.stroke();
}

function fineLinea(e){
    if(!isDrawing) return;
    ctx.closePath();
}

//                                                                                   R A G G I
function iniziaRaggi(e){
    const pos = getCoordinates(e);
    startPointX = pos.x;
    startPointY = pos.y;
    ctx.beginPath();
    ctx.moveTo(startPointX, startPointY);
}

function mentreRaggi(e){
    if(!isDrawing) return;
    const pos = getCoordinates(e);
    ctx.moveTo(startPointX, startPointY);
    ctx.lineTo(pos.x,pos.y);
    ctx.lineWidth = brushSize.value;
    ctx.strokeStyle = colorPicker.value;
    ctx.stroke();
}

function fineRaggi(e){
    if(!isDrawing) return;
    ctx.closePath();
}

//                                                                                  S C A R A B O C C H I O
function iniziaScarabocchio(e) {
    const pos = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
}

function mentreScarabocchio(e) {
    if (!isDrawing) return;
    const pos = getCoordinates(e);

    ctx.lineWidth = brushSize.value;
/*
    if (isErasing) {
    ctx.globalCompositeOperation = 'destination-out';
    } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = colorPicker.value;
    }*/

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function fineScarabocchio() {
    ctx.closePath();
}


//  FUNZIONI PER SNAP ISO

function snapLine(pos, targetAngleDeg) {
    const dx = pos.x - startPointX;
    const dy = pos.y - startPointY;
    // Lunghezza attuale del segmento tracciato dal mouse
    const length = Math.hypot(dx, dy);
    
    // Converte l'angolo target in radianti
    const rad = (targetAngleDeg * Math.PI) / 180;
    
    // Calcola le nuove coordinate proiettate lungo l'angolo agganciato
    const snapX = startPointX + length * Math.cos(rad);
    const snapY = startPointY + length * Math.sin(rad);
    
    ctx.lineTo(snapX, snapY);
}