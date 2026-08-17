const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const playTone = (freq, type, duration, vol) => {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
};

const audio = {
    playStart() {
        playTone(440, 'square', 0.1, 0.1);
        setTimeout(() => playTone(660, 'square', 0.3, 0.1), 150);
    },
    playCrash() {
        playTone(100, 'sawtooth', 0.5, 0.3);
        setTimeout(() => playTone(50, 'sawtooth', 0.5, 0.3), 100);
    },
    playScore() {
        playTone(880, 'sine', 0.1, 0.1);
    },
    playEngine() {
        // Continuous low hum
        if (this.engineOsc) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        this.engineOsc = audioCtx.createOscillator();
        this.engineGain = audioCtx.createGain();
        
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.setValueAtTime(40, audioCtx.currentTime);
        this.engineGain.gain.setValueAtTime(0.02, audioCtx.currentTime);
        
        this.engineOsc.connect(this.engineGain);
        this.engineGain.connect(audioCtx.destination);
        
        this.engineOsc.start();
    },
    stopEngine() {
        if (this.engineOsc) {
            this.engineOsc.stop();
            this.engineOsc.disconnect();
            this.engineGain.disconnect();
            this.engineOsc = null;
        }
    },
    updateEngineSpeed(speedRatio) {
        if (this.engineOsc) {
            // vary frequency from 40 to 100 based on speed ratio
            const newFreq = 40 + (speedRatio * 60);
            this.engineOsc.frequency.setTargetAtTime(newFreq, audioCtx.currentTime, 0.1);
        }
    }
};
