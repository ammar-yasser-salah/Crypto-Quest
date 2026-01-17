let playerState = {
    username: "PLAYER",
    progress: {
        ch1: { unlocked: true, completed: false, attempts: 0 },
        ch2: { unlocked: false, completed: false, attempts: 0 },
        ch3: { unlocked: false, completed: false, attempts: 0 }
    }
};

function startGame() {
    const input = document.getElementById('player-name-input');
    const name = input.value.trim();

    if (name === "") {
        alert("⚠️ Identification Required: Please enter your Agent Codename.");
        return;
    }

    playerState.username = name;
    
    document.querySelectorAll('.display-name').forEach(el => el.innerText = name);
    document.getElementById('cert-name').innerText = name;

    navTo('screen-home');
}

function navTo(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.remove('active');
        s.style.display = 'none';
    });

    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add('active');
        target.style.display = 'block';
    }
    
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        if (['screen-intro', 'screen-home', 'screen-map', 'screen-cert'].includes(screenId)) {
            backBtn.style.display = 'none';
        } else {
            backBtn.style.display = 'block';
        }
    }

    const aiBox = document.getElementById('ai-feedback-box');
    if (aiBox) aiBox.style.display = 'none';

    if (screenId === 'screen-map') renderMap();
}

function renderMap() {
    const mapContainer = document.getElementById('map-buttons');
    if (!mapContainer) return;
    mapContainer.innerHTML = '';

    const chapters = [
        { id: 'ch1', name: 'The Shift (Cipher)', icon: '🔐' },
        { id: 'ch2', name: 'Encrypt/Decrypt', icon: '🔄' },
        { id: 'ch3', name: 'Integrity Check', icon: '🛡️' }
    ];

    chapters.forEach(ch => {
        const data = playerState.progress[ch.id];
        const div = document.createElement('div');
        div.className = `chapter-btn ${data.unlocked ? '' : 'locked'}`;
        
        let statusIcon = '🔒';
        if (data.completed) statusIcon = '⭐';
        else if (data.unlocked) statusIcon = '➡️';

        div.innerHTML = `<span>${ch.icon} ${ch.name}</span><span>${statusIcon}</span>`;
        div.onclick = () => { if(data.unlocked) navTo(`screen-${ch.id}`); };
        mapContainer.appendChild(div);
    });
}

function triggerAI(isCorrect, attempts, context) {
    const aiBox = document.getElementById('ai-feedback-box');
    const aiText = document.getElementById('ai-text');
    aiBox.style.display = 'block';

    if (isCorrect) {
        aiText.innerText = "Correct! Analysis complete. Data secured.";
        aiBox.style.borderColor = "#00ff88"; 
    } else {
        aiBox.style.borderColor = "#ff4444"; 
        if (attempts === 1) aiText.innerText = `💡 Hint 1: ${context.hint1}`;
        else if (attempts === 2) aiText.innerText = `💡 Hint 2: ${context.hint2}`;
        else aiText.innerText = `🔐 Solution: ${context.solution}`;
    }
}


// CHAPTER 1
function checkChapter1() {
    const input = document.getElementById('c1-input').value.toUpperCase().trim();
    playerState.progress.ch1.attempts++;
    
    const ctx = {
        hint1: "The letters are shifted FORWARD by 1.",
        hint2: "B becomes A. H becomes G. Shift back.",
        solution: "The decrypted word is AGENT."
    };

    if (input === "AGENT") {
        triggerAI(true, 0, ctx);
        playerState.progress.ch1.completed = true;
        playerState.progress.ch2.unlocked = true;
        setTimeout(() => navTo('screen-map'), 2000);
    } else {
        triggerAI(false, playerState.progress.ch1.attempts, ctx);
    }
}

// CHAPTER 2
function checkChapter2(choice) {
    playerState.progress.ch2.attempts++;
    const ctx = {
        hint1: "Sending data requires locking it up.",
        hint2: "Encryption protects data from hackers.",
        solution: "You must ENCRYPT before sending."
    };

    if (choice === 'encrypt') {
        triggerAI(true, 0, ctx);
        playerState.progress.ch2.completed = true;
        playerState.progress.ch3.unlocked = true;
        setTimeout(() => navTo('screen-map'), 2000);
    } else {
        triggerAI(false, playerState.progress.ch2.attempts, ctx);
    }
}

// CHAPTER 3 (Triggers Certificate!)
function checkChapter3(choice) {
    playerState.progress.ch3.attempts++;
    const ctx = {
        hint1: "Do 'A7F2' and 'A7F9' match?",
        hint2: "Different digits mean the message changed.",
        solution: "The answer is YES, it was changed."
    };

    if (choice === 'yes') {
        triggerAI(true, 0, ctx);
        playerState.progress.ch3.completed = true;
        
        setTimeout(() => {
            navTo('screen-cert');
        }, 2000);
    } else {
        triggerAI(false, playerState.progress.ch3.attempts, ctx);
    }
}