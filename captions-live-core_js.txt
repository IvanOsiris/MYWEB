/* ============================================================================
 * MODULE 01: AudioCapture
 * Captures live audio from Microphone (getUserMedia), Browser Tab/System Audio
 * (getDisplayMedia), or Real Spoken Audio Sample Streams, providing real-time
 * 16 kHz mono Float32 PCM frames and true RMS/dBFS metering.
 * ============================================================================ */
(function (global) {
  "use strict";

  function AudioCaptureService() {
    this.audioCtx = null;
    this.mediaStream = null;
    this.sourceNode = null;
    this.analyserNode = null;
    this.processorNode = null;
    this.sampleAudioEl = null;
    this.activeSourceType = null; // 'mic' | 'tab' | 'sample'
    this.paused = false;
    this.onPcmFrame = null; // callback(float32At16k, rmsDb, isVoice)
    this.onEnded = null;
    this._meterTimer = null;
    this.onLevelUpdate = null;
  }

  AudioCaptureService.prototype._downsampleTo16k = function (inputBuffer, inSampleRate) {
    if (inSampleRate === 16000) return new Float32Array(inputBuffer);
    var ratio = inSampleRate / 16000;
    var outLen = Math.max(1, Math.round(inputBuffer.length / ratio));
    var out = new Float32Array(outLen);
    for (var i = 0; i < outLen; i++) {
      var pos = i * ratio;
      var idx = Math.floor(pos);
      var frac = pos - idx;
      var s0 = inputBuffer[idx] || 0;
      var s1 = inputBuffer[Math.min(inputBuffer.length - 1, idx + 1)] || 0;
      out[i] = s0 + frac * (s1 - s0);
    }
    return out;
  };

  AudioCaptureService.prototype._attachGraph = function (streamOrEl, isMediaElement) {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) throw new Error("Web Audio API no disponible en este navegador.");
    this.audioCtx = new AudioCtx();
    var self = this;

    if (isMediaElement) {
      this.sourceNode = this.audioCtx.createMediaElementSource(streamOrEl);
      // Connect to destination too so the user hears the real spoken sample live
      this.sourceNode.connect(this.audioCtx.destination);
    } else {
      this.sourceNode = this.audioCtx.createMediaStreamSource(streamOrEl);
    }

    this.analyserNode = this.audioCtx.createAnalyser();
    this.analyserNode.fftSize = 1024;
    this.processorNode = this.audioCtx.createScriptProcessor(4096, 1, 1);

    var silentGain = this.audioCtx.createGain();
    silentGain.gain.value = 0;

    this.sourceNode.connect(this.analyserNode);
    this.analyserNode.connect(this.processorNode);
    this.processorNode.connect(silentGain);
    silentGain.connect(this.audioCtx.destination);

    var timeBuf = new Float32Array(this.analyserNode.fftSize);
    this._meterTimer = setInterval(function () {
      if (!self.analyserNode || self.paused) return;
      self.analyserNode.getFloatTimeDomainData(timeBuf);
      var sum = 0;
      for (var i = 0; i < timeBuf.length; i++) sum += timeBuf[i] * timeBuf[i];
      var rms = Math.sqrt(sum / timeBuf.length);
      var db = rms > 0.00001 ? Math.max(-60, 20 * Math.log10(rms)) : -60;
      var pct = Math.min(100, Math.max(0, Math.round(((db + 60) / 60) * 100)));
      if (typeof self.onLevelUpdate === "function") {
        self.onLevelUpdate({ rms: rms, db: Number(db.toFixed(1)), percent: pct, voiceActive: db > -41 });
      }
    }, 75);

    this.processorNode.onaudioprocess = function (ev) {
      if (self.paused || !self.audioCtx) return;
      var ch0 = ev.inputBuffer.getChannelData(0);
      var sum = 0;
      for (var i = 0; i < ch0.length; i += 2) sum += ch0[i] * ch0[i];
      var rms = Math.sqrt(sum / (ch0.length / 2));
      var db = rms > 0.00001 ? Math.max(-60, 20 * Math.log10(rms)) : -60;
      var pcm16k = self._downsampleTo16k(ch0, self.audioCtx.sampleRate);
      if (typeof self.onPcmFrame === "function") {
        self.onPcmFrame(pcm16k, db, db > -42);
      }
    };
  };

  AudioCaptureService.prototype.startMicrophone = async function () {
    this.stop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Tu navegador no expone captura de micrófono (requiere HTTPS o localhost).");
    }
    var stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
    });
    this.mediaStream = stream;
    this.activeSourceType = "mic";
    this.paused = false;
    this._attachGraph(stream, false);
  };

  AudioCaptureService.prototype.startTabAudio = async function () {
    this.stop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      throw new Error("La captura de audio de pestaña no está soportada en este navegador móvil; usa Micrófono o Escritorio.");
    }
    var stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    var audioTracks = stream.getAudioTracks();
    // Stop unused video track immediately to save CPU/GPU; we only need tab audio
    stream.getVideoTracks().forEach(function (vt) { vt.stop(); });
    if (!audioTracks.length) {
      throw new Error("No se compartió pista de audio. Marca la casilla 'Compartir también el audio de la pestaña'.");
    }
    var audioOnlyStream = new MediaStream(audioTracks);
    var self = this;
    audioTracks[0].onended = function () {
      self.stop();
      if (typeof self.onEnded === "function") self.onEnded();
    };
    this.mediaStream = audioOnlyStream;
    this.activeSourceType = "tab";
    this.paused = false;
    this._attachGraph(audioOnlyStream, false);
  };

  AudioCaptureService.prototype.startRealSampleStream = async function (dataUri) {
    this.stop();
    var audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.src = dataUri;
    this.sampleAudioEl = audio;
    this.activeSourceType = "sample";
    this.paused = false;
    var self = this;
    this._attachGraph(audio, true);
    audio.onended = function () {
      if (typeof self.onEnded === "function") self.onEnded();
    };
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      await this.audioCtx.resume();
    }
    await audio.play();
  };

  AudioCaptureService.prototype.setPaused = function (flag) {
    this.paused = Boolean(flag);
    if (this.sampleAudioEl) {
      if (this.paused) this.sampleAudioEl.pause();
      else this.sampleAudioEl.play().catch(function () {});
    }
  };

  AudioCaptureService.prototype.stop = function () {
    if (this._meterTimer) {
      clearInterval(this._meterTimer);
      this._meterTimer = null;
    }
    if (this.sampleAudioEl) {
      try { this.sampleAudioEl.pause(); this.sampleAudioEl.src = ""; } catch (e) {}
      this.sampleAudioEl = null;
    }
    if (this.processorNode) {
      try { this.processorNode.disconnect(); this.processorNode.onaudioprocess = null; } catch (e) {}
      this.processorNode = null;
    }
    if (this.analyserNode) {
      try { this.analyserNode.disconnect(); } catch (e) {}
      this.analyserNode = null;
    }
    if (this.sourceNode) {
      try { this.sourceNode.disconnect(); } catch (e) {}
      this.sourceNode = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      this.mediaStream = null;
    }
    if (this.audioCtx) {
      try { this.audioCtx.close(); } catch (e) {}
      this.audioCtx = null;
    }
    this.activeSourceType = null;
    this.paused = false;
  };

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.AudioCaptureService = AudioCaptureService;
})(window);
/* ============================================================================
 * MODULE 02: AudioProcessing
 * Handles 16 kHz mono PCM decoding, 20ms-frame adaptive VAD & 200-bin waveform
 * extraction, WAV encoding for external APIs, Sliding-Window Streaming Chunker,
 * and Temporal + Lexical Overlap Word Reconciliation.
 * ============================================================================ */
(function (global) {
  "use strict";

  var SR_TARGET = 16000;

  async function decodeBlobToMono16k(arrayBuffer) {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) throw new Error("Web Audio API no soportada.");
    var ctx = new AudioCtx();
    try {
      var decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      var duration = decoded.duration;
      var ch0 = decoded.getChannelData(0);
      var mono;
      if (decoded.numberOfChannels > 1) {
        var ch1 = decoded.getChannelData(1);
        mono = new Float32Array(ch0.length);
        for (var i = 0; i < ch0.length; i++) mono[i] = (ch0[i] + ch1[i]) * 0.5;
      } else {
        mono = ch0;
      }

      if (decoded.sampleRate === SR_TARGET) {
        return { samples: new Float32Array(mono), duration: duration, sampleRate: SR_TARGET };
      }

      if (typeof window.OfflineAudioContext !== "undefined") {
        var targetLen = Math.max(1, Math.ceil(duration * SR_TARGET));
        var offCtx = new OfflineAudioContext(1, targetLen, SR_TARGET);
        var buf = offCtx.createBuffer(1, mono.length, decoded.sampleRate);
        buf.copyToChannel(mono, 0);
        var src = offCtx.createBufferSource();
        src.buffer = buf;
        src.connect(offCtx.destination);
        src.start(0);
        var rendered = await offCtx.startRendering();
        return { samples: new Float32Array(rendered.getChannelData(0)), duration: duration, sampleRate: SR_TARGET };
      }

      // Linear fallback
      var ratio = decoded.sampleRate / SR_TARGET;
      var outLen = Math.max(1, Math.round(mono.length / ratio));
      var out = new Float32Array(outLen);
      for (var k = 0; k < outLen; k++) {
        var pos = k * ratio;
        var idx = Math.floor(pos);
        var frac = pos - idx;
        out[k] = (mono[idx] || 0) * (1 - frac) + (mono[Math.min(mono.length - 1, idx + 1)] || 0) * frac;
      }
      return { samples: out, duration: duration, sampleRate: SR_TARGET };
    } finally {
      try { ctx.close(); } catch (e) {}
    }
  }

  function computeWaveformAndVAD(samples16k, binCount) {
    var bins = binCount || 180;
    if (!samples16k || !samples16k.length) {
      return { envelope: [], speechIntervals: [], meanRmsDb: -60 };
    }
    var step = Math.max(1, Math.floor(samples16k.length / bins));
    var env = new Array(bins);
    var maxRms = 0.0005;
    var totalSq = 0;

    for (var i = 0; i < bins; i++) {
      var s0 = i * step;
      var s1 = Math.min(samples16k.length, s0 + step);
      var sum = 0;
      for (var j = s0; j < s1; j++) sum += samples16k[j] * samples16k[j];
      var rms = Math.sqrt(sum / Math.max(1, s1 - s0));
      if (rms > maxRms) maxRms = rms;
      totalSq += sum;
      env[i] = rms;
    }

    var globalRms = Math.sqrt(totalSq / samples16k.length);
    var meanDb = globalRms > 0.00001 ? 20 * Math.log10(globalRms) : -60;
    var normEnv = env.map(function (v) { return Number((v / maxRms).toFixed(3)); });

    // 20ms frame adaptive hysteresis VAD
    var frameLen = 320; // 20ms @ 16kHz
    var numFrames = Math.floor(samples16k.length / frameLen);
    var frameRms = new Float32Array(numFrames);
    var sorted = [];
    for (var f = 0; f < numFrames; f++) {
      var fSum = 0;
      var base = f * frameLen;
      for (var m = 0; m < frameLen; m++) fSum += samples16k[base + m] * samples16k[base + m];
      var r = Math.sqrt(fSum / frameLen);
      frameRms[f] = r;
      sorted.push(r);
    }
    sorted.sort(function (a, b) { return a - b; });
    var noiseFloor = sorted.length ? sorted[Math.floor(sorted.length * 0.15)] : 0.002;
    var vadThresh = Math.max(0.008, noiseFloor * 2.6, maxRms * 0.11);

    var intervals = [];
    var inSpeech = false;
    var speechStart = 0;
    var silenceHangFrames = 0;
    var maxHangFrames = 11; // 220ms hangover so word endings aren't clipped

    for (var fi = 0; fi < numFrames; fi++) {
      var active = frameRms[fi] >= vadThresh;
      var tSec = (fi * frameLen) / SR_TARGET;
      if (active) {
        if (!inSpeech) {
          inSpeech = true;
          speechStart = Math.max(0, tSec - 0.06);
        }
        silenceHangFrames = 0;
      } else if (inSpeech) {
        silenceHangFrames++;
        if (silenceHangFrames >= maxHangFrames) {
          inSpeech = false;
          var endSec = tSec - (silenceHangFrames * 0.01);
          if (endSec - speechStart >= 0.18) {
            intervals.push([Number(speechStart.toFixed(2)), Number(endSec.toFixed(2))]);
          }
        }
      }
    }
    if (inSpeech) {
      intervals.push([Number(speechStart.toFixed(2)), Number((samples16k.length / SR_TARGET).toFixed(2))]);
    }

    return {
      envelope: normEnv,
      speechIntervals: intervals,
      meanRmsDb: Number(meanDb.toFixed(1))
    };
  }

  function encodeWav16Bit(samples16k) {
    var numSamples = samples16k.length;
    var buffer = new ArrayBuffer(44 + numSamples * 2);
    var view = new DataView(buffer);
    function writeStr(off, str) {
      for (var i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    }
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, SR_TARGET, true);
    view.setUint32(28, SR_TARGET * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);
    var offset = 44;
    for (var i = 0; i < numSamples; i++, offset += 2) {
      var s = Math.max(-1, Math.min(1, samples16k[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  /* -------- Smart VAD Sliding-Window Streaming Chunker -------- */
  function StreamingChunker(opts) {
    opts = opts || {};
    this.windowSec = Number(opts.windowSec) || 4.0;
    this.overlapSec = Number(opts.overlapSec) || 1.1;
    this.minPauseCommitSec = 1.8;
    this.onChunkReady = opts.onChunkReady || null;
    this.reset();
  }

  StreamingChunker.prototype.reset = function () {
    this.buffer = new Float32Array(0);
    this.bufferStartStreamSec = 0;
    this.totalSamplesSeen = 0;
    this.silenceSec = 0;
    this.hasVoiceInWindow = false;
    this.chunkCounter = 0;
  };

  StreamingChunker.prototype.pushFrame = function (pcm16k, rmsDb, isVoice) {
    var next = new Float32Array(this.buffer.length + pcm16k.length);
    next.set(this.buffer, 0);
    next.set(pcm16k, this.buffer.length);
    this.buffer = next;
    this.totalSamplesSeen += pcm16k.length;

    var frameSec = pcm16k.length / SR_TARGET;
    if (isVoice) {
      this.hasVoiceInWindow = true;
      this.silenceSec = 0;
    } else {
      this.silenceSec += frameSec;
    }

    var bufferedSec = this.buffer.length / SR_TARGET;

    // Condition A: Natural speech pause commit (>=1.8s buffered with voice + >=0.36s silence)
    if (this.hasVoiceInWindow && bufferedSec >= this.minPauseCommitSec && this.silenceSec >= 0.36) {
      this._emitChunk(false);
      return;
    }

    // Condition B: Continuous speech reached windowSec -> emit with controlled overlap tail
    if (bufferedSec >= this.windowSec) {
      if (this.hasVoiceInWindow) {
        this._emitChunk(true);
      } else {
        // Pure silence window: discard keeping only 0.3s pre-roll so memory never grows
        var keepSamples = Math.floor(0.3 * SR_TARGET);
        var drop = Math.max(0, this.buffer.length - keepSamples);
        this.buffer = this.buffer.slice(drop);
        this.bufferStartStreamSec += drop / SR_TARGET;
      }
    }
  };

  StreamingChunker.prototype.flush = function () {
    if (this.hasVoiceInWindow && (this.buffer.length / SR_TARGET) >= 0.45) {
      this._emitChunk(false);
    }
    this.reset();
  };

  StreamingChunker.prototype._emitChunk = function (keepOverlap) {
    var chunkSamples = this.buffer.slice(0);
    var startSec = this.bufferStartStreamSec;
    var usedOverlap = this.chunkCounter === 0 ? 0 : this._prevCarryOverlapSec || 0;
    this.chunkCounter++;

    if (keepOverlap) {
      var ovlSamples = Math.min(this.buffer.length, Math.floor(this.overlapSec * SR_TARGET));
      var advance = this.buffer.length - ovlSamples;
      this.buffer = this.buffer.slice(advance);
      this.bufferStartStreamSec += advance / SR_TARGET;
      this._prevCarryOverlapSec = ovlSamples / SR_TARGET;
      this.hasVoiceInWindow = true;
    } else {
      this.bufferStartStreamSec += this.buffer.length / SR_TARGET;
      this.buffer = new Float32Array(0);
      this._prevCarryOverlapSec = 0;
      this.hasVoiceInWindow = false;
      this.silenceSec = 0;
    }

    if (typeof this.onChunkReady === "function") {
      this.onChunkReady({
        samples: chunkSamples,
        windowStartSec: Number(startSec.toFixed(2)),
        overlapSec: Number(usedOverlap.toFixed(2)),
        durationSec: Number((chunkSamples.length / SR_TARGET).toFixed(2)),
        chunkIndex: this.chunkCounter
      });
    }
  };

  /* -------- Overlap Word Reconciliation & Hallucination Filter -------- */
  var HALLUCINATION_PATTERNS = [
    /^\[.*\]$/,
    /^\(.*\)$/,
    /^subt[ií]tulos realizados por/i,
    /^amara\.org/i,
    /^gracias por ver/i,
    /^thank you for watching/i
  ];

  function isSilenceHallucination(text) {
    var t = String(text || "").trim();
    if (!t) return true;
    for (var i = 0; i < HALLUCINATION_PATTERNS.length; i++) {
      if (HALLUCINATION_PATTERNS[i].test(t)) return true;
    }
    return false;
  }

  function normToken(w) {
    return String(w || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  }

  function tokenSim(a, b) {
    var na = normToken(a), nb = normToken(b);
    if (!na || !nb) return 0;
    if (na === nb) return 1;
    if (na.length >= 5 && nb.length >= 5 && na.slice(0, 5) === nb.slice(0, 5)) return 0.85;
    return 0;
  }

  function reconcileOverlapWords(committedWords, incomingWords, windowStartSec, overlapSec) {
    if (!incomingWords || !incomingWords.length) return committedWords.slice();
    if (!committedWords || !committedWords.length || overlapSec <= 0.05) {
      return (committedWords || []).concat(incomingWords);
    }

    var overlapEndSec = windowStartSec + overlapSec;
    var tailStartIdx = Math.max(0, committedWords.length - 8);
    var tail = committedWords.slice(tailStartIdx);
    var head = incomingWords.slice(0, Math.min(8, incomingWords.length));

    var bestTailCut = -1;
    var bestHeadStart = -1;
    for (var len = Math.min(3, tail.length, head.length); len >= 1; len--) {
      for (var ti = tail.length - len; ti >= 0; ti--) {
        if (tail[ti].end < windowStartSec - 0.25) continue;
        if (len === 1 && normToken(tail[ti].word).length < 4) continue;
        for (var hi = 0; hi <= head.length - len; hi++) {
          if (head[hi].start > overlapEndSec + 0.35) continue;
          var maxDt = len >= 2 ? 0.85 : 0.55;
          if (Math.abs(tail[ti].start - head[hi].start) > maxDt) continue;
          var ok = true;
          for (var k = 0; k < len; k++) {
            if (tokenSim(tail[ti + k].word, head[hi + k].word) < 0.8) { ok = false; break; }
          }
          if (ok) {
            bestTailCut = tailStartIdx + ti;
            bestHeadStart = hi;
            break;
          }
        }
        if (bestHeadStart !== -1) break;
      }
      if (bestHeadStart !== -1) break;
    }

    if (bestHeadStart !== -1) {
      return committedWords.slice(0, bestTailCut).concat(incomingWords.slice(bestHeadStart));
    }

    var midTime = windowStartSec + overlapSec * 0.5;
    var keptPrev = committedWords.filter(function (w) { return (w.start + w.end) * 0.5 < midTime; });
    var keptNext = incomingWords.filter(function (w) { return (w.start + w.end) * 0.5 >= midTime; });
    return keptPrev.concat(keptNext);
  }

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.AudioProcessing = {
    SR_TARGET: SR_TARGET,
    decodeBlobToMono16k: decodeBlobToMono16k,
    computeWaveformAndVAD: computeWaveformAndVAD,
    encodeWav16Bit: encodeWav16Bit,
    StreamingChunker: StreamingChunker,
    reconcileOverlapWords: reconcileOverlapWords,
    isSilenceHallucination: isSilenceHallucination
  };
})(window);
/* ============================================================================
 * MODULE 03: Dedicated Web Worker Source (Whisper ONNX + OPUS-MT ONNX)
 * Runs @huggingface/transformers@3.8.1 off the main UI thread with WebGPU
 * auto-detection and WASM fallback. Never blocks UI rendering.
 * ============================================================================ */
(function (global) {
  "use strict";

  var WORKER_CODE = [
    "const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';",
    "let tfMod = null;",
    "let asrCache = {};",
    "let transCache = {};",
    "",
    "async function ensureTransformers() {",
    "  if (!tfMod) {",
    "    tfMod = await import(TRANSFORMERS_URL);",
    "    tfMod.env.allowLocalModels = false;",
    "  }",
    "  return tfMod;",
    "}",
    "",
    "async function detectDevice(pref) {",
    "  if (pref === 'wasm') return 'wasm';",
    "  try {",
    "    if (typeof navigator !== 'undefined' && navigator.gpu) {",
    "      const adapter = await navigator.gpu.requestAdapter();",
    "      if (adapter) return 'webgpu';",
    "    }",
    "  } catch (e) {}",
    "  return 'wasm';",
    "}",
    "",
    "async function getAsrPipeline(modelId, devicePref) {",
    "  const { pipeline } = await ensureTransformers();",
    "  const device = await detectDevice(devicePref);",
    "  const key = modelId + '::' + device;",
    "  if (!asrCache[key]) {",
    "    const isBase = modelId.indexOf('base') !== -1;",
    "    const dtype = device === 'webgpu'",
    "      ? { encoder_model: 'fp32', decoder_model_merged: 'q4' }",
    "      : { encoder_model: 'fp32', decoder_model_merged: isBase ? 'q4' : 'q8' };",
    "    self.postMessage({ type: 'status', stage: 'loading-asr', modelId, device });",
    "    asrCache[key] = await pipeline('automatic-speech-recognition', modelId, {",
    "      device,",
    "      dtype,",
    "      progress_callback: (p) => {",
    "        if (p && (p.status === 'progress' || p.status === 'done' || p.status === 'initiate')) {",
    "          self.postMessage({ type: 'progress', engine: 'asr', modelId, file: p.file || '', progress: p.progress || 0, status: p.status });",
    "        }",
    "      }",
    "    });",
    "    self.postMessage({ type: 'status', stage: 'asr-ready', modelId, device });",
    "  }",
    "  return { pipe: asrCache[key], device };",
    "}",
    "",
    "async function getTranslationPipeline(pairKey) {",
    "  const { pipeline } = await ensureTransformers();",
    "  const modelMap = {",
    "    'es-en': 'Xenova/opus-mt-es-en',",
    "    'en-es': 'Xenova/opus-mt-en-es'",
    "  };",
    "  const modelId = modelMap[pairKey];",
    "  if (!modelId) throw new Error('Par local ONNX no soportado para ' + pairKey + ' (usa proveedor REST/Cloud).');",
    "  if (!transCache[modelId]) {",
    "    self.postMessage({ type: 'status', stage: 'loading-mt', modelId });",
    "    transCache[modelId] = await pipeline('translation', modelId, {",
    "      dtype: 'q8',",
    "      progress_callback: (p) => {",
    "        if (p && (p.status === 'progress' || p.status === 'done')) {",
    "          self.postMessage({ type: 'progress', engine: 'mt', modelId, file: p.file || '', progress: p.progress || 0, status: p.status });",
    "        }",
    "      }",
    "    });",
    "    self.postMessage({ type: 'status', stage: 'mt-ready', modelId });",
    "  }",
    "  return transCache[modelId];",
    "}",
    "",
    "const LANG_MAP = { es: 'spanish', en: 'english', pt: 'portuguese', fr: 'french', de: 'german', it: 'italian' };",
    "",
    "self.onmessage = async (ev) => {",
    "  const msg = ev.data || {};",
    "  const reqId = msg.reqId;",
    "  try {",
    "    if (msg.cmd === 'preload-asr') {",
    "      const { device } = await getAsrPipeline(msg.modelId, msg.devicePref);",
    "      self.postMessage({ type: 'response', reqId, ok: true, result: { ready: true, device, modelId: msg.modelId } });",
    "    } else if (msg.cmd === 'transcribe') {",
    "      const t0 = performance.now();",
    "      const { pipe, device } = await getAsrPipeline(msg.modelId, msg.devicePref);",
    "      const opts = {",
    "        task: 'transcribe',",
    "        return_timestamps: 'word',",
    "        chunk_length_s: 28,",
    "        stride_length_s: 5",
    "      };",
    "      if (msg.language && msg.language !== 'auto') {",
    "        opts.language = LANG_MAP[msg.language] || msg.language;",
    "      }",
    "      const out = await pipe(msg.audio, opts);",
    "      const latencyMs = Math.round(performance.now() - t0);",
    "      self.postMessage({",
    "        type: 'response',",
    "        reqId,",
    "        ok: true,",
    "        result: {",
    "          text: out.text || '',",
    "          chunks: out.chunks || [],",
    "          latencyMs,",
    "          device,",
    "          modelId: msg.modelId",
    "        }",
    "      });",
    "    } else if (msg.cmd === 'translate-local') {",
    "      const t0 = performance.now();",
    "      const pipe = await getTranslationPipeline(msg.pairKey);",
    "      const out = await pipe(msg.text);",
    "      const translated = Array.isArray(out) && out[0] ? out[0].translation_text : '';",
    "      self.postMessage({",
    "        type: 'response',",
    "        reqId,",
    "        ok: true,",
    "        result: { translation: translated, latencyMs: Math.round(performance.now() - t0) }",
    "      });",
    "    }",
    "  } catch (err) {",
    "    self.postMessage({ type: 'response', reqId, ok: false, error: err && err.message ? err.message : String(err) });",
    "  }",
    "};"
  ].join("\n");

  function createInferenceWorker() {
    var blob = new Blob([WORKER_CODE], { type: "application/javascript" });
    var url = URL.createObjectURL(blob);
    return new Worker(url, { type: "module" });
  }

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.createInferenceWorker = createInferenceWorker;
})(window);
/* ============================================================================
 * MODULE 04: ASREngine
 * Pluggable Automatic Speech Recognition architecture supporting:
 *   1. whisper-tiny-local (onnx-community/whisper-tiny_timestamped · Word TS)
 *   2. whisper-base-local (onnx-community/whisper-base_timestamped · Word TS)
 *   3. webspeech-continuous (Browser Native Continuous · Segment TS only)
 *   4. cloud-whisper-byok (Groq whisper-large-v3-turbo / OpenAI whisper-1 · Word TS)
 * Never invents word-level timestamps when a provider only outputs segment bounds.
 * ============================================================================ */
(function (global) {
  "use strict";

  var PROVIDERS = {
    "whisper-tiny-local": {
      id: "whisper-tiny-local",
      modelId: "onnx-community/whisper-tiny_timestamped",
      labelEs: "Whisper Tiny ONNX (Local WebGPU/WASM · Rápido + Timestamps Palabra)",
      labelEn: "Whisper Tiny ONNX (Local WebGPU/WASM · Fast + Word Timestamps)",
      supportsWordTimestamps: true,
      supportsFileTranscription: true,
      local: true
    },
    "whisper-base-local": {
      id: "whisper-base-local",
      modelId: "onnx-community/whisper-base_timestamped",
      labelEs: "Whisper Base ONNX (Local WebGPU/WASM · Alta Precisión + Timestamps Palabra)",
      labelEn: "Whisper Base ONNX (Local WebGPU/WASM · High Accuracy + Word Timestamps)",
      supportsWordTimestamps: true,
      supportsFileTranscription: true,
      local: true
    },
    "webspeech-continuous": {
      id: "webspeech-continuous",
      modelId: "browser-webspeech",
      labelEs: "Web Speech Continua (Nativo Navegador · Solo en Vivo · Sin Timestamps por Palabra)",
      labelEn: "Continuous Web Speech (Browser Native · Live Only · Segment Timestamps Only)",
      supportsWordTimestamps: false,
      supportsFileTranscription: false,
      local: false
    },
    "cloud-whisper-byok": {
      id: "cloud-whisper-byok",
      modelId: "whisper-large-v3-turbo",
      labelEs: "Cloud Whisper API (Groq / OpenAI BYOK · Ultra Rápido + Timestamps Palabra)",
      labelEn: "Cloud Whisper API (Groq / OpenAI BYOK · Ultra Fast + Word Timestamps)",
      supportsWordTimestamps: true,
      supportsFileTranscription: true,
      local: false
    }
  };

  function ASREngine(opts) {
    opts = opts || {};
    this.providerId = "whisper-tiny-local";
    this.devicePref = "auto";
    this.activeDevice = "wasm";
    this.worker = null;
    this._reqSeq = 0;
    this._pending = {};
    this.onProgress = opts.onProgress || null;
    this.onStatus = opts.onStatus || null;
    this._webSpeechRec = null;
    this._webSpeechActive = false;
  }

  ASREngine.PROVIDERS = PROVIDERS;

  ASREngine.prototype._ensureWorker = function () {
    if (this.worker) return this.worker;
    var self = this;
    this.worker = global.CaptionsModules.createInferenceWorker();
    this.worker.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.type === "progress" && typeof self.onProgress === "function") {
        self.onProgress(d);
      } else if (d.type === "status" && typeof self.onStatus === "function") {
        if (d.device) self.activeDevice = d.device;
        self.onStatus(d);
      } else if (d.type === "response" && d.reqId && self._pending[d.reqId]) {
        var cb = self._pending[d.reqId];
        delete self._pending[d.reqId];
        if (d.ok) cb.resolve(d.result);
        else cb.reject(new Error(d.error || "Error en Worker ASR"));
      }
    };
    return this.worker;
  };

  ASREngine.prototype.callWorker = function (payload, transferList) {
    var worker = this._ensureWorker();
    var reqId = "req_" + (++this._reqSeq);
    var self = this;
    return new Promise(function (resolve, reject) {
      self._pending[reqId] = { resolve: resolve, reject: reject };
      payload.reqId = reqId;
      worker.postMessage(payload, transferList || []);
    });
  };

  ASREngine.prototype.preloadLocalModel = async function (providerId) {
    var pid = providerId || this.providerId;
    var meta = PROVIDERS[pid];
    if (!meta || !meta.local) return { ready: true, providerId: pid };
    var res = await this.callWorker({
      cmd: "preload-asr",
      modelId: meta.modelId,
      devicePref: this.devicePref
    });
    this.activeDevice = res.device || this.activeDevice;
    return res;
  };

  ASREngine.prototype.detectTextLanguage = function (text, fallbackLang) {
    var s = " " + String(text || "").toLowerCase() + " ";
    var esHits = (s.match(/\b(el|la|los|las|de|que|en|con|para|por|una|esta|este|como|pero|más|también|voz|video)\b/g) || []).length +
                 (/[áéíóúñ¿¡]/i.test(s) ? 2 : 0);
    var enHits = (s.match(/\b(the|and|to|of|in|for|with|this|that|from|voice|audio|welcome|time|word)\b/g) || []).length;
    if (esHits > enHits) return "es";
    if (enHits > esHits) return "en";
    return fallbackLang && fallbackLang !== "auto" ? fallbackLang : "es";
  };

  ASREngine.prototype.transcribeAudioSamples = async function (samples16k, options) {
    options = options || {};
    var pid = options.providerId || this.providerId;
    var lang = options.language || "es";
    var offsetSec = Number(options.offsetSec) || 0;
    var meta = PROVIDERS[pid] || PROVIDERS["whisper-tiny-local"];

    if (pid === "webspeech-continuous") {
      throw new Error("Web Speech API solo soporta dictado/micrófono en vivo, no archivos de video/audio. Cambia el motor a Whisper ONNX Local o Cloud Whisper.");
    }

    if (pid === "cloud-whisper-byok") {
      return await this._transcribeViaCloudApi(samples16k, lang, offsetSec, options.cloudConfig || {});
    }

    // Local Whisper ONNX inside Web Worker
    var copy = new Float32Array(samples16k);
    var raw = await this.callWorker({
      cmd: "transcribe",
      modelId: meta.modelId,
      devicePref: this.devicePref,
      language: lang,
      audio: copy
    }, [copy.buffer]);

    this.activeDevice = raw.device || this.activeDevice;
    var words = [];
    var chunks = Array.isArray(raw.chunks) ? raw.chunks : [];
    for (var i = 0; i < chunks.length; i++) {
      var c = chunks[i];
      var wTxt = String(c.text || "").trim();
      if (!wTxt) continue;
      var ts0 = (c.timestamp && typeof c.timestamp[0] === "number") ? c.timestamp[0] : 0;
      var ts1 = (c.timestamp && typeof c.timestamp[1] === "number") ? c.timestamp[1] : (ts0 + 0.24);
      if (ts1 <= ts0) ts1 = ts0 + 0.12;
      words.push({
        word: wTxt,
        start: Number((offsetSec + ts0).toFixed(2)),
        end: Number((offsetSec + ts1).toFixed(2))
      });
    }

    var fullText = String(raw.text || "").trim();
    var detectedLang = this.detectTextLanguage(fullText, lang);
    var startBound = words.length ? words[0].start : offsetSec;
    var endBound = words.length ? words[words.length - 1].end : Number((offsetSec + samples16k.length / 16000).toFixed(2));

    return {
      text: fullText,
      start: startBound,
      end: endBound,
      language: detectedLang,
      confidence: null,
      hasWordTimestamps: words.length > 0,
      words: words,
      latencyMs: raw.latencyMs,
      providerId: pid,
      device: raw.device || "wasm"
    };
  };

  ASREngine.prototype._transcribeViaCloudApi = async function (samples16k, lang, offsetSec, cfg) {
    var apiKey = String(cfg.apiKey || "").trim();
    if (!apiKey) {
      throw new Error("Configura tu API Key de Groq u OpenAI en Ajustes de Motores (o usa Whisper ONNX Local gratis sin clave).");
    }
    var endpoint = cfg.endpoint || (apiKey.indexOf("gsk_") === 0
      ? "https://api.groq.com/openai/v1/audio/transcriptions"
      : "https://api.openai.com/v1/audio/transcriptions");
    var modelName = cfg.model || (endpoint.indexOf("groq.com") !== -1 ? "whisper-large-v3-turbo" : "whisper-1");

    var wavBlob = global.CaptionsModules.AudioProcessing.encodeWav16Bit(samples16k);
    var fd = new FormData();
    fd.append("file", wavBlob, "chunk.wav");
    fd.append("model", modelName);
    fd.append("response_format", "verbose_json");
    fd.append("timestamp_granularities[]", "word");
    fd.append("timestamp_granularities[]", "segment");
    if (lang && lang !== "auto") fd.append("language", lang);

    var t0 = performance.now();
    var resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey },
      body: fd
    });
    if (!resp.ok) {
      var errTxt = await resp.text().catch(function () { return ""; });
      throw new Error("Error Cloud ASR (" + resp.status + "): " + (errTxt.slice(0, 120) || "Verifica tu API Key."));
    }
    var data = await resp.json();
    var latencyMs = Math.round(performance.now() - t0);

    var words = [];
    if (Array.isArray(data.words)) {
      for (var i = 0; i < data.words.length; i++) {
        var w = data.words[i];
        var wt = String(w.word || "").trim();
        if (!wt) continue;
        words.push({
          word: wt,
          start: Number((offsetSec + (Number(w.start) || 0)).toFixed(2)),
          end: Number((offsetSec + Math.max((Number(w.start) || 0) + 0.08, Number(w.end) || 0)).toFixed(2))
        });
      }
    }

    var avgConf = null;
    if (Array.isArray(data.segments) && data.segments.length && typeof data.segments[0].avg_logprob === "number") {
      avgConf = Number(Math.min(0.99, Math.max(0.1, Math.exp(data.segments[0].avg_logprob))).toFixed(2));
    }

    return {
      text: String(data.text || "").trim(),
      start: words.length ? words[0].start : offsetSec,
      end: words.length ? words[words.length - 1].end : Number((offsetSec + samples16k.length / 16000).toFixed(2)),
      language: data.language ? String(data.language).slice(0, 2).toLowerCase() : this.detectTextLanguage(data.text, lang),
      confidence: avgConf,
      hasWordTimestamps: words.length > 0,
      words: words,
      latencyMs: latencyMs,
      providerId: "cloud-whisper-byok",
      device: "cloud"
    };
  };

  /* Continuous Web Speech API Streamer (Live Mic fallback for ultra-light devices) */
  ASREngine.prototype.startContinuousWebSpeech = function (langCode, callbacks) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) throw new Error("Este navegador no soporta Web Speech API nativa. Usa Whisper ONNX Local.");
    this.stopContinuousWebSpeech();

    var rec = new SR();
    var bcpMap = { es: "es-MX", en: "en-US", pt: "pt-BR", fr: "fr-FR", de: "de-DE", it: "it-IT" };
    rec.lang = bcpMap[langCode] || "es-MX";
    rec.continuous = true;
    rec.interimResults = true;
    this._webSpeechRec = rec;
    this._webSpeechActive = true;
    var sessionStartMs = performance.now();
    var segOpenSec = 0;
    var self = this;

    rec.onresult = function (ev) {
      var interim = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var r = ev.results[i];
        var txt = String(r[0].transcript || "").trim();
        var nowSec = Number(((performance.now() - sessionStartMs) / 1000).toFixed(2));
        if (r.isFinal) {
          var sStart = segOpenSec > 0 ? segOpenSec : Math.max(0, Number((nowSec - Math.max(0.8, txt.split(/\s+/).length * 0.34)).toFixed(2)));
          segOpenSec = 0;
          if (callbacks && typeof callbacks.onFinalSegment === "function") {
            callbacks.onFinalSegment({
              text: txt,
              start: sStart,
              end: Math.max(sStart + 0.3, nowSec),
              language: langCode === "auto" ? self.detectTextLanguage(txt, "es") : langCode,
              confidence: typeof r[0].confidence === "number" && r[0].confidence > 0 ? Number(r[0].confidence.toFixed(2)) : null,
              hasWordTimestamps: false, // Honest: Web Speech API never gives word timestamps
              words: [],
              latencyMs: 120,
              providerId: "webspeech-continuous"
            });
          }
        } else {
          if (!segOpenSec) segOpenSec = nowSec;
          interim += (interim ? " " : "") + txt;
        }
      }
      if (interim && callbacks && typeof callbacks.onInterim === "function") {
        callbacks.onInterim(interim);
      }
    };

    rec.onerror = function (ev) {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        self._webSpeechActive = false;
        if (callbacks && callbacks.onError) callbacks.onError(new Error("Permiso de micrófono denegado para Web Speech."));
      }
    };

    rec.onend = function () {
      if (self._webSpeechActive) {
        try { rec.start(); } catch (e) {}
      }
    };

    rec.start();
  };

  ASREngine.prototype.stopContinuousWebSpeech = function () {
    this._webSpeechActive = false;
    if (this._webSpeechRec) {
      try { this._webSpeechRec.onend = null; this._webSpeechRec.stop(); } catch (e) {}
      this._webSpeechRec = null;
    }
  };

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.ASREngine = ASREngine;
})(window);
/* ============================================================================
 * MODULE 05: TranslationEngine
 * Independent real dynamic translation engine (zero demo translation arrays!):
 *   1. mymemory-rest (Instant HTTPS CORS Multilingual ES/EN/PT/FR/DE/IT)
 *   2. local-opus-onnx (100% Local Neural MarianMT ONNX in Web Worker: ES<->EN)
 *   3. chrome-native-ai (Chromium Built-in On-Device Translator API)
 *   4. cloud-llm-byok (Context-Aware OpenAI / Groq LLM Translation BYOK)
 * Features rolling context preservation, LRU deduplication cache & error handling.
 * ============================================================================ */
(function (global) {
  "use strict";

  var PROVIDERS = {
    "mymemory-rest": {
      id: "mymemory-rest",
      labelEs: "Traducción REST Instantánea (Multilingüe ES/EN/PT/FR/DE/IT · Sin Espera)",
      labelEn: "Instant REST Translation (Multilingual ES/EN/PT/FR/DE/IT · Zero Wait)"
    },
    "local-opus-onnx": {
      id: "local-opus-onnx",
      labelEs: "Neuronal Local OPUS-MT ONNX (100% Privado en Navegador · ES ⇄ EN)",
      labelEn: "Local Neural OPUS-MT ONNX (100% Private In-Browser · ES ⇄ EN)"
    },
    "chrome-native-ai": {
      id: "chrome-native-ai",
      labelEs: "Chrome On-Device Translator API (IA Nativa del Navegador)",
      labelEn: "Chrome On-Device Translator API (Browser Built-in AI)"
    },
    "cloud-llm-byok": {
      id: "cloud-llm-byok",
      labelEs: "Cloud IA Contextual (Groq / OpenAI BYOK · Conserva Contexto)",
      labelEn: "Context-Aware Cloud LLM (Groq / OpenAI BYOK)"
    }
  };

  function TranslationEngine(asrEngineRef) {
    this.asrEngineRef = asrEngineRef;
    this.providerId = "mymemory-rest";
    this.cache = new Map();
    this.maxCacheEntries = 260;
    this.contextWindow = []; // stores up to 3 recent { src, dst } pairs
  }

  TranslationEngine.PROVIDERS = PROVIDERS;

  TranslationEngine.prototype.detectLanguage = function (text, hintLang) {
    if (hintLang && hintLang !== "auto") return hintLang;
    return this.asrEngineRef.detectTextLanguage(text, "es");
  };

  TranslationEngine.prototype.resetContext = function () {
    this.contextWindow = [];
  };

  TranslationEngine.prototype._rememberCache = function (key, value) {
    if (this.cache.size >= this.maxCacheEntries) {
      var firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  };

  TranslationEngine.prototype.translateFragment = async function (text, opts) {
    opts = opts || {};
    var clean = String(text || "").trim();
    if (!clean) return { translation: "", sourceLang: opts.sourceLang || "es", targetLang: opts.targetLang || "en", cached: true, latencyMs: 0 };

    var srcLang = this.detectLanguage(clean, opts.sourceLang || "auto");
    var tgtLang = opts.targetLang || (srcLang === "es" ? "en" : "es");
    if (srcLang === tgtLang) {
      return { translation: clean, sourceLang: srcLang, targetLang: tgtLang, cached: true, latencyMs: 0 };
    }

    var pid = opts.providerId || this.providerId;
    var cacheKey = pid + "|" + srcLang + "->" + tgtLang + "|" + clean.toLowerCase();
    if (this.cache.has(cacheKey)) {
      return {
        translation: this.cache.get(cacheKey),
        sourceLang: srcLang,
        targetLang: tgtLang,
        cached: true,
        latencyMs: 0,
        providerId: pid
      };
    }

    var t0 = performance.now();
    var translated = "";

    if (pid === "local-opus-onnx") {
      var pairKey = srcLang + "-" + tgtLang;
      if (pairKey !== "es-en" && pairKey !== "en-es") {
        // Fallback transparently to REST for non ES<->EN pairs while notifying
        translated = await this._translateMyMemory(clean, srcLang, tgtLang);
      } else {
        var wRes = await this.asrEngineRef.callWorker({
          cmd: "translate-local",
          pairKey: pairKey,
          text: clean
        });
        translated = String(wRes.translation || "").trim();
      }
    } else if (pid === "chrome-native-ai") {
      translated = await this._translateChromeNative(clean, srcLang, tgtLang);
    } else if (pid === "cloud-llm-byok") {
      translated = await this._translateCloudLlm(clean, srcLang, tgtLang, opts.cloudConfig || {});
    } else {
      try {
        translated = await this._translateMyMemory(clean, srcLang, tgtLang);
      } catch (restErr) {
        // Automatic resilient fallback to local ONNX if offline and ES<->EN
        var pk = srcLang + "-" + tgtLang;
        if (pk === "es-en" || pk === "en-es") {
          var localOut = await this.asrEngineRef.callWorker({ cmd: "translate-local", pairKey: pk, text: clean });
          translated = String(localOut.translation || "").trim();
        } else {
          throw restErr;
        }
      }
    }

    var latencyMs = Math.round(performance.now() - t0);
    if (translated) {
      this._rememberCache(cacheKey, translated);
      this.contextWindow.push({ src: clean, dst: translated });
      if (this.contextWindow.length > 3) this.contextWindow.shift();
    }

    return {
      translation: translated,
      sourceLang: srcLang,
      targetLang: tgtLang,
      cached: false,
      latencyMs: latencyMs,
      providerId: pid
    };
  };

  TranslationEngine.prototype._translateMyMemory = async function (text, srcLang, tgtLang) {
    var url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text) + "&langpair=" + encodeURIComponent(srcLang + "|" + tgtLang);
    var resp = await fetch(url);
    if (!resp.ok) throw new Error("Servicio REST de traducción respondió HTTP " + resp.status);
    var data = await resp.json();
    if (data && data.quotaFinished) throw new Error("Cuota diaria gratuita REST agotada; cambia a OPUS-MT Local ONNX.");
    var out = data && data.responseData && data.responseData.translatedText ? String(data.responseData.translatedText).trim() : "";
    if (!out) throw new Error("Traducción vacía devuelta por proveedor REST.");
    return out;
  };

  TranslationEngine.prototype._translateChromeNative = async function (text, srcLang, tgtLang) {
    var TranslatorApi = global.Translator || (global.ai && global.ai.translator);
    if (!TranslatorApi || typeof TranslatorApi.create !== "function") {
      throw new Error("Chrome On-Device Translator API no está habilitada en este navegador; selecciona OPUS-MT Local o REST.");
    }
    var translator = await TranslatorApi.create({ sourceLanguage: srcLang, targetLanguage: tgtLang });
    var res = await translator.translate(text);
    return String(res || "").trim();
  };

  TranslationEngine.prototype._translateCloudLlm = async function (text, srcLang, tgtLang, cfg) {
    var apiKey = String(cfg.apiKey || "").trim();
    if (!apiKey) throw new Error("Ingresa tu API Key (Groq u OpenAI) en Ajustes para usar Traducción Cloud Contextual.");
    var endpoint = apiKey.indexOf("gsk_") === 0
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    var model = endpoint.indexOf("groq.com") !== -1 ? "llama-3.1-8b-instant" : "gpt-4o-mini";

    var ctxLines = this.contextWindow.map(function (c) { return c.src + " => " + c.dst; }).join("\n");
    var sysPrompt = "You are a precise real-time subtitle translator from " + srcLang + " to " + tgtLang +
      ". Output ONLY the translated subtitle text with no quotes or explanations." +
      (ctxLines ? "\nRecent subtitle context:\n" + ctxLines : "");

    var resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: model,
        temperature: 0.1,
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: text }
        ]
      })
    });
    if (!resp.ok) throw new Error("Error Cloud Translation HTTP " + resp.status);
    var data = await resp.json();
    return String((data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "").trim();
  };

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.TranslationEngine = TranslationEngine;
})(window);
/* ============================================================================
 * MODULE 06: SubtitleRenderer
 * Renders captions onto HTML5 Canvas (for preview & burned-in video rendering)
 * and live DOM overlay, respecting true word-timestamp provenance and wrapping
 * secondary translations cleanly within frame margins.
 * ============================================================================ */
(function (global) {
  "use strict";

  var PRESETS = {
    hormozi_impact: {
      label: "Hormozi Impact (9:16 Viral)",
      fontSize: 66,
      primaryColor: "#FFFFFF",
      highlightColor: "#FACC15",
      outlineColor: "#000000",
      outlineWidth: 4,
      marginV: 16,
      uppercase: true,
      wordHighlight: true,
      bgAlpha: 0.22
    },
    tiktok_neon: {
      label: "TikTok Cian Neón",
      fontSize: 62,
      primaryColor: "#F8FAFC",
      highlightColor: "#22D3EE",
      outlineColor: "#060913",
      outlineWidth: 4,
      marginV: 18,
      uppercase: true,
      wordHighlight: true,
      bgAlpha: 0.48
    },
    cinema_minimal: {
      label: "Cine Clásico Minimal",
      fontSize: 48,
      primaryColor: "#F8FAFC",
      highlightColor: "#FBBF24",
      outlineColor: "#111827",
      outlineWidth: 2,
      marginV: 10,
      uppercase: false,
      wordHighlight: false,
      bgAlpha: 0.58
    },
    podcast_clean: {
      label: "Podcast B2B / LinkedIn",
      fontSize: 54,
      primaryColor: "#FFFFFF",
      highlightColor: "#34D399",
      outlineColor: "#0F172A",
      outlineWidth: 3,
      marginV: 15,
      uppercase: false,
      wordHighlight: true,
      bgAlpha: 0.72
    },
    bilingual_pro: {
      label: "Doble Línea Bilingüe ES/EN",
      fontSize: 52,
      primaryColor: "#FFFFFF",
      highlightColor: "#F59E0B",
      outlineColor: "#000000",
      outlineWidth: 3,
      marginV: 15,
      uppercase: false,
      wordHighlight: true,
      bgAlpha: 0.68
    }
  };

  function wrapPlainLines(ctx, text, maxW) {
    var words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var lines = [];
    var cur = words[0];
    for (var i = 1; i < words.length; i++) {
      var cand = cur + " " + words[i];
      if (ctx.measureText(cand).width > maxW) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = cand;
      }
    }
    lines.push(cur);
    return lines;
  }

  function paintCaptionsOnCanvas(ctx, w, h, t, activeSeg, style) {
    if (!activeSeg) return;
    var fontPx = Math.max(18, Math.round((style.fontSize / 1080) * Math.max(w, 540)));
    ctx.save();
    ctx.font = "800 " + fontPx + "px system-ui, -apple-system, sans-serif";
    ctx.textBaseline = "middle";

    var hasRealWords = Boolean(activeSeg.words && activeSeg.words.length > 0 && activeSeg.hasWordTimestamps !== false);
    var words = hasRealWords
      ? activeSeg.words
      : String(activeSeg.text || "").split(/\s+/).filter(Boolean).map(function (tok) {
          return { word: tok, start: activeSeg.start, end: activeSeg.end };
        });

    var tokens = words.map(function (wObj, idx) {
      var nextStart = (idx + 1 < words.length) ? words[idx + 1].start : (activeSeg.end + 0.05);
      var isAct = hasRealWords && style.wordHighlight && ((t >= wObj.start && t < nextStart) || (idx === 0 && t < wObj.end));
      var txt = style.uppercase ? String(wObj.word).toUpperCase() : String(wObj.word);
      return { text: txt, active: isAct, width: ctx.measureText(txt).width };
    });

    var spaceW = ctx.measureText(" ").width;
    var maxLineW = w * 0.86;
    var lines = [];
    var curLine = [];
    var curW = 0;

    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      var addW = (curLine.length ? spaceW : 0) + tk.width;
      if (curLine.length && (curW + addW > maxLineW)) {
        lines.push({ items: curLine, width: curW });
        curLine = [tk];
        curW = tk.width;
      } else {
        curLine.push(tk);
        curW += addW;
      }
    }
    if (curLine.length) lines.push({ items: curLine, width: curW });

    var subPx = Math.max(14, Math.round(fontPx * 0.66));
    ctx.font = "600 " + subPx + "px system-ui, sans-serif";
    var transLines = activeSeg.translation ? wrapPlainLines(ctx, activeSeg.translation, maxLineW) : [];

    ctx.font = "800 " + fontPx + "px system-ui, -apple-system, sans-serif";
    var lineH = fontPx * 1.26;
    var transH = transLines.length * (subPx * 1.28);
    var baseBottomY = h - (h * (style.marginV / 100)) - transH;
    var blockTopY = baseBottomY - (lines.length * lineH);

    if (style.bgAlpha > 0.05) {
      var widest = lines.reduce(function (m, ln) { return Math.max(m, ln.width); }, 0);
      ctx.font = "600 " + subPx + "px system-ui, sans-serif";
      for (var tl = 0; tl < transLines.length; tl++) {
        widest = Math.max(widest, ctx.measureText(transLines[tl]).width);
      }
      ctx.fillStyle = "rgba(9, 11, 16, " + style.bgAlpha + ")";
      var padX = 16, padY = 10;
      ctx.fillRect((w - widest) / 2 - padX, blockTopY - padY, widest + padX * 2, lines.length * lineH + transH + padY * 1.6);
    }

    ctx.font = "800 " + fontPx + "px system-ui, -apple-system, sans-serif";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(2, style.outlineWidth * 1.35);
    ctx.strokeStyle = style.outlineColor;

    for (var r = 0; r < lines.length; r++) {
      var lnObj = lines[r];
      var xCursor = (w - lnObj.width) / 2;
      var yPos = blockTopY + r * lineH + lineH * 0.46;
      for (var c = 0; c < lnObj.items.length; c++) {
        var item = lnObj.items[c];
        ctx.strokeText(item.text, xCursor, yPos);
        ctx.fillStyle = item.active ? style.highlightColor : style.primaryColor;
        ctx.fillText(item.text, xCursor, yPos);
        xCursor += item.width + spaceW;
      }
    }

    if (transLines.length) {
      ctx.font = "600 " + subPx + "px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      for (var ti = 0; ti < transLines.length; ti++) {
        var ty = baseBottomY + (ti + 0.55) * (subPx * 1.28);
        ctx.strokeText(transLines[ti], w / 2, ty);
        ctx.fillStyle = "#22d3ee";
        ctx.fillText(transLines[ti], w / 2, ty);
      }
    }
    ctx.restore();
  }

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.SubtitleRenderer = {
    PRESETS: PRESETS,
    paintCaptionsOnCanvas: paintCaptionsOnCanvas
  };
})(window);

/* ============================================================================
 * MODULE 07: ExportEngine (PKZIP CRC32 + SRT, VTT, ASS, CapCut, PowerDirector, TXT, JSON)
 * ============================================================================ */
(function (global) {
  "use strict";

  var crcTable = (function () {
    var c, table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 0xFF];
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZipBlob(filesList) {
    var localParts = [], centralParts = [], offset = 0;
    var enc = new TextEncoder();
    for (var i = 0; i < filesList.length; i++) {
      var item = filesList[i];
      var nameBytes = enc.encode(item.name);
      var dataBytes = (item.bytes instanceof Uint8Array) ? item.bytes : enc.encode(String(item.content || ""));
      var crc = crc32(dataBytes);
      var size = dataBytes.length;

      var localHdr = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(localHdr.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x599B, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHdr.set(nameBytes, 30);
      localParts.push(localHdr, dataBytes);

      var centHdr = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(centHdr.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x599B, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      centHdr.set(nameBytes, 46);
      centralParts.push(centHdr);
      offset += localHdr.length + dataBytes.length;
    }

    var centralSize = centralParts.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, filesList.length, true);
    ev.setUint16(10, filesList.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    return new Blob(localParts.concat(centralParts, [eocd]), { type: "application/zip" });
  }

  function pad2(n) { return String(n).padStart(2, "0"); }
  function pad3(n) { return String(n).padStart(3, "0"); }

  function formatSrtTime(sec) {
    var msTotal = Math.max(0, Math.round(sec * 1000));
    var hrs = Math.floor(msTotal / 3600000);
    var rem = msTotal % 3600000;
    var mins = Math.floor(rem / 60000);
    rem = rem % 60000;
    var secs = Math.floor(rem / 1000);
    var ms = rem % 1000;
    return pad2(hrs) + ":" + pad2(mins) + ":" + pad2(secs) + "," + pad3(ms);
  }
  function formatVttTime(sec) { return formatSrtTime(sec).replace(",", "."); }
  function formatAssTime(sec) {
    var csTotal = Math.max(0, Math.round(sec * 100));
    var hrs = Math.floor(csTotal / 360000);
    var rem = csTotal % 360000;
    var mins = Math.floor(rem / 6000);
    rem = rem % 6000;
    return hrs + ":" + pad2(mins) + ":" + pad2(Math.floor(rem / 100)) + "." + pad2(rem % 100);
  }
  function formatSmpte30(sec) {
    var totalFrames = Math.max(0, Math.round(sec * 30));
    var ff = totalFrames % 30;
    var sTot = Math.floor(totalFrames / 30);
    return pad2(Math.floor(sTot / 3600)) + ":" + pad2(Math.floor((sTot % 3600) / 60)) + ":" + pad2(sTot % 60) + ":" + pad2(ff);
  }
  function hexToAssBgr(hex) {
    var clean = String(hex || "#FFFFFF").replace("#", "");
    if (clean.length !== 6) clean = "FFFFFF";
    return "&H00" + clean.slice(4, 6).toUpperCase() + clean.slice(2, 4).toUpperCase() + clean.slice(0, 2).toUpperCase();
  }

  function normalizeSegments(segments, minGapSec) {
    var gap = minGapSec || 0;
    var copy = (segments || []).slice().sort(function (a, b) { return a.start - b.start; });
    var out = [], prevEnd = 0;
    for (var i = 0; i < copy.length; i++) {
      var s = Math.max(Number(copy[i].start) || 0, i === 0 ? 0 : prevEnd + gap);
      var e = Math.max(Number(copy[i].end) || (s + 0.4), s + 0.12);
      out.push({
        id: i + 1,
        start: Number(s.toFixed(3)),
        end: Number(e.toFixed(3)),
        text: String(copy[i].text || "").trim(),
        translation: String(copy[i].translation || "").trim(),
        hasWordTimestamps: copy[i].hasWordTimestamps !== false && Array.isArray(copy[i].words) && copy[i].words.length > 0,
        words: Array.isArray(copy[i].words) ? copy[i].words : []
      });
      prevEnd = e;
    }
    return out;
  }

  function applyCase(txt, style) {
    return style && style.uppercase ? String(txt).toUpperCase() : String(txt);
  }

  function buildSrt(segments, style, useCrlf, minGapSec) {
    var norm = normalizeSegments(segments, minGapSec || 0);
    var nl = useCrlf ? "\r\n" : "\n";
    return norm.map(function (seg) {
      var line = applyCase(seg.text, style);
      if (seg.translation) line += nl + seg.translation;
      return seg.id + nl + formatSrtTime(seg.start) + " --> " + formatSrtTime(seg.end) + nl + line;
    }).join(nl + nl) + nl;
  }

  function buildVtt(segments, style) {
    var norm = normalizeSegments(segments, 0);
    var lines = [
      "WEBVTT",
      "Kind: captions",
      "",
      "STYLE",
      "::cue { color: " + (style ? style.primaryColor : "#FFFFFF") + "; background-color: rgba(9,11,16,0.72); }",
      "::cue(c.active) { color: " + (style ? style.highlightColor : "#FACC15") + "; font-weight: bold; }",
      ""
    ];
    for (var i = 0; i < norm.length; i++) {
      var seg = norm[i];
      lines.push(String(seg.id));
      lines.push(formatVttTime(seg.start) + " --> " + formatVttTime(seg.end) + " line:82% position:50% align:center");
      if (seg.hasWordTimestamps && seg.words.length > 0) {
        var wParts = seg.words.map(function (w, j) {
          var wt = applyCase(w.word, style);
          return j === 0 ? "<c.active>" + wt + "</c>" : "<" + formatVttTime(w.start) + "><c.active>" + wt + "</c>";
        });
        lines.push(wParts.join(" "));
      } else {
        lines.push(applyCase(seg.text, style));
      }
      if (seg.translation) lines.push(seg.translation);
      lines.push("");
    }
    return lines.join("\n");
  }

  function buildAss(segments, style, resX, resY) {
    var norm = normalizeSegments(segments, 0);
    var pCol = hexToAssBgr(style.primaryColor);
    var hCol = hexToAssBgr(style.highlightColor);
    var oCol = hexToAssBgr(style.outlineColor);
    var header = [
      "[Script Info]",
      "Title: Captions Live & Video Studio Export",
      "ScriptType: v4.00+",
      "WrapStyle: 0",
      "ScaledBorderAndShadow: yes",
      "PlayResX: " + (resX || 1080),
      "PlayResY: " + (resY || 1920),
      "",
      "[V4+ Styles]",
      "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
      "Style: Default,DejaVu Sans," + style.fontSize + "," + pCol + "," + hCol + "," + oCol + ",&H80000000,-1,0,0,0,100,100,0,0,1," + style.outlineWidth + ",2,2,60,60," + style.marginV + ",1",
      "",
      "[Events]",
      "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
    ];

    for (var i = 0; i < norm.length; i++) {
      var seg = norm[i];
      if (style.wordHighlight && seg.hasWordTimestamps && seg.words.length > 0) {
        for (var a = 0; a < seg.words.length; a++) {
          var evStart = a === 0 ? seg.start : seg.words[a].start;
          var evEnd = (a + 1 < seg.words.length) ? seg.words[a + 1].start : seg.end;
          if (evEnd <= evStart) evEnd = evStart + 0.06;
          var cs = Math.max(1, Math.round((evEnd - evStart) * 100));
          var parts = [];
          for (var k = 0; k < seg.words.length; k++) {
            var safeW = applyCase(seg.words[k].word, style).replace(/[\\{}]/g, "");
            if (k === a) {
              parts.push("{\\kf" + cs + "\\c" + hCol + "\\fscx106\\fscy106}" + safeW + "{\\c" + pCol + "\\fscx100\\fscy100}");
            } else {
              parts.push(safeW);
            }
          }
          var txtLine = parts.join(" ");
          if (seg.translation) txtLine += "\\N" + seg.translation.replace(/[\\{}]/g, "");
          header.push("Dialogue: 0," + formatAssTime(evStart) + "," + formatAssTime(evEnd) + ",Default,,0,0,0,," + txtLine);
        }
      } else {
        var cleanTxt = applyCase(seg.text, style).replace(/[\\{}]/g, "");
        if (seg.translation) cleanTxt += "\\N" + seg.translation.replace(/[\\{}]/g, "");
        header.push("Dialogue: 0," + formatAssTime(seg.start) + "," + formatAssTime(seg.end) + ",Default,,0,0,0,," + cleanTxt);
      }
    }
    return header.join("\n") + "\n";
  }

  function buildCapCutDraftJson(segments, style, resX, resY) {
    var norm = normalizeSegments(segments, 0.01);
    var totalUs = Math.round((norm.length ? norm[norm.length - 1].end : 1) * 1000000);
    var texts = [], trackSegs = [];
    for (var i = 0; i < norm.length; i++) {
      var seg = norm[i];
      var matId = "MAT-" + (1000 + i);
      var segId = "SEG-" + (2000 + i);
      var startUs = Math.round(seg.start * 1000000);
      var durUs = Math.max(80000, Math.round((seg.end - seg.start) * 1000000));
      texts.push({
        id: matId,
        type: "subtitle",
        content: applyCase(seg.text, style),
        font_size: Number((style.fontSize / 5).toFixed(1)),
        text_color: style.highlightColor,
        border_color: style.outlineColor,
        has_word_timestamps: seg.hasWordTimestamps,
        words: seg.hasWordTimestamps ? seg.words.map(function (w) {
          return {
            text: applyCase(w.word, style),
            start_time: Math.round(w.start * 1000000),
            duration: Math.max(50000, Math.round((w.end - w.start) * 1000000))
          };
        }) : []
      });
      trackSegs.push({
        id: segId,
        material_id: matId,
        target_timerange: { start: startUs, duration: durUs },
        clip: { transform: { x: 0, y: -0.68 } },
        visible: true
      });
    }
    return JSON.stringify({
      id: "CAPCUT-DRAFT-CAPTIONS-LIVE-V3",
      version: 360000,
      platform: "all",
      duration: totalUs,
      canvas_config: {
        width: resX || 1080,
        height: resY || 1920,
        ratio: (resY || 1920) > (resX || 1080) ? "9:16" : "16:9"
      },
      materials: { texts: texts },
      tracks: [{ id: "TRACK-TEXT-01", type: "text", segments: trackSegs }]
    }, null, 2);
  }

  function buildPowerDirectorXml(segments, style) {
    var norm = normalizeSegments(segments, 0.04);
    var rows = ['<?xml version="1.0" encoding="UTF-8"?>', '<PowerDirectorSubtitleTrack fps="30" encoding="UTF-8-BOM">'];
    for (var i = 0; i < norm.length; i++) {
      var s = norm[i];
      var safe = applyCase(s.text, style).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      rows.push('  <SubtitleCue index="' + s.id + '" startTimecode="' + formatSmpte30(s.start) + '" endTimecode="' + formatSmpte30(s.end) + '">' + safe + "</SubtitleCue>");
    }
    rows.push("</PowerDirectorSubtitleTrack>");
    return rows.join("\r\n");
  }

  function buildTxtTranscript(segments) {
    return (segments || []).map(function (s) {
      var header = "[" + formatSrtTime(s.start).slice(0, 8) + " -> " + formatSrtTime(s.end).slice(0, 8) + "] ";
      return header + s.text + (s.translation ? "\n   ↳ " + s.translation : "");
    }).join("\n\n") + "\n";
  }

  function triggerBlobDownload(filename, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 350);
  }

  function triggerDownload(filename, bytesOrText, mimeType, prependUtf8Bom) {
    var parts = [];
    if (prependUtf8Bom) parts.push(new Uint8Array([0xEF, 0xBB, 0xBF]));
    parts.push(bytesOrText);
    triggerBlobDownload(filename, new Blob(parts, { type: mimeType || "text/plain;charset=utf-8" }));
  }

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.ExportEngine = {
    buildZipBlob: buildZipBlob,
    buildSrt: buildSrt,
    buildVtt: buildVtt,
    buildAss: buildAss,
    buildCapCutDraftJson: buildCapCutDraftJson,
    buildPowerDirectorXml: buildPowerDirectorXml,
    buildTxtTranscript: buildTxtTranscript,
    triggerDownload: triggerDownload,
    triggerBlobDownload: triggerBlobDownload
  };
})(window);
/* ============================================================================
 * MODULE 08: ProjectManager & SettingsStore
 * Schema-v3 persistence (localStorage), Live Session History archive,
 * session-isolated BYOK credential store (sessionStorage by default, zero keys
 * in code or GitHub), and Project JSON import/export.
 * ============================================================================ */
(function (global) {
  "use strict";

  var STORAGE_KEY = "captions_live_studio_v3";
  var SESSIONS_KEY = "captions_live_sessions_v3";
  var BYOK_SESSION_KEY = "captions_live_byok_key";
  var PORTFOLIO_LANG_KEY = "ivan_lang_pref";

  var DEFAULT_SETTINGS = {
    uiLang: "es",
    theme: "obsidian",
    activeMode: "live", // 'live' | 'studio'
    asrProvider: "whisper-tiny-local",
    devicePref: "auto", // 'auto' | 'webgpu' | 'wasm'
    chunkWindowSec: 4.2,
    chunkOverlapSec: 1.2,
    translationProvider: "mymemory-rest",
    liveSourceLang: "es",
    liveTargetLang: "en",
    liveTranslateEnabled: true,
    liveStageFontScale: 100,
    studioSourceLang: "es",
    studioTargetLang: "en",
    studioDualSubtitles: true
  };

  var DEFAULT_STYLE = {
    presetId: "hormozi_impact",
    fontSize: 66,
    primaryColor: "#FFFFFF",
    highlightColor: "#FACC15",
    outlineColor: "#000000",
    outlineWidth: 4,
    marginV: 16,
    uppercase: true,
    wordHighlight: true,
    bgAlpha: 0.22
  };

  function ProjectManager() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS);
    this.project = {
      version: "3.0.0",
      title: "Proyecto Captions Studio",
      aspectRatio: "9:16",
      durationSec: 0,
      style: Object.assign({}, DEFAULT_STYLE),
      segments: [],
      updatedAt: new Date().toISOString()
    };
    this.loadFromStorage();
  }

  ProjectManager.DEFAULT_SETTINGS = DEFAULT_SETTINGS;
  ProjectManager.DEFAULT_STYLE = DEFAULT_STYLE;

  ProjectManager.prototype.loadFromStorage = function () {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.settings) {
          this.settings = Object.assign({}, DEFAULT_SETTINGS, parsed.settings);
        }
        if (parsed && parsed.project) {
          this.project = Object.assign({}, this.project, parsed.project);
          this.project.style = Object.assign({}, DEFAULT_STYLE, (parsed.project && parsed.project.style) || {});
          if (!Array.isArray(this.project.segments)) this.project.segments = [];
        }
      }
      var portfolioLang = localStorage.getItem(PORTFOLIO_LANG_KEY);
      if (portfolioLang === "es" || portfolioLang === "en") {
        this.settings.uiLang = portfolioLang;
      }
    } catch (e) {
      // Ignore storage quota or private mode parse failures
    }
  };

  ProjectManager.prototype.saveToStorage = function () {
    try {
      this.project.updatedAt = new Date().toISOString();
      var payload = {
        schema: 3,
        settings: this.settings,
        project: {
          version: "3.0.0",
          title: this.project.title,
          aspectRatio: this.project.aspectRatio,
          durationSec: this.project.durationSec,
          style: this.project.style,
          segments: this.project.segments,
          updatedAt: this.project.updatedAt
        }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      localStorage.setItem(PORTFOLIO_LANG_KEY, this.settings.uiLang);
    } catch (e) {
      // Ignore quota exceeded
    }
  };

  ProjectManager.prototype.updateSettings = function (patch) {
    this.settings = Object.assign({}, this.settings, patch || {});
    this.saveToStorage();
    return this.settings;
  };

  ProjectManager.prototype.getByokApiKey = function () {
    try {
      return sessionStorage.getItem(BYOK_SESSION_KEY) || "";
    } catch (e) {
      return "";
    }
  };

  ProjectManager.prototype.setByokApiKey = function (apiKey) {
    try {
      var clean = String(apiKey || "").trim();
      if (!clean) sessionStorage.removeItem(BYOK_SESSION_KEY);
      else sessionStorage.setItem(BYOK_SESSION_KEY, clean);
    } catch (e) {}
  };

  /* -------- Live Sessions Archive (up to 25 sessions) -------- */
  ProjectManager.prototype.listLiveSessions = function () {
    try {
      var raw = localStorage.getItem(SESSIONS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  };

  ProjectManager.prototype.saveLiveSession = function (sessionObj) {
    if (!sessionObj || !Array.isArray(sessionObj.segments) || !sessionObj.segments.length) return null;
    var list = this.listLiveSessions();
    var entry = {
      id: sessionObj.id || ("live_" + Date.now()),
      createdAt: sessionObj.createdAt || new Date().toISOString(),
      sourceType: sessionObj.sourceType || "mic",
      sourceLang: sessionObj.sourceLang || "es",
      targetLang: sessionObj.targetLang || "en",
      asrProvider: sessionObj.asrProvider || this.settings.asrProvider,
      translationProvider: sessionObj.translationProvider || this.settings.translationProvider,
      durationSec: Number(sessionObj.durationSec || 0),
      wordCount: sessionObj.segments.reduce(function (acc, s) {
        return acc + String(s.text || "").trim().split(/\s+/).filter(Boolean).length;
      }, 0),
      segments: sessionObj.segments
    };
    var filtered = list.filter(function (x) { return x.id !== entry.id; });
    filtered.unshift(entry);
    if (filtered.length > 25) filtered = filtered.slice(0, 25);
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
    } catch (e) {}
    return entry;
  };

  ProjectManager.prototype.deleteLiveSession = function (sessionId) {
    var list = this.listLiveSessions().filter(function (x) { return x.id !== sessionId; });
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(list));
    } catch (e) {}
    return list;
  };

  /* -------- Project JSON Export & Validated Import -------- */
  ProjectManager.prototype.exportProjectJson = function () {
    return JSON.stringify({
      schema: "captions-live-studio-project-v3",
      exportedAt: new Date().toISOString(),
      project: this.project
    }, null, 2);
  };

  ProjectManager.prototype.importProjectJson = function (jsonString) {
    var data = JSON.parse(jsonString);
    var proj = data && data.project ? data.project : data;
    if (!proj || !Array.isArray(proj.segments)) {
      throw new Error("Archivo JSON inválido: no contiene arreglo 'segments'.");
    }
    this.project.title = String(proj.title || "Proyecto Importado");
    this.project.aspectRatio = ["9:16", "16:9", "1:1"].indexOf(proj.aspectRatio) !== -1 ? proj.aspectRatio : "9:16";
    this.project.durationSec = Number(proj.durationSec) || 0;
    this.project.style = Object.assign({}, DEFAULT_STYLE, proj.style || {});
    this.project.segments = proj.segments.map(function (s, idx) {
      var hasWords = Boolean(s.hasWordTimestamps && Array.isArray(s.words) && s.words.length > 0);
      return {
        id: s.id || ("seg_" + (idx + 1) + "_" + Date.now()),
        start: Math.max(0, Number(s.start) || 0),
        end: Math.max(0.2, Number(s.end) || (Number(s.start) || 0) + 1.5),
        text: String(s.text || "").trim(),
        translation: String(s.translation || "").trim(),
        language: s.language || "es",
        hasWordTimestamps: hasWords,
        provenance: s.provenance || (hasWords ? "asr-word" : "imported"),
        words: hasWords ? s.words.map(function (w) {
          return {
            word: String(w.word || "").trim(),
            start: Number(w.start) || 0,
            end: Number(w.end) || 0
          };
        }) : []
      };
    });
    this.saveToStorage();
    return this.project;
  };

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.ProjectManager = ProjectManager;
})(window);
/* ============================================================================
 * MODULE 09: LiveCaptionsController (MODO A — CAPTIONS LIVE)
 * Real-time continuous ASR & simultaneous translation workspace supporting:
 *   - Microphone (getUserMedia)
 *   - Browser Tab / System Audio (getDisplayMedia)
 *   - Real Spoken ES / EN Audio Stream Verification (16kHz PCM live pipeline)
 * Features sliding-window overlap word reconciliation, real dBFS VU meter,
 * chunk latency/RTF telemetry, stage prompter mode, inline editing, session
 * history, "Send to Video Studio", and SRT/VTT/TXT/JSON live exports.
 * ============================================================================ */
(function (global) {
  "use strict";

  function LiveCaptionsController(deps) {
    this.pm = deps.projectManager;
    this.asr = deps.asrEngine;
    this.translator = deps.translationEngine;
    this.notify = deps.notify;
    this.t = deps.t;
    this.onSendToStudio = deps.onSendToStudio;
    this.onTelemetry = deps.onTelemetry;

    this.capture = new global.CaptionsModules.AudioCaptureService();
    this.chunker = null;

    this.isRunning = false;
    this.isPaused = false;
    this.activeSource = null; // 'mic' | 'tab' | 'sample_es' | 'sample_en'
    this.sessionId = null;
    this.sessionStartedAt = null;

    this.committedWords = [];
    this.segments = [];
    this._queue = Promise.resolve();
    this._lastLatencyMs = 0;
    this._lastRtf = 0;
  }

  LiveCaptionsController.prototype.initDom = function () {
    var self = this;
    this.els = {
      btnStartMic: document.getElementById("btnLiveMic"),
      btnStartTab: document.getElementById("btnLiveTab"),
      btnSampleEs: document.getElementById("btnLiveSampleEs"),
      btnSampleEn: document.getElementById("btnLiveSampleEn"),
      btnPause: document.getElementById("btnLivePause"),
      btnStop: document.getElementById("btnLiveStop"),
      btnClear: document.getElementById("btnLiveClear"),
      btnFullscreen: document.getElementById("btnLiveFullscreen"),
      btnExitFullscreen: document.getElementById("btnExitLiveFullscreen"),
      btnSendStudio: document.getElementById("btnLiveToStudio"),
      selSrcLang: document.getElementById("liveSrcLang"),
      selTgtLang: document.getElementById("liveTgtLang"),
      chkTranslate: document.getElementById("liveTranslateToggle"),
      rngStageFont: document.getElementById("liveStageFontRange"),
      vuFill: document.getElementById("liveVuFill"),
      vuDbLabel: document.getElementById("liveVuDb"),
      vuGateLabel: document.getElementById("liveVuGate"),
      stageBox: document.getElementById("liveStageMonitor"),
      stageOrig: document.getElementById("liveStageOrigText"),
      stageTrans: document.getElementById("liveStageTransText"),
      stageMeta: document.getElementById("liveStageMeta"),
      origFeed: document.getElementById("liveOrigFeed"),
      transFeed: document.getElementById("liveTransFeed"),
      historyList: document.getElementById("liveHistoryList"),
      expSrt: document.getElementById("btnLiveExpSrt"),
      expVtt: document.getElementById("btnLiveExpVtt"),
      expTxt: document.getElementById("btnLiveExpTxt"),
      expJson: document.getElementById("btnLiveExpJson")
    };

    var s = this.pm.settings;
    if (this.els.selSrcLang) this.els.selSrcLang.value = s.liveSourceLang || "es";
    if (this.els.selTgtLang) this.els.selTgtLang.value = s.liveTargetLang || "en";
    if (this.els.chkTranslate) this.els.chkTranslate.checked = s.liveTranslateEnabled !== false;
    if (this.els.rngStageFont) this.els.rngStageFont.value = s.liveStageFontScale || 100;
    this._applyStageFontScale();

    this.els.btnStartMic.addEventListener("click", function () { self.startSession("mic"); });
    this.els.btnStartTab.addEventListener("click", function () { self.startSession("tab"); });
    this.els.btnSampleEs.addEventListener("click", function () { self.startSession("sample_es"); });
    this.els.btnSampleEn.addEventListener("click", function () { self.startSession("sample_en"); });
    this.els.btnPause.addEventListener("click", function () { self.togglePause(); });
    this.els.btnStop.addEventListener("click", function () { self.stopSession(true); });
    this.els.btnClear.addEventListener("click", function () { self.clearTranscript(); });

    this.els.btnFullscreen.addEventListener("click", function () { self.toggleFullscreenStage(true); });
    if (this.els.btnExitFullscreen) {
      this.els.btnExitFullscreen.addEventListener("click", function () { self.toggleFullscreenStage(false); });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && self.els.stageBox.classList.contains("fullscreen-stage")) {
        self.toggleFullscreenStage(false);
      }
    });

    this.els.selSrcLang.addEventListener("change", function () {
      self.pm.updateSettings({ liveSourceLang: self.els.selSrcLang.value });
    });
    this.els.selTgtLang.addEventListener("change", function () {
      self.pm.updateSettings({ liveTargetLang: self.els.selTgtLang.value });
      if (self.segments.length && self.els.chkTranslate.checked) {
        self.retranslateAllLiveSegments();
      }
    });
    this.els.chkTranslate.addEventListener("change", function () {
      self.pm.updateSettings({ liveTranslateEnabled: self.els.chkTranslate.checked });
      self.renderFeeds();
    });
    this.els.rngStageFont.addEventListener("input", function () {
      self.pm.updateSettings({ liveStageFontScale: Number(self.els.rngStageFont.value) || 100 });
      self._applyStageFontScale();
    });

    this.els.btnSendStudio.addEventListener("click", function () {
      if (!self.segments.length) {
        self.notify(self.t("msg_no_segments"), "err");
        return;
      }
      if (typeof self.onSendToStudio === "function") {
        self.onSendToStudio(self.segments.slice());
      }
    });

    this.els.expSrt.addEventListener("click", function () { self.exportLive("srt"); });
    this.els.expVtt.addEventListener("click", function () { self.exportLive("vtt"); });
    this.els.expTxt.addEventListener("click", function () { self.exportLive("txt"); });
    this.els.expJson.addEventListener("click", function () { self.exportLive("json"); });

    this.renderFeeds();
    this.renderHistory();
  };

  LiveCaptionsController.prototype._applyStageFontScale = function () {
    var scale = (Number(this.pm.settings.liveStageFontScale) || 100) / 100;
    if (this.els.stageOrig) this.els.stageOrig.style.fontSize = (1.65 * scale).toFixed(2) + "rem";
    if (this.els.stageTrans) this.els.stageTrans.style.fontSize = (1.22 * scale).toFixed(2) + "rem";
  };

  LiveCaptionsController.prototype.toggleFullscreenStage = function (forceOpen) {
    var open = typeof forceOpen === "boolean" ? forceOpen : !this.els.stageBox.classList.contains("fullscreen-stage");
    this.els.stageBox.classList.toggle("fullscreen-stage", open);
    if (this.els.btnExitFullscreen) {
      this.els.btnExitFullscreen.style.display = open ? "inline-flex" : "none";
    }
  };

  LiveCaptionsController.prototype._updateControlsState = function () {
    var running = this.isRunning;
    this.els.btnStartMic.disabled = running;
    this.els.btnStartTab.disabled = running;
    this.els.btnSampleEs.disabled = running;
    this.els.btnSampleEn.disabled = running;
    this.els.btnPause.disabled = !running;
    this.els.btnStop.disabled = !running;
    this.els.btnPause.textContent = this.isPaused ? this.t("btn_resume") : this.t("btn_pause");
  };

  LiveCaptionsController.prototype.startSession = async function (sourceKind) {
    if (this.isRunning) return;
    var self = this;
    var pid = this.pm.settings.asrProvider;

    // Web Speech API only works on physical microphone, so switch transparently to Whisper Tiny ONNX for Tab or Real Sample Streams
    var effectiveAsrProvider = pid;
    if (pid === "webspeech-continuous" && sourceKind !== "mic") {
      effectiveAsrProvider = "whisper-tiny-local";
      this.notify(this.t("msg_webspeech_fallback_whisper"), "busy");
    }

    if (sourceKind === "sample_es" && this.els.selSrcLang.value !== "es") {
      this.els.selSrcLang.value = "es";
      if (this.els.selTgtLang.value === "es") this.els.selTgtLang.value = "en";
      this.pm.updateSettings({ liveSourceLang: "es", liveTargetLang: this.els.selTgtLang.value });
    } else if (sourceKind === "sample_en" && this.els.selSrcLang.value !== "en") {
      this.els.selSrcLang.value = "en";
      if (this.els.selTgtLang.value === "en") this.els.selTgtLang.value = "es";
      this.pm.updateSettings({ liveSourceLang: "en", liveTargetLang: this.els.selTgtLang.value });
    }

    try {
      this.isRunning = true;
      this.isPaused = false;
      this.activeSource = sourceKind;
      this.sessionId = "live_" + Date.now();
      this.sessionStartedAt = new Date().toISOString();
      this.committedWords = [];
      this.segments = [];
      this.translator.resetContext();
      this.renderFeeds();
      this._updateControlsState();

      if (this.onTelemetry) {
        this.onTelemetry({ state: "busy", statusText: this.t("hud_preparing_audio") });
      }

      // Preload local ONNX model before opening stream so no initial words are missed
      if (effectiveAsrProvider === "whisper-tiny-local" || effectiveAsrProvider === "whisper-base-local") {
        this.els.stageOrig.textContent = this.t("msg_loading_whisper_worker");
        this.els.stageTrans.textContent = "";
        await this.asr.preloadLocalModel(effectiveAsrProvider);
      }

      // Meter binding
      this.capture.onLevelUpdate = function (db, isVoice) {
        var pct = Math.max(0, Math.min(100, ((db + 60) / 55) * 100));
        if (self.els.vuFill) self.els.vuFill.style.width = pct.toFixed(1) + "%";
        if (self.els.vuDbLabel) self.els.vuDbLabel.textContent = db.toFixed(1) + " dBFS";
        if (self.els.vuGateLabel) {
          self.els.vuGateLabel.textContent = isVoice ? self.t("vad_voice_detected") : self.t("vad_silence");
          self.els.vuGateLabel.style.color = isVoice ? "var(--emerald)" : "var(--muted)";
        }
      };

      this.capture.onEnded = function () {
        if (self.isRunning) {
          self.stopSession(true);
        }
      };

      if (effectiveAsrProvider === "webspeech-continuous" && sourceKind === "mic") {
        await this.capture.startMicrophone();
        this.els.stageOrig.textContent = this.t("stage_listening_live");
        this.asr.startContinuousWebSpeech(this.els.selSrcLang.value, {
          onInterim: function (interimTxt) {
            self.els.stageOrig.textContent = interimTxt;
          },
          onFinalSegment: function (seg) {
            self._appendFinalSegment(seg);
          },
          onError: function (err) {
            self.notify(err.message, "err");
            self.stopSession(false);
          }
        });
      } else {
        this.chunker = new global.CaptionsModules.AudioProcessing.StreamingChunker({
          windowSec: Number(this.pm.settings.chunkWindowSec) || 4.2,
          overlapSec: Number(this.pm.settings.chunkOverlapSec) || 1.2,
          onChunkReady: function (chunkObj) {
            self._enqueueChunkInference(chunkObj, effectiveAsrProvider);
          }
        });

        this.capture.onPcmFrame = function (pcm16k, rmsDb, isVoice) {
          if (self.chunker && !self.isPaused) {
            self.chunker.pushFrame(pcm16k, rmsDb, isVoice);
          }
        };

        if (sourceKind === "mic") {
          await this.capture.startMicrophone();
        } else if (sourceKind === "tab") {
          await this.capture.startTabAudio();
        } else {
          var sampleKey = sourceKind === "sample_en" ? "en" : "es";
          var sampleObj = global.CaptionsRealAudioSamples && global.CaptionsRealAudioSamples[sampleKey];
          if (!sampleObj) throw new Error("Muestra de audio real no disponible.");
          await this.capture.startRealSampleStream(sampleObj.dataUri);
        }

        this.els.stageOrig.textContent = this.t("stage_listening_live");
        this.els.stageTrans.textContent = "";
      }

      if (this.onTelemetry) {
        this.onTelemetry({
          state: "ok",
          statusText: this.t("hud_live_capturing") + " (" + effectiveAsrProvider + ")"
        });
      }
    } catch (err) {
      this.isRunning = false;
      this.isPaused = false;
      this.capture.stop();
      this._updateControlsState();
      this.notify(err && err.message ? err.message : String(err), "err");
      if (this.onTelemetry) {
        this.onTelemetry({ state: "err", statusText: this.t("hud_error") });
      }
    }
  };

  LiveCaptionsController.prototype._enqueueChunkInference = function (chunkObj, providerId) {
    var self = this;
    this._queue = this._queue.then(async function () {
      var t0 = performance.now();
      var srcLang = self.els.selSrcLang.value || "es";
      var res = await self.asr.transcribeAudioSamples(chunkObj.samples, {
        providerId: providerId,
        language: srcLang === "auto" ? "es" : srcLang,
        offsetSec: chunkObj.windowStartSec,
        cloudConfig: { apiKey: self.pm.getByokApiKey() }
      });

      var latencyMs = Math.round(performance.now() - t0);
      var rtf = Number((latencyMs / 1000 / Math.max(0.25, chunkObj.durationSec)).toFixed(2));
      self._lastLatencyMs = latencyMs;
      self._lastRtf = rtf;

      if (self.onTelemetry) {
        self.onTelemetry({
          state: "ok",
          latencyMs: latencyMs,
          rtf: rtf,
          device: self.asr.activeDevice,
          statusText: "Chunk #" + chunkObj.chunkIndex + " · " + latencyMs + "ms (RTF " + rtf + "x)"
        });
      }

      if (!res || !res.text || global.CaptionsModules.AudioProcessing.isSilenceHallucination(res.text)) {
        return;
      }

      if (res.hasWordTimestamps && res.words && res.words.length) {
        var prevLen = self.committedWords.length;
        self.committedWords = global.CaptionsModules.AudioProcessing.reconcileOverlapWords(
          self.committedWords,
          res.words,
          chunkObj.windowStartSec,
          chunkObj.overlapSec
        );
        await self._rebuildLiveSegmentsFromWords(res.language || srcLang, providerId, latencyMs, prevLen);
      } else {
        await self._appendFinalSegment({
          text: res.text,
          start: res.start,
          end: res.end,
          language: res.language || srcLang,
          hasWordTimestamps: false,
          words: [],
          latencyMs: latencyMs,
          providerId: providerId
        });
      }
    }).catch(function (err) {
      self.notify("ASR Chunk Error: " + (err && err.message ? err.message : String(err)), "err");
    });
  };

  LiveCaptionsController.prototype._rebuildLiveSegmentsFromWords = async function (detectedLang, providerId, latencyMs) {
    // Group reconciled words into natural readable live segments (max 9 words or pause >= 0.55s or terminal punctuation)
    var words = this.committedWords;
    if (!words.length) return;

    var prevMap = {};
    for (var p = 0; p < this.segments.length; p++) {
      prevMap[this.segments[p].text] = this.segments[p].translation || "";
    }

    var built = [];
    var bucket = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      bucket.push(w);
      var nextW = i + 1 < words.length ? words[i + 1] : null;
      var pauseGap = nextW ? (nextW.start - w.end) : 0;
      var endsPunct = /[.!?…]$/.test(w.word);
      if (bucket.length >= 9 || endsPunct || pauseGap >= 0.55 || !nextW) {
        var segText = bucket.map(function (x) { return x.word; }).join(" ").trim();
        built.push({
          id: "lseg_" + (built.length + 1),
          start: bucket[0].start,
          end: bucket[bucket.length - 1].end,
          text: segText,
          translation: prevMap[segText] || "",
          language: detectedLang,
          hasWordTimestamps: true,
          provenance: "asr-word",
          providerId: providerId,
          latencyMs: latencyMs,
          words: bucket.slice()
        });
        bucket = [];
      }
    }

    this.segments = built;
    var latest = this.segments[this.segments.length - 1];
    this._updateStageMonitor(latest);
    this.renderFeeds();

    // Translate any segment without translation yet if live translation is active
    if (this.els.chkTranslate.checked) {
      var tgtLang = this.els.selTgtLang.value || "en";
      for (var sIdx = Math.max(0, this.segments.length - 2); sIdx < this.segments.length; sIdx++) {
        var segObj = this.segments[sIdx];
        if (!segObj.translation && segObj.text) {
          try {
            var tr = await this.translator.translateFragment(segObj.text, {
              sourceLang: segObj.language || this.els.selSrcLang.value,
              targetLang: tgtLang,
              providerId: this.pm.settings.translationProvider,
              cloudConfig: { apiKey: this.pm.getByokApiKey() }
            });
            segObj.translation = tr.translation || "";
          } catch (trErr) {
            segObj.translation = "";
          }
        }
      }
      this._updateStageMonitor(this.segments[this.segments.length - 1]);
      this.renderFeeds();
    }
  };

  LiveCaptionsController.prototype._appendFinalSegment = async function (seg) {
    var entry = {
      id: "lseg_" + (this.segments.length + 1) + "_" + Date.now(),
      start: Number(seg.start || 0),
      end: Number(seg.end || 0),
      text: String(seg.text || "").trim(),
      translation: "",
      language: seg.language || "es",
      hasWordTimestamps: Boolean(seg.hasWordTimestamps && seg.words && seg.words.length),
      provenance: seg.hasWordTimestamps ? "asr-word" : "asr-segment",
      providerId: seg.providerId || this.pm.settings.asrProvider,
      latencyMs: seg.latencyMs || 0,
      words: seg.words || []
    };
    if (!entry.text) return;
    this.segments.push(entry);
    this._updateStageMonitor(entry);
    this.renderFeeds();

    if (this.els.chkTranslate.checked) {
      try {
        var tr = await this.translator.translateFragment(entry.text, {
          sourceLang: entry.language || this.els.selSrcLang.value,
          targetLang: this.els.selTgtLang.value || "en",
          providerId: this.pm.settings.translationProvider,
          cloudConfig: { apiKey: this.pm.getByokApiKey() }
        });
        entry.translation = tr.translation || "";
        this._updateStageMonitor(entry);
        this.renderFeeds();
      } catch (e) {
        this.notify("Traducción: " + (e.message || String(e)), "err");
      }
    }
  };

  LiveCaptionsController.prototype._updateStageMonitor = function (seg) {
    if (!seg) return;
    this.els.stageOrig.textContent = seg.text;
    this.els.stageTrans.textContent = this.els.chkTranslate.checked ? (seg.translation || "…") : "";
    if (this.els.stageMeta) {
      var badge = seg.hasWordTimestamps ? "[WORD-TS]" : "[SEG-TS]";
      this.els.stageMeta.textContent = badge + " " + seg.start.toFixed(2) + "s → " + seg.end.toFixed(2) + "s" +
        (this._lastLatencyMs ? " · " + this._lastLatencyMs + "ms (RTF " + this._lastRtf + "x)" : "");
    }
  };

  LiveCaptionsController.prototype.togglePause = function () {
    if (!this.isRunning) return;
    this.isPaused = !this.isPaused;
    this.capture.setPaused(this.isPaused);
    this._updateControlsState();
    this.notify(this.isPaused ? this.t("msg_live_paused") : this.t("msg_live_resumed"), "ok");
  };

  LiveCaptionsController.prototype.stopSession = async function (saveHistory) {
    if (!this.isRunning) return;
    this.isRunning = false;
    this.isPaused = false;
    this.asr.stopContinuousWebSpeech();
    if (this.chunker) {
      this.chunker.flush();
    }
    this.capture.stop();
    if (this.els.vuFill) this.els.vuFill.style.width = "0%";
    this._updateControlsState();

    // Wait for any in-flight last chunk inference to finish before archiving
    await this._queue;

    if (saveHistory && this.segments.length) {
      var lastEnd = this.segments[this.segments.length - 1].end || 0;
      this.pm.saveLiveSession({
        id: this.sessionId,
        createdAt: this.sessionStartedAt,
        sourceType: this.activeSource,
        sourceLang: this.els.selSrcLang.value,
        targetLang: this.els.selTgtLang.value,
        asrProvider: this.pm.settings.asrProvider,
        translationProvider: this.pm.settings.translationProvider,
        durationSec: lastEnd,
        segments: this.segments
      });
      this.renderHistory();
      this.notify(this.t("msg_session_saved"), "ok");
    }

    if (this.onTelemetry) {
      this.onTelemetry({ state: "ok", statusText: this.t("hud_ready") });
    }
  };

  LiveCaptionsController.prototype.retranslateAllLiveSegments = async function () {
    var tgtLang = this.els.selTgtLang.value || "en";
    for (var i = 0; i < this.segments.length; i++) {
      var s = this.segments[i];
      try {
        var tr = await this.translator.translateFragment(s.text, {
          sourceLang: s.language || this.els.selSrcLang.value,
          targetLang: tgtLang,
          providerId: this.pm.settings.translationProvider,
          cloudConfig: { apiKey: this.pm.getByokApiKey() }
        });
        s.translation = tr.translation || "";
      } catch (e) {}
    }
    if (this.segments.length) this._updateStageMonitor(this.segments[this.segments.length - 1]);
    this.renderFeeds();
  };

  LiveCaptionsController.prototype.clearTranscript = function () {
    if (this.isRunning) return;
    this.committedWords = [];
    this.segments = [];
    this.els.stageOrig.textContent = this.t("stage_idle_prompt");
    this.els.stageTrans.textContent = "";
    if (this.els.stageMeta) this.els.stageMeta.textContent = "";
    this.renderFeeds();
  };

  LiveCaptionsController.prototype.renderFeeds = function () {
    var self = this;
    this.els.origFeed.innerHTML = "";
    this.els.transFeed.innerHTML = "";

    if (!this.segments.length) {
      var emptyOrig = document.createElement("div");
      emptyOrig.style.color = "var(--muted)";
      emptyOrig.style.fontSize = "13px";
      emptyOrig.textContent = this.t("live_empty_orig");
      this.els.origFeed.appendChild(emptyOrig);

      var emptyTrans = document.createElement("div");
      emptyTrans.style.color = "var(--muted)";
      emptyTrans.style.fontSize = "13px";
      emptyTrans.textContent = this.t("live_empty_trans");
      this.els.transFeed.appendChild(emptyTrans);
      return;
    }

    this.segments.forEach(function (seg, idx) {
      var card = document.createElement("div");
      card.className = "live-seg-card";

      var meta = document.createElement("div");
      meta.className = "live-seg-meta";
      var tagTxt = seg.hasWordTimestamps ? "[ASR-PALABRA · " + seg.words.length + "w]" : "[ASR-SEGMENTO]";
      meta.textContent = "#" + (idx + 1) + " · " + seg.start.toFixed(2) + "s–" + seg.end.toFixed(2) + "s · " + tagTxt;

      var body = document.createElement("div");
      body.contentEditable = "true";
      body.spellcheck = false;
      body.textContent = seg.text;
      body.addEventListener("blur", function () {
        var nextTxt = body.textContent.trim();
        if (nextTxt && nextTxt !== seg.text) {
          seg.text = nextTxt;
          seg.provenance = "edited";
          seg.hasWordTimestamps = false;
          seg.words = [];
          self._updateStageMonitor(seg);
        }
      });

      card.appendChild(meta);
      card.appendChild(body);
      self.els.origFeed.appendChild(card);

      // Simultaneous translation column
      var tCard = document.createElement("div");
      tCard.className = "live-seg-card trans-card";
      var tMeta = document.createElement("div");
      tMeta.className = "live-seg-meta";
      tMeta.textContent = "#" + (idx + 1) + " · " + (seg.language || "es").toUpperCase() + " → " + (self.els.selTgtLang.value || "en").toUpperCase();
      var tBody = document.createElement("div");
      tBody.contentEditable = "true";
      tBody.spellcheck = false;
      tBody.textContent = self.els.chkTranslate.checked
        ? (seg.translation || "…")
        : self.t("translation_disabled_label");
      tBody.addEventListener("blur", function () {
        seg.translation = tBody.textContent.trim();
      });
      tCard.appendChild(tMeta);
      tCard.appendChild(tBody);
      self.els.transFeed.appendChild(tCard);
    });

    this.els.origFeed.scrollTop = this.els.origFeed.scrollHeight;
    this.els.transFeed.scrollTop = this.els.transFeed.scrollHeight;
  };

  LiveCaptionsController.prototype.renderHistory = function () {
    var self = this;
    if (!this.els.historyList) return;
    var sessions = this.pm.listLiveSessions();
    this.els.historyList.innerHTML = "";

    if (!sessions.length) {
      var p = document.createElement("div");
      p.style.color = "var(--muted)";
      p.style.fontSize = "12.5px";
      p.textContent = this.t("history_empty");
      this.els.historyList.appendChild(p);
      return;
    }

    sessions.forEach(function (sess) {
      var row = document.createElement("div");
      row.className = "live-seg-card";
      row.style.display = "flex";
      row.style.flexWrap = "wrap";
      row.style.justifyContent = "space-between";
      row.style.alignItems = "center";
      row.style.gap = "8px";

      var info = document.createElement("div");
      var dateStr = new Date(sess.createdAt).toLocaleString();
      info.innerHTML = "<strong>" + (sess.sourceLang || "es").toUpperCase() + " → " + (sess.targetLang || "en").toUpperCase() +
        "</strong> · " + sess.segments.length + " segs (" + sess.wordCount + " palabras)<br>" +
        "<span style='font-family:var(--mono);font-size:11px;color:var(--muted)'>" + dateStr + " · " + sess.asrProvider + "</span>";

      var acts = document.createElement("div");
      acts.style.display = "flex";
      acts.style.gap = "6px";

      var btnLoad = document.createElement("button");
      btnLoad.type = "button";
      btnLoad.className = "btn btn-sm";
      btnLoad.textContent = self.t("btn_load");
      btnLoad.addEventListener("click", function () {
        if (self.isRunning) return;
        self.segments = JSON.parse(JSON.stringify(sess.segments));
        if (self.segments.length) self._updateStageMonitor(self.segments[self.segments.length - 1]);
        self.renderFeeds();
        self.notify(self.t("msg_session_restored"), "ok");
      });

      var btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "btn btn-sm";
      btnDel.textContent = "✕";
      btnDel.addEventListener("click", function () {
        self.pm.deleteLiveSession(sess.id);
        self.renderHistory();
      });

      acts.appendChild(btnLoad);
      acts.appendChild(btnDel);
      row.appendChild(info);
      row.appendChild(acts);
      self.els.historyList.appendChild(row);
    });
  };

  LiveCaptionsController.prototype.exportLive = function (fmt) {
    if (!this.segments.length) {
      this.notify(this.t("msg_no_segments"), "err");
      return;
    }
    var Exp = global.CaptionsModules.ExportEngine;
    var style = this.pm.project.style;
    var stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    if (fmt === "srt") {
      Exp.triggerDownload("captions-live-" + stamp + ".srt", Exp.buildSrt(this.segments, style, false, 0.02), "text/plain;charset=utf-8", false);
    } else if (fmt === "vtt") {
      Exp.triggerDownload("captions-live-" + stamp + ".vtt", Exp.buildVtt(this.segments, style), "text/vtt;charset=utf-8", false);
    } else if (fmt === "txt") {
      Exp.triggerDownload("captions-live-" + stamp + ".txt", Exp.buildTxtTranscript(this.segments), "text/plain;charset=utf-8", false);
    } else if (fmt === "json") {
      var jsonPayload = JSON.stringify({
        schema: "captions-live-transcript-v3",
        exportedAt: new Date().toISOString(),
        asrProvider: this.pm.settings.asrProvider,
        translationProvider: this.pm.settings.translationProvider,
        segments: this.segments
      }, null, 2);
      Exp.triggerDownload("captions-live-" + stamp + ".json", jsonPayload, "application/json;charset=utf-8", false);
    }
    this.notify("Exportado: ." + fmt.toUpperCase(), "ok");
  };

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.LiveCaptionsController = LiveCaptionsController;
})(window);
/* ============================================================================
 * MODULE 10: VideoEditorController (MODO B — VIDEO CAPTIONS STUDIO) & AppShell
 * Complete post-production automatic Whisper ASR transcription with real
 * word-level cross-attention timestamps, real dynamic translation, 200-bar
 * acoustic waveform + VAD timeline, full-duration Canvas + MediaRecorder
 * burned-in video rendering with audio preservation & cancellation, validated
 * SRT / WebVTT / ASS / CapCut / PowerDirector exporters, bilingual ES/EN UI,
 * Settings Modal, and PWA Service Worker lifecycle manager.
 * ============================================================================ */
(function (global) {
  "use strict";

  var I18N = {
    es: {
      brand_tagline: "ASR Real con Whisper ONNX · Traducción Simultánea · Video Studio v3.0",
      mode_live: "Modo A · Captions Live",
      mode_studio: "Modo B · Video Studio",
      btn_settings: "⚙ Motores IA y Ajustes",
      btn_theme: "Tema",
      btn_portfolio: "← Portafolio",
      hud_ready: "Motores listos",
      hud_preparing_audio: "Inicializando audio y modelo…",
      hud_live_capturing: "Capturando audio en vivo",
      hud_error: "Error de motor",
      btn_pause: "⏸ Pausar",
      btn_resume: "▶ Reanudar",
      btn_load: "Cargar",
      vad_voice_detected: "● VOZ ACTIVA",
      vad_silence: "○ Silencio",
      stage_idle_prompt: "Selecciona Micrófono, Audio de Pestaña o una Muestra de Voz Real para subtitular en vivo.",
      stage_listening_live: "Escuchando audio en tiempo real… habla o reproduce contenido.",
      msg_loading_whisper_worker: "Cargando modelo neuronal Whisper ONNX en Web Worker…",
      msg_webspeech_fallback_whisper: "Web Speech solo opera sobre micrófono físico; usando Whisper Tiny ONNX para este stream.",
      msg_live_paused: "Captura en vivo pausada.",
      msg_live_resumed: "Captura en vivo reanudada.",
      msg_session_saved: "Sesión guardada en el historial local.",
      msg_session_restored: "Sesión restaurada desde el historial.",
      msg_no_segments: "No hay segmentos de subtítulos todavía.",
      msg_sent_to_studio: "Segmentos transferidos a Video Captions Studio.",
      live_empty_orig: "Aquí aparecerán los segmentos transcritos con indicación honesta de timestamps.",
      live_empty_trans: "Aquí aparecerá la traducción simultánea desacoplada por fragmento.",
      translation_disabled_label: "(Traducción simultánea desactivada)",
      history_empty: "Aún no hay sesiones guardadas en este navegador.",
      live_src_card: "1. Fuente de Audio en Vivo e Idiomas",
      live_mic_btn: "🎙 Micrófono",
      live_tab_btn: "🖥 Audio Pestaña",
      live_sample_es: "▶ Muestra Voz Real ES",
      live_sample_en: "▶ Muestra Voz Real EN",
      live_stop_btn: "⏹ Detener y Guardar",
      live_clear_btn: "Limpiar",
      live_src_lang: "Idioma Hablado",
      live_tgt_lang: "Traducir a",
      live_simul_toggle: "Traducción simultánea activa",
      live_font_lbl: "Tamaño Escenario (%)",
      live_export_card: "Exportación Rápida e Integración",
      live_to_studio_btn: "🎬 Enviar a Video Studio",
      live_history_card: "Historial de Sesiones en Vivo",
      live_stage_card: "2. Monitor Escenario en Vivo",
      live_fullscreen_btn: "⛶ Modo Prompter",
      live_col_orig: "Transcripción Original (Editable)",
      live_col_trans: "Traducción Simultánea (Editable)",
      studio_preview_card: "Monitor de Video, Forma de Onda y VAD",
      studio_upload_btn: "📁 Subir Video / Audio",
      studio_sample_es_btn: "🔊 Cargar Voz Real ES",
      studio_sample_en_btn: "🔊 Cargar Voz Real EN",
      tab_asr: "1. IA Transcripción & Segmentos",
      tab_style: "2. Estilo Visual",
      tab_export: "3. Exportar & Quemar Video",
      btn_run_asr: "⚡ Transcribir Audio con IA (Whisper)",
      btn_run_trans: "🌐 Traducir Subtítulos",
      btn_add_seg: "+ Añadir Segmento",
      studio_src_lang: "Idioma del Audio",
      studio_tgt_lang: "Idioma Destino Traducción",
      manual_script_summary: "Herramienta Secundaria: Alinear Guion Manual sobre VAD [GUION-APROX]",
      manual_script_btn: "Distribuir Guion en Intervalos VAD (Aproximado)",
      style_preset_lbl: "Preset Visual",
      style_aspect_lbl: "Relación de Aspecto",
      style_fontsize_lbl: "Tamaño Fuente Base (px @ 1080p)",
      style_margin_lbl: "Margen Inferior (%)",
      style_primary_lbl: "Color Texto Base",
      style_highlight_lbl: "Color Palabra Activa",
      style_outline_lbl: "Color Contorno",
      style_upper_lbl: "Forzar MAYÚSCULAS",
      style_wordhl_lbl: "Resaltar palabra activa (solo con Word Timestamps reales)",
      burn_card_title: "Renderizado de Video con Subtítulos Quemados (Duración Completa)",
      btn_burn_start: "🎥 Renderizar Video Quemado (.WEBM / .MP4)",
      btn_burn_cancel: "✕ Cancelar Renderizado",
      settings_title: "Configuración de Motores ASR, Traducción y Privacidad",
      settings_asr_lbl: "Motor de Reconocimiento de Voz (ASR)",
      settings_device_lbl: "Aceleración Hardware Local",
      settings_window_lbl: "Ventana Streaming (seg)",
      settings_overlap_lbl: "Solapamiento Reconciliación (seg)",
      settings_trans_lbl: "Motor de Traducción Independiente",
      settings_byok_lbl: "API Key Opcional (Groq gsk_... u OpenAI sk-... · Solo en sessionStorage)",
      btn_preload_model: "⬇ Precargar Modelo ONNX Local",
      btn_clear_key: "Borrar Key",
      btn_close: "Guardar y Cerrar"
    },
    en: {
      brand_tagline: "True Whisper ONNX ASR · Simultaneous Translation · Video Studio v3.0",
      mode_live: "Mode A · Captions Live",
      mode_studio: "Mode B · Video Studio",
      btn_settings: "⚙ AI Engines & Settings",
      btn_theme: "Theme",
      btn_portfolio: "← Portfolio",
      hud_ready: "Engines ready",
      hud_preparing_audio: "Initializing audio & model…",
      hud_live_capturing: "Capturing live audio",
      hud_error: "Engine error",
      btn_pause: "⏸ Pause",
      btn_resume: "▶ Resume",
      btn_load: "Load",
      vad_voice_detected: "● VOICE ACTIVE",
      vad_silence: "○ Silence",
      stage_idle_prompt: "Select Microphone, Tab Audio, or a Real Spoken Audio Sample to start live captioning.",
      stage_listening_live: "Listening to live audio… speak or play media.",
      msg_loading_whisper_worker: "Loading neural Whisper ONNX model inside Web Worker…",
      msg_webspeech_fallback_whisper: "Web Speech only supports physical mic; using Whisper Tiny ONNX for this stream.",
      msg_live_paused: "Live capture paused.",
      msg_live_resumed: "Live capture resumed.",
      msg_session_saved: "Session saved to local history.",
      msg_session_restored: "Session restored from history.",
      msg_no_segments: "No subtitle segments available yet.",
      msg_sent_to_studio: "Segments transferred to Video Captions Studio.",
      live_empty_orig: "Transcribed segments with honest timestamp provenance will appear here.",
      live_empty_trans: "Decoupled real-time fragment translations will appear here.",
      translation_disabled_label: "(Simultaneous translation disabled)",
      history_empty: "No saved live sessions in this browser yet.",
      live_src_card: "1. Live Audio Source & Languages",
      live_mic_btn: "🎙 Microphone",
      live_tab_btn: "🖥 Tab Audio",
      live_sample_es: "▶ Real Voice Sample ES",
      live_sample_en: "▶ Real Voice Sample EN",
      live_stop_btn: "⏹ Stop & Save",
      live_clear_btn: "Clear",
      live_src_lang: "Spoken Language",
      live_tgt_lang: "Translate To",
      live_simul_toggle: "Simultaneous translation enabled",
      live_font_lbl: "Stage Font Scale (%)",
      live_export_card: "Quick Transcript Export & Handoff",
      live_to_studio_btn: "🎬 Send to Video Studio",
      live_history_card: "Live Session History",
      live_stage_card: "2. Live Stage Prompter",
      live_fullscreen_btn: "⛶ Prompter Mode",
      live_col_orig: "Original Transcript (Editable)",
      live_col_trans: "Simultaneous Translation (Editable)",
      studio_preview_card: "Video Monitor, Waveform & Acoustic VAD",
      studio_upload_btn: "📁 Upload Video / Audio",
      studio_sample_es_btn: "🔊 Load Real Voice ES",
      studio_sample_en_btn: "🔊 Load Real Voice EN",
      tab_asr: "1. AI Transcription & Segments",
      tab_style: "2. Visual Styling",
      tab_export: "3. Export & Burn Video",
      btn_run_asr: "⚡ Transcribe Audio with AI (Whisper)",
      btn_run_trans: "🌐 Translate Subtitles",
      btn_add_seg: "+ Add Segment",
      studio_src_lang: "Audio Source Language",
      studio_tgt_lang: "Translation Target Language",
      manual_script_summary: "Secondary Tool: Align Manual Script to VAD Intervals [APPROX-SCRIPT]",
      manual_script_btn: "Distribute Script Across VAD Intervals (Approximate)",
      style_preset_lbl: "Visual Preset",
      style_aspect_lbl: "Aspect Ratio",
      style_fontsize_lbl: "Base Font Size (px @ 1080p)",
      style_margin_lbl: "Bottom Margin (%)",
      style_primary_lbl: "Primary Text Color",
      style_highlight_lbl: "Active Word Color",
      style_outline_lbl: "Outline Color",
      style_upper_lbl: "Force UPPERCASE",
      style_wordhl_lbl: "Highlight active word (only when real Word Timestamps exist)",
      burn_card_title: "Full-Duration Burned-In Video Rendering",
      btn_burn_start: "🎥 Render Burned-In Video (.WEBM / .MP4)",
      btn_burn_cancel: "✕ Cancel Render",
      settings_title: "ASR Engines, Translation & Privacy Settings",
      settings_asr_lbl: "Speech Recognition Engine (ASR)",
      settings_device_lbl: "Local Hardware Acceleration",
      settings_window_lbl: "Streaming Window (sec)",
      settings_overlap_lbl: "Reconciliation Overlap (sec)",
      settings_trans_lbl: "Independent Translation Engine",
      settings_byok_lbl: "Optional API Key (Groq gsk_... or OpenAI sk-... · sessionStorage only)",
      btn_preload_model: "⬇ Preload Local ONNX Model",
      btn_clear_key: "Clear Key",
      btn_close: "Save & Close"
    }
  };

  function groupWordsIntoSegments(words, language, providerId) {
    if (!Array.isArray(words) || !words.length) return [];
    var segments = [];
    var bucket = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      bucket.push(w);
      var nextW = i + 1 < words.length ? words[i + 1] : null;
      var gap = nextW ? (nextW.start - w.end) : 0;
      var span = w.end - bucket[0].start;
      var punct = /[.!?…,;:]$/.test(w.word);
      if (bucket.length >= 7 || span >= 3.5 || (punct && bucket.length >= 3) || gap >= 0.42 || !nextW) {
        segments.push({
          id: "seg_" + (segments.length + 1) + "_" + Date.now(),
          start: Number(bucket[0].start.toFixed(2)),
          end: Number(Math.max(bucket[0].start + 0.25, bucket[bucket.length - 1].end).toFixed(2)),
          text: bucket.map(function (x) { return x.word; }).join(" ").trim(),
          translation: "",
          language: language || "es",
          hasWordTimestamps: true,
          provenance: "asr-word",
          providerId: providerId || "whisper-tiny-local",
          words: bucket.map(function (x) {
            return { word: x.word, start: x.start, end: x.end };
          })
        });
        bucket = [];
      }
    }
    return segments;
  }

  function VideoEditorController(deps) {
    this.pm = deps.projectManager;
    this.asr = deps.asrEngine;
    this.translator = deps.translationEngine;
    this.notify = deps.notify;
    this.t = deps.t;
    this.onTelemetry = deps.onTelemetry;
    this.setProgress = deps.setProgress;

    this.pcm16k = null;
    this.waveform = null;
    this.mediaIsAudioOnly = true;
    this.mediaUrl = null;
    this.mediaFileName = "";
    this.burnCancelled = false;
    this._rafId = null;
    this._mediaAudioGraph = null;
  }

  VideoEditorController.prototype.initDom = function () {
    var self = this;
    this.els = {
      fileInput: document.getElementById("studioFileInput"),
      btnUpload: document.getElementById("btnStudioUpload"),
      btnSampleEs: document.getElementById("btnStudioSampleEs"),
      btnSampleEn: document.getElementById("btnStudioSampleEn"),
      stageWrap: document.getElementById("studioStageWrap"),
      videoEl: document.getElementById("videoEl"),
      demoCanvas: document.getElementById("demoCanvas"),
      overlayBox: document.getElementById("studioCaptionBox"),
      btnPlay: document.getElementById("btnStudioPlay"),
      scrubber: document.getElementById("studioScrubber"),
      timeLabel: document.getElementById("studioTimeLabel"),
      waveCanvas: document.getElementById("waveformCanvas"),
      vadSummary: document.getElementById("studioVadSummary"),
      studioSrcLang: document.getElementById("studioSrcLang"),
      studioTgtLang: document.getElementById("studioTgtLang"),
      btnRunAsr: document.getElementById("btnRunWhisperAsr"),
      btnRunTrans: document.getElementById("btnRunStudioTranslate"),
      btnAddSeg: document.getElementById("btnAddSegment"),
      segmentsList: document.getElementById("studioSegmentsList"),
      manualScriptInput: document.getElementById("manualScriptTextarea"),
      btnManualAlign: document.getElementById("btnManualVadAlign"),
      selPreset: document.getElementById("stylePresetSelect"),
      selAspect: document.getElementById("styleAspectSelect"),
      inpFontSize: document.getElementById("styleFontSize"),
      inpMarginV: document.getElementById("styleMarginV"),
      inpPrimaryCol: document.getElementById("stylePrimaryColor"),
      inpHighlightCol: document.getElementById("styleHighlightColor"),
      inpOutlineCol: document.getElementById("styleOutlineColor"),
      chkUppercase: document.getElementById("styleUppercase"),
      chkWordHl: document.getElementById("styleWordHighlight"),
      btnExpSrt: document.getElementById("btnExpSrt"),
      btnExpVtt: document.getElementById("btnExpVtt"),
      btnExpAss: document.getElementById("btnExpAss"),
      btnExpCapCut: document.getElementById("btnExpCapCut"),
      btnExpPdr: document.getElementById("btnExpPowerDirector"),
      btnExpProjJson: document.getElementById("btnExpProjectJson"),
      inpImpProjJson: document.getElementById("inpImportProjectJson"),
      btnImpProjJson: document.getElementById("btnImportProjectJson"),
      btnBurnStart: document.getElementById("btnBurnVideoStart"),
      btnBurnCancel: document.getElementById("btnBurnVideoCancel"),
      burnStatus: document.getElementById("burnVideoStatus")
    };

    // Tabs inside Modo B
    var tabBtns = document.querySelectorAll("[data-studio-tab]");
    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-studio-tab");
        tabBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        document.querySelectorAll("[data-studio-pane]").forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-studio-pane") === target);
        });
      });
    });

    this.els.btnUpload.addEventListener("click", function () { self.els.fileInput.click(); });
    this.els.fileInput.addEventListener("change", function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (f) self.loadMediaFile(f);
    });
    this.els.btnSampleEs.addEventListener("click", function () { self.loadBundledRealSample("es"); });
    this.els.btnSampleEn.addEventListener("click", function () { self.loadBundledRealSample("en"); });

    this.els.btnPlay.addEventListener("click", function () { self.togglePlay(); });
    this.els.videoEl.addEventListener("timeupdate", function () { self._syncPlayheadUi(); });
    this.els.videoEl.addEventListener("ended", function () {
      self.els.btnPlay.textContent = "▶";
    });
    this.els.scrubber.addEventListener("input", function () {
      var dur = self.getDuration();
      if (dur > 0) {
        self.els.videoEl.currentTime = (Number(self.els.scrubber.value) / 1000) * dur;
        self._syncPlayheadUi();
      }
    });

    this.els.waveCanvas.addEventListener("click", function (ev) {
      var dur = self.getDuration();
      if (dur <= 0) return;
      var rect = self.els.waveCanvas.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
      self.els.videoEl.currentTime = ratio * dur;
      self._syncPlayheadUi();
    });

    this.els.studioSrcLang.value = this.pm.settings.studioSourceLang || "es";
    this.els.studioTgtLang.value = this.pm.settings.studioTargetLang || "en";
    this.els.studioSrcLang.addEventListener("change", function () {
      self.pm.updateSettings({ studioSourceLang: self.els.studioSrcLang.value });
    });
    this.els.studioTgtLang.addEventListener("change", function () {
      self.pm.updateSettings({ studioTargetLang: self.els.studioTgtLang.value });
    });

    this.els.btnRunAsr.addEventListener("click", function () { self.transcribeLoadedAudio(); });
    this.els.btnRunTrans.addEventListener("click", function () { self.translateAllSegments(); });
    this.els.btnAddSeg.addEventListener("click", function () { self.addBlankSegment(); });
    this.els.btnManualAlign.addEventListener("click", function () { self.alignManualScriptApprox(); });

    this._initStyleControls();
    this._initExportControls();

    this.applyAspectRatio(this.pm.project.aspectRatio || "9:16");
    this.renderSegmentsList();
    this.drawWaveform();
    this._startPreviewLoop();
  };

  VideoEditorController.prototype._initStyleControls = function () {
    var self = this;
    var Presets = global.CaptionsModules.SubtitleRenderer.PRESETS;
    this.els.selPreset.innerHTML = "";
    Object.keys(Presets).forEach(function (k) {
      var opt = document.createElement("option");
      opt.value = k;
      opt.textContent = Presets[k].label;
      self.els.selPreset.appendChild(opt);
    });

    var st = this.pm.project.style;
    this.els.selPreset.value = st.presetId || "hormozi_impact";
    this.els.selAspect.value = this.pm.project.aspectRatio || "9:16";
    this.els.inpFontSize.value = st.fontSize;
    this.els.inpMarginV.value = st.marginV;
    this.els.inpPrimaryCol.value = st.primaryColor;
    this.els.inpHighlightCol.value = st.highlightColor;
    this.els.inpOutlineCol.value = st.outlineColor;
    this.els.chkUppercase.checked = Boolean(st.uppercase);
    this.els.chkWordHl.checked = st.wordHighlight !== false;

    this.els.selPreset.addEventListener("change", function () {
      var pid = self.els.selPreset.value;
      var p = Presets[pid];
      if (!p) return;
      Object.assign(self.pm.project.style, p, { presetId: pid });
      self.els.inpFontSize.value = p.fontSize;
      self.els.inpMarginV.value = p.marginV;
      self.els.inpPrimaryCol.value = p.primaryColor;
      self.els.inpHighlightCol.value = p.highlightColor;
      self.els.inpOutlineCol.value = p.outlineColor;
      self.els.chkUppercase.checked = Boolean(p.uppercase);
      self.els.chkWordHl.checked = Boolean(p.wordHighlight);
      self.pm.saveToStorage();
      self._renderDomOverlay();
    });

    this.els.selAspect.addEventListener("change", function () {
      self.applyAspectRatio(self.els.selAspect.value);
    });

    function syncStyleInputs() {
      var s = self.pm.project.style;
      s.fontSize = Math.max(24, Math.min(110, Number(self.els.inpFontSize.value) || 62));
      s.marginV = Math.max(4, Math.min(45, Number(self.els.inpMarginV.value) || 16));
      s.primaryColor = self.els.inpPrimaryCol.value;
      s.highlightColor = self.els.inpHighlightCol.value;
      s.outlineColor = self.els.inpOutlineCol.value;
      s.uppercase = self.els.chkUppercase.checked;
      s.wordHighlight = self.els.chkWordHl.checked;
      self.pm.saveToStorage();
      self._renderDomOverlay();
    }

    [this.els.inpFontSize, this.els.inpMarginV, this.els.inpPrimaryCol,
     this.els.inpHighlightCol, this.els.inpOutlineCol, this.els.chkUppercase, this.els.chkWordHl]
      .forEach(function (el) { el.addEventListener("input", syncStyleInputs); });
  };

  VideoEditorController.prototype._initExportControls = function () {
    var self = this;
    var Exp = global.CaptionsModules.ExportEngine;

    function getDims() {
      var ar = self.pm.project.aspectRatio;
      if (ar === "16:9") return { w: 1920, h: 1080 };
      if (ar === "1:1") return { w: 1080, h: 1080 };
      return { w: 1080, h: 1920 };
    }

    function requireSegs() {
      if (!self.pm.project.segments.length) {
        self.notify(self.t("msg_no_segments"), "err");
        return false;
      }
      return true;
    }

    this.els.btnExpSrt.addEventListener("click", function () {
      if (!requireSegs()) return;
      Exp.triggerDownload("captions-studio.srt", Exp.buildSrt(self.pm.project.segments, self.pm.project.style, false, 0.02), "text/plain;charset=utf-8", false);
      self.notify("Exportado: captions-studio.srt", "ok");
    });

    this.els.btnExpVtt.addEventListener("click", function () {
      if (!requireSegs()) return;
      Exp.triggerDownload("captions-studio.vtt", Exp.buildVtt(self.pm.project.segments, self.pm.project.style), "text/vtt;charset=utf-8", false);
      self.notify("Exportado: captions-studio.vtt", "ok");
    });

    this.els.btnExpAss.addEventListener("click", function () {
      if (!requireSegs()) return;
      var d = getDims();
      Exp.triggerDownload("captions-studio.ass", Exp.buildAss(self.pm.project.segments, self.pm.project.style, d.w, d.h), "text/plain;charset=utf-8", false);
      self.notify("Exportado: captions-studio.ass (SubStation Alpha)", "ok");
    });

    this.els.btnExpCapCut.addEventListener("click", function () {
      if (!requireSegs()) return;
      var d = getDims();
      var draftJson = Exp.buildCapCutDraftJson(self.pm.project.segments, self.pm.project.style, d.w, d.h);
      var srt = Exp.buildSrt(self.pm.project.segments, self.pm.project.style, true, 0.02);
      var readme = "CAPCUT SUBTITLE PACKAGE (Captions Live & Video Studio v3.0)\r\n" +
        "1. Importa captions.srt en CapCut Desktop (Texto -> Subtítulos locales) o copia draft_content.json en tu carpeta de borrador CapCut.\r\n";
      var zip = Exp.buildZipBlob([
        { name: "draft_content.json", data: draftJson },
        { name: "captions.srt", data: srt },
        { name: "README_CAPCUT.txt", data: readme }
      ]);
      Exp.triggerBlobDownload("capcut-captions-package.zip", zip);
      self.notify("Exportado paquete CapCut (.ZIP)", "ok");
    });

    this.els.btnExpPdr.addEventListener("click", function () {
      if (!requireSegs()) return;
      var xml = "\uFEFF" + Exp.buildPowerDirectorXml(self.pm.project.segments, self.pm.project.style);
      var srt = "\uFEFF" + Exp.buildSrt(self.pm.project.segments, self.pm.project.style, true, 0.035);
      var zip = Exp.buildZipBlob([
        { name: "powerdirector_subtitles.xml", data: xml },
        { name: "powerdirector_utf8bom.srt", data: srt }
      ]);
      Exp.triggerBlobDownload("powerdirector-captions-package.zip", zip);
      self.notify("Exportado paquete CyberLink PowerDirector (.ZIP UTF-8 BOM)", "ok");
    });

    this.els.btnExpProjJson.addEventListener("click", function () {
      Exp.triggerDownload("captions-project-v3.json", self.pm.exportProjectJson(), "application/json;charset=utf-8", false);
      self.notify("Proyecto JSON exportado.", "ok");
    });

    this.els.btnImpProjJson.addEventListener("click", function () {
      self.els.inpImpProjJson.click();
    });
    this.els.inpImpProjJson.addEventListener("change", function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          self.pm.importProjectJson(String(reader.result || ""));
          self.applyAspectRatio(self.pm.project.aspectRatio);
          self.renderSegmentsList();
          self._renderDomOverlay();
          self.notify("Proyecto JSON importado correctamente.", "ok");
        } catch (err) {
          self.notify(err.message, "err");
        }
      };
      reader.readAsText(f);
    });

    this.els.btnBurnStart.addEventListener("click", function () { self.renderBurnedInVideo(); });
    this.els.btnBurnCancel.addEventListener("click", function () {
      self.burnCancelled = true;
    });
  };

  VideoEditorController.prototype.applyAspectRatio = function (ratio) {
    this.pm.project.aspectRatio = ratio;
    this.els.selAspect.value = ratio;
    this.els.stageWrap.classList.remove("ratio-9-16", "ratio-16-9", "ratio-1-1");
    if (ratio === "16:9") this.els.stageWrap.classList.add("ratio-16-9");
    else if (ratio === "1:1") this.els.stageWrap.classList.add("ratio-1-1");
    else this.els.stageWrap.classList.add("ratio-9-16");
    this.pm.saveToStorage();
  };

  VideoEditorController.prototype.getDuration = function () {
    var vd = this.els.videoEl && isFinite(this.els.videoEl.duration) && this.els.videoEl.duration > 0
      ? this.els.videoEl.duration
      : 0;
    return vd || this.pm.project.durationSec || 10;
  };

  VideoEditorController.prototype.loadMediaFile = async function (file) {
    try {
      if (this.mediaUrl) URL.revokeObjectURL(this.mediaUrl);
      this.mediaUrl = URL.createObjectURL(file);
      this.mediaFileName = file.name;
      this.mediaIsAudioOnly = file.type.indexOf("video/") !== 0;

      this.els.videoEl.src = this.mediaUrl;
      this.els.videoEl.style.display = this.mediaIsAudioOnly ? "none" : "block";
      this.els.demoCanvas.style.display = this.mediaIsAudioOnly ? "block" : "none";

      this.setProgress(true, "Decodificando pista de audio a PCM 16 kHz y calculando VAD…", 25);
      var ab = await file.arrayBuffer();
      var decoded = await global.CaptionsModules.AudioProcessing.decodeBlobToMono16k(ab);
      this.pcm16k = decoded.samples;
      this.pm.project.durationSec = Number(decoded.durationSec.toFixed(2));
      this.pm.project.title = file.name.replace(/\.[^.]+$/, "");

      this.waveform = global.CaptionsModules.AudioProcessing.computeWaveformAndVAD(this.pcm16k, 200);
      this.drawWaveform();
      this._updateVadLabel();
      this.setProgress(false, "", 0);
      this.notify("Archivo cargado (" + this.pm.project.durationSec + "s · " + this.waveform.speechIntervals.length + " zonas VAD). Pulsa Transcribir con IA.", "ok");
    } catch (err) {
      this.setProgress(false, "", 0);
      this.notify("Error al decodificar medio: " + (err.message || String(err)), "err");
    }
  };

  VideoEditorController.prototype.loadBundledRealSample = async function (langKey) {
    var sample = global.CaptionsRealAudioSamples && global.CaptionsRealAudioSamples[langKey];
    if (!sample) {
      this.notify("Muestra de audio real no encontrada.", "err");
      return;
    }
    try {
      this.els.studioSrcLang.value = langKey;
      this.els.studioTgtLang.value = langKey === "es" ? "en" : "es";
      this.pm.updateSettings({
        studioSourceLang: langKey,
        studioTargetLang: this.els.studioTgtLang.value
      });

      var resp = await fetch(sample.dataUri);
      var blob = await resp.blob();
      var file = new File([blob], "real_voice_" + langKey + ".mp3", { type: sample.mimeType });
      await this.loadMediaFile(file);
    } catch (err) {
      this.notify("Error cargando muestra real: " + err.message, "err");
    }
  };

  VideoEditorController.prototype._updateVadLabel = function () {
    if (!this.els.vadSummary || !this.waveform) return;
    this.els.vadSummary.textContent = "PCM 16kHz · " + this.pm.project.durationSec.toFixed(2) + "s · " +
      "RMS medio " + this.waveform.meanRmsDb + " dBFS · " +
      this.waveform.speechIntervals.length + " intervalos de voz detectados";
  };

  VideoEditorController.prototype.drawWaveform = function () {
    var c = this.els.waveCanvas;
    if (!c) return;
    var ctx = c.getContext("2d");
    var w = c.width = c.clientWidth || 640;
    var h = c.height = 54;
    ctx.clearRect(0, 0, w, h);

    var dur = this.getDuration();
    if (this.waveform && this.waveform.speechIntervals) {
      ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
      this.waveform.speechIntervals.forEach(function (iv) {
        var x0 = (iv[0] / dur) * w;
        var x1 = (iv[1] / dur) * w;
        ctx.fillRect(x0, 0, Math.max(2, x1 - x0), h);
      });
    }

    var env = (this.waveform && this.waveform.envelope) ? this.waveform.envelope : [];
    if (env.length) {
      var barW = w / env.length;
      for (var i = 0; i < env.length; i++) {
        var bh = Math.max(3, env[i] * (h - 8));
        ctx.fillStyle = env[i] > 0.18 ? "#facc15" : "#475569";
        ctx.fillRect(i * barW, (h - bh) / 2, Math.max(1, barW - 1), bh);
      }
    } else {
      ctx.fillStyle = "#64748b";
      ctx.font = "11px monospace";
      ctx.fillText("Sube un video/audio o carga una muestra real ES/EN para visualizar la onda acústica.", 12, 31);
    }

    // Playhead cursor
    var cur = this.els.videoEl ? this.els.videoEl.currentTime : 0;
    if (dur > 0) {
      var px = (cur / dur) * w;
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(px, 0, 2, h);
    }
  };

  VideoEditorController.prototype.transcribeLoadedAudio = async function () {
    if (!this.pcm16k || !this.pcm16k.length) {
      await this.loadBundledRealSample(this.els.studioSrcLang.value === "en" ? "en" : "es");
      if (!this.pcm16k) return;
    }

    var pid = this.pm.settings.asrProvider;
    if (pid === "webspeech-continuous") {
      pid = "whisper-tiny-local";
      this.notify(this.t("msg_webspeech_fallback_whisper"), "busy");
    }

    try {
      this.els.btnRunAsr.disabled = true;
      this.setProgress(true, "Ejecutando reconocimiento neuronal Whisper con timestamps reales por palabra…", 35);
      if (this.onTelemetry) {
        this.onTelemetry({ state: "busy", statusText: "Transcribiendo audio completo (" + pid + ")…" });
      }

      var t0 = performance.now();
      var srcLang = this.els.studioSrcLang.value || "es";
      var res = await this.asr.transcribeAudioSamples(this.pcm16k, {
        providerId: pid,
        language: srcLang === "auto" ? "es" : srcLang,
        offsetSec: 0,
        cloudConfig: { apiKey: this.pm.getByokApiKey() }
      });

      var elapsedMs = Math.round(performance.now() - t0);
      var rtf = Number((elapsedMs / 1000 / Math.max(0.5, this.pm.project.durationSec)).toFixed(2));

      if (res.hasWordTimestamps && res.words && res.words.length) {
        this.pm.project.segments = groupWordsIntoSegments(res.words, res.language || srcLang, pid);
      } else if (res.text) {
        this.pm.project.segments = [{
          id: "seg_1_" + Date.now(),
          start: res.start || 0,
          end: res.end || this.pm.project.durationSec,
          text: res.text,
          translation: "",
          language: res.language || srcLang,
          hasWordTimestamps: false,
          provenance: "asr-segment",
          providerId: pid,
          words: []
        }];
      } else {
        this.pm.project.segments = [];
      }

      this.pm.saveToStorage();
      this.renderSegmentsList();
      this._renderDomOverlay();
      this.setProgress(false, "", 100);

      if (this.onTelemetry) {
        this.onTelemetry({
          state: "ok",
          latencyMs: elapsedMs,
          rtf: rtf,
          device: this.asr.activeDevice,
          statusText: "ASR completado: " + this.pm.project.segments.length + " segs en " + elapsedMs + "ms (RTF " + rtf + "x)"
        });
      }
      this.notify("Transcripción IA completada (" + (res.words ? res.words.length : 0) + " palabras con timestamps reales).", "ok");
    } catch (err) {
      this.setProgress(false, "", 0);
      this.notify("Error ASR: " + (err.message || String(err)), "err");
      if (this.onTelemetry) this.onTelemetry({ state: "err", statusText: "Error ASR" });
    } finally {
      this.els.btnRunAsr.disabled = false;
    }
  };

  VideoEditorController.prototype.translateAllSegments = async function () {
    var segs = this.pm.project.segments;
    if (!segs.length) {
      this.notify(this.t("msg_no_segments"), "err");
      return;
    }
    this.els.btnRunTrans.disabled = true;
    this.translator.resetContext();
    var srcLang = this.els.studioSrcLang.value || "es";
    var tgtLang = this.els.studioTgtLang.value || "en";

    try {
      for (var i = 0; i < segs.length; i++) {
        var pct = Math.round(((i + 1) / segs.length) * 100);
        this.setProgress(true, "Traduciendo segmento " + (i + 1) + "/" + segs.length + " (" + srcLang.toUpperCase() + " → " + tgtLang.toUpperCase() + ")…", pct);
        var tr = await this.translator.translateFragment(segs[i].text, {
          sourceLang: segs[i].language || srcLang,
          targetLang: tgtLang,
          providerId: this.pm.settings.translationProvider,
          cloudConfig: { apiKey: this.pm.getByokApiKey() }
        });
        segs[i].translation = tr.translation || "";
      }
      this.pm.saveToStorage();
      this.renderSegmentsList();
      this._renderDomOverlay();
      this.notify("Traducción dinámica completada (" + segs.length + " segmentos).", "ok");
    } catch (err) {
      this.notify("Error de traducción: " + (err.message || String(err)), "err");
    } finally {
      this.setProgress(false, "", 0);
      this.els.btnRunTrans.disabled = false;
    }
  };

  VideoEditorController.prototype.alignManualScriptApprox = function () {
    var rawText = String(this.els.manualScriptInput.value || "").trim();
    if (!rawText) {
      this.notify("Escribe o pega un guion manual primero.", "err");
      return;
    }
    var dur = this.getDuration();
    var intervals = (this.waveform && this.waveform.speechIntervals && this.waveform.speechIntervals.length)
      ? this.waveform.speechIntervals
      : [[0.2, Math.max(2.5, dur - 0.2)]];

    var lines = rawText.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (lines.length === 1) {
      // Split single paragraph into 6-word phrases
      var toks = lines[0].split(/\s+/);
      lines = [];
      for (var k = 0; k < toks.length; k += 6) {
        lines.push(toks.slice(k, k + 6).join(" "));
      }
    }

    var totalSpeech = intervals.reduce(function (acc, iv) { return acc + (iv[1] - iv[0]); }, 0) || dur;
    var cursorSec = intervals[0][0];
    var built = [];
    var totalChars = lines.reduce(function (acc, l) { return acc + l.length; }, 0) || 1;

    for (var i = 0; i < lines.length; i++) {
      var share = Math.max(0.8, (lines[i].length / totalChars) * totalSpeech);
      var s0 = Number(cursorSec.toFixed(2));
      var s1 = Number(Math.min(dur, s0 + share).toFixed(2));
      cursorSec = Math.min(dur, s1 + 0.06);
      built.push({
        id: "seg_approx_" + (i + 1) + "_" + Date.now(),
        start: s0,
        end: Math.max(s0 + 0.3, s1),
        text: lines[i],
        translation: "",
        language: this.els.studioSrcLang.value || "es",
        hasWordTimestamps: false, // Honest: never fake word timestamps!
        provenance: "approx-script",
        words: []
      });
    }

    this.pm.project.segments = built;
    this.pm.saveToStorage();
    this.renderSegmentsList();
    this._renderDomOverlay();
    this.notify("Guion distribuido sobre VAD como [GUION-APROX] (sin inventar timestamps por palabra).", "ok");
  };

  VideoEditorController.prototype.addBlankSegment = function () {
    var segs = this.pm.project.segments;
    var lastEnd = segs.length ? segs[segs.length - 1].end : 0;
    segs.push({
      id: "seg_" + (segs.length + 1) + "_" + Date.now(),
      start: Number(lastEnd.toFixed(2)),
      end: Number((lastEnd + 2.2).toFixed(2)),
      text: "Nuevo subtítulo editable",
      translation: "",
      language: this.els.studioSrcLang.value || "es",
      hasWordTimestamps: false,
      provenance: "manual",
      words: []
    });
    this.pm.saveToStorage();
    this.renderSegmentsList();
  };

  VideoEditorController.prototype.receiveLiveSegments = function (liveSegments) {
    this.pm.project.segments = JSON.parse(JSON.stringify(liveSegments));
    if (liveSegments.length) {
      this.pm.project.durationSec = Math.max(this.pm.project.durationSec || 0, liveSegments[liveSegments.length - 1].end + 0.5);
    }
    this.pm.saveToStorage();
    this.renderSegmentsList();
    this._renderDomOverlay();
    this.notify(this.t("msg_sent_to_studio"), "ok");
  };

  VideoEditorController.prototype.renderSegmentsList = function () {
    var self = this;
    var list = this.els.segmentsList;
    if (!list) return;
    list.innerHTML = "";
    var segs = this.pm.project.segments;

    if (!segs.length) {
      var empty = document.createElement("div");
      empty.style.color = "var(--muted)";
      empty.style.fontSize = "13px";
      empty.style.padding = "12px 4px";
      empty.textContent = "Carga un video/audio (o muestra de voz real ES/EN) y pulsa «Transcribir Audio con IA (Whisper)» para obtener subtítulos con tiempos reales palabra por palabra.";
      list.appendChild(empty);
      return;
    }

    segs.forEach(function (seg, idx) {
      var item = document.createElement("div");
      item.className = "seg-item";
      item.setAttribute("data-seg-id", seg.id);

      var top = document.createElement("div");
      top.className = "seg-top";

      var num = document.createElement("span");
      num.className = "seg-idx";
      num.textContent = "#" + (idx + 1);

      var times = document.createElement("div");
      times.className = "seg-times";
      var inStart = document.createElement("input");
      inStart.type = "number";
      inStart.step = "0.05";
      inStart.min = "0";
      inStart.value = Number(seg.start).toFixed(2);
      inStart.setAttribute("aria-label", "Inicio segmento " + (idx + 1));

      var sep = document.createElement("span");
      sep.textContent = "→";
      sep.style.color = "var(--muted)";

      var inEnd = document.createElement("input");
      inEnd.type = "number";
      inEnd.step = "0.05";
      inEnd.min = "0.1";
      inEnd.value = Number(seg.end).toFixed(2);
      inEnd.setAttribute("aria-label", "Fin segmento " + (idx + 1));

      inStart.addEventListener("change", function () {
        seg.start = Math.max(0, Number(inStart.value) || 0);
        if (seg.end <= seg.start) seg.end = Number((seg.start + 0.3).toFixed(2));
        self.pm.saveToStorage();
      });
      inEnd.addEventListener("change", function () {
        seg.end = Math.max(seg.start + 0.2, Number(inEnd.value) || (seg.start + 1));
        self.pm.saveToStorage();
      });

      times.appendChild(inStart);
      times.appendChild(sep);
      times.appendChild(inEnd);

      var prov = document.createElement("span");
      var isRealWord = Boolean(seg.hasWordTimestamps && seg.words && seg.words.length);
      prov.className = "prov-tag" + (isRealWord ? " real-word" : "");
      if (isRealWord) prov.textContent = "ASR-PALABRA (" + seg.words.length + "w)";
      else if (seg.provenance === "approx-script") prov.textContent = "GUION-APROX";
      else if (seg.provenance === "edited") prov.textContent = "EDITADO";
      else prov.textContent = "ASR-SEGMENTO";

      var btnSeek = document.createElement("button");
      btnSeek.type = "button";
      btnSeek.className = "btn btn-sm";
      btnSeek.textContent = "▶ Ir";
      btnSeek.addEventListener("click", function () {
        if (self.els.videoEl) {
          self.els.videoEl.currentTime = seg.start;
          self._syncPlayheadUi();
        }
      });

      var btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "btn btn-sm";
      btnDel.style.marginLeft = "auto";
      btnDel.textContent = "✕";
      btnDel.addEventListener("click", function () {
        self.pm.project.segments.splice(idx, 1);
        self.pm.saveToStorage();
        self.renderSegmentsList();
        self._renderDomOverlay();
      });

      top.appendChild(num);
      top.appendChild(times);
      top.appendChild(prov);
      top.appendChild(btnSeek);
      top.appendChild(btnDel);

      var inpText = document.createElement("input");
      inpText.type = "text";
      inpText.style.width = "100%";
      inpText.style.marginBottom = "6px";
      inpText.value = seg.text;
      inpText.placeholder = "Texto del subtítulo…";
      inpText.addEventListener("change", function () {
        var newTxt = inpText.value.trim();
        var newTokens = newTxt.split(/\s+/).filter(Boolean);
        if (seg.hasWordTimestamps && seg.words && seg.words.length === newTokens.length) {
          for (var wIdx = 0; wIdx < newTokens.length; wIdx++) {
            seg.words[wIdx].word = newTokens[wIdx];
          }
        } else {
          // Honest provenance: if token count changed manually, drop word-level claim
          seg.hasWordTimestamps = false;
          seg.words = [];
          seg.provenance = "edited";
        }
        seg.text = newTxt;
        self.pm.saveToStorage();
        self.renderSegmentsList();
        self._renderDomOverlay();
      });

      var inpTrans = document.createElement("input");
      inpTrans.type = "text";
      inpTrans.style.width = "100%";
      inpTrans.style.borderColor = "rgba(34, 211, 238, 0.38)";
      inpTrans.value = seg.translation || "";
      inpTrans.placeholder = "Traducción dinámica (opcional)…";
      inpTrans.addEventListener("change", function () {
        seg.translation = inpTrans.value.trim();
        self.pm.saveToStorage();
        self._renderDomOverlay();
      });

      item.appendChild(top);
      item.appendChild(inpText);
      item.appendChild(inpTrans);

      if (isRealWord) {
        var chips = document.createElement("div");
        chips.className = "word-chips";
        seg.words.forEach(function (w) {
          var ch = document.createElement("span");
          ch.className = "word-chip";
          ch.textContent = w.word + " [" + w.start.toFixed(2) + "-" + w.end.toFixed(2) + "s]";
          chips.appendChild(ch);
        });
        item.appendChild(chips);
      }

      list.appendChild(item);
    });
  };

  VideoEditorController.prototype.togglePlay = function () {
    var v = this.els.videoEl;
    if (!v || !v.src) {
      this.notify("Carga primero un archivo de video/audio o una muestra de voz real.", "err");
      return;
    }
    if (v.paused) {
      v.play().catch(function () {});
      this.els.btnPlay.textContent = "⏸";
    } else {
      v.pause();
      this.els.btnPlay.textContent = "▶";
    }
  };

  VideoEditorController.prototype._syncPlayheadUi = function () {
    var dur = this.getDuration();
    var cur = this.els.videoEl ? (this.els.videoEl.currentTime || 0) : 0;
    if (dur > 0 && this.els.scrubber) {
      this.els.scrubber.value = Math.round((cur / dur) * 1000);
    }
    if (this.els.timeLabel) {
      this.els.timeLabel.textContent = cur.toFixed(2) + "s / " + dur.toFixed(2) + "s";
    }
    this.drawWaveform();
    this._renderDomOverlay();
  };

  VideoEditorController.prototype._findActiveSegment = function (t) {
    var segs = this.pm.project.segments;
    for (var i = 0; i < segs.length; i++) {
      if (t >= segs[i].start && t <= segs[i].end + 0.04) return segs[i];
    }
    return null;
  };

  VideoEditorController.prototype._paintAudioBackingCanvas = function (ctx, w, h, t) {
    var grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#0b1120");
    grad.addColorStop(1, "#172036");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle acoustic wave bars driven by real decoded envelope
    if (this.waveform && this.waveform.envelope && this.waveform.envelope.length) {
      var env = this.waveform.envelope;
      var dur = this.getDuration();
      var centerIdx = Math.floor((t / Math.max(0.1, dur)) * env.length);
      var bars = 36;
      var spanW = w * 0.68;
      var xStart = (w - spanW) / 2;
      var step = spanW / bars;
      for (var b = 0; b < bars; b++) {
        var eIdx = Math.max(0, Math.min(env.length - 1, centerIdx - 18 + b));
        var amp = env[eIdx] || 0.05;
        var bh = Math.max(6, amp * h * 0.22);
        ctx.fillStyle = b === 18 ? "#facc15" : "rgba(34, 211, 238, 0.38)";
        ctx.fillRect(xStart + b * step, h * 0.42 - bh / 2, Math.max(3, step - 4), bh);
      }
    }
  };

  VideoEditorController.prototype._startPreviewLoop = function () {
    var self = this;
    function tick() {
      if (self.mediaIsAudioOnly && self.els.demoCanvas) {
        var c = self.els.demoCanvas;
        var ar = self.pm.project.aspectRatio;
        var cw = ar === "16:9" ? 640 : 360;
        var ch = ar === "16:9" ? 360 : (ar === "1:1" ? 360 : 640);
        if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
        var ctx = c.getContext("2d");
        var t = self.els.videoEl ? (self.els.videoEl.currentTime || 0) : 0;
        self._paintAudioBackingCanvas(ctx, cw, ch, t);
      }
      if (self.els.videoEl && !self.els.videoEl.paused) {
        self._renderDomOverlay();
      }
      self._rafId = requestAnimationFrame(tick);
    }
    this._rafId = requestAnimationFrame(tick);
  };

  VideoEditorController.prototype._renderDomOverlay = function () {
    var box = this.els.overlayBox;
    if (!box) return;
    var t = this.els.videoEl ? (this.els.videoEl.currentTime || 0) : 0;
    var active = this._findActiveSegment(t);
    var st = this.pm.project.style;

    box.parentElement.style.bottom = st.marginV + "%";
    if (!active) {
      box.innerHTML = "";
      box.style.background = "transparent";
      return;
    }

    var scalePx = Math.max(15, Math.round(st.fontSize * 0.34));
    box.style.fontSize = scalePx + "px";
    box.style.fontWeight = "800";
    box.style.background = "rgba(9, 11, 16, " + (st.bgAlpha || 0.25) + ")";
    box.style.textShadow = "0 2px 6px " + st.outlineColor + ", 0 0 3px " + st.outlineColor;

    var hasRealWords = Boolean(active.hasWordTimestamps && active.words && active.words.length);
    var html = "";
    if (hasRealWords) {
      for (var i = 0; i < active.words.length; i++) {
        var w = active.words[i];
        var nextStart = (i + 1 < active.words.length) ? active.words[i + 1].start : (active.end + 0.05);
        var isAct = st.wordHighlight && ((t >= w.start && t < nextStart) || (i === 0 && t < w.end));
        var disp = st.uppercase ? w.word.toUpperCase() : w.word;
        var col = isAct ? st.highlightColor : st.primaryColor;
        html += "<span class='cap-word" + (isAct ? " is-active" : "") + "' style='color:" + col + "'>" +
          disp.replace(/</g, "&lt;") + "</span> ";
      }
    } else {
      var plain = st.uppercase ? active.text.toUpperCase() : active.text;
      html += "<span style='color:" + st.primaryColor + "'>" + plain.replace(/</g, "&lt;") + "</span>";
    }

    if (active.translation) {
      html += "<span class='cap-translation' style='color:#22d3ee'>" +
        active.translation.replace(/</g, "&lt;") + "</span>";
    }
    box.innerHTML = html;
  };

  /* -------- Full-Duration Burned-In Video Renderer (No 30s Cutoff!) -------- */
  VideoEditorController.prototype.renderBurnedInVideo = async function () {
    var self = this;
    var v = this.els.videoEl;
    if (!v || !v.src) {
      this.notify("Carga primero un video o muestra de audio.", "err");
      return;
    }
    if (!this.pm.project.segments.length) {
      this.notify(this.t("msg_no_segments"), "err");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      this.notify("MediaRecorder no está soportado en este navegador.", "err");
      return;
    }

    var ar = this.pm.project.aspectRatio;
    var outW = ar === "16:9" ? 1280 : (ar === "1:1" ? 1080 : 720);
    var outH = ar === "16:9" ? 720 : (ar === "1:1" ? 1080 : 1280);

    var renderCanvas = document.createElement("canvas");
    renderCanvas.width = outW;
    renderCanvas.height = outH;
    var rCtx = renderCanvas.getContext("2d");

    var canvasStream = renderCanvas.captureStream(30);

    // Preserve audio track via Web Audio API MediaElementSource (reusable single graph per <video> element)
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!this._mediaAudioGraph) {
        var actx = new AudioCtx();
        var srcNode = actx.createMediaElementSource(v);
        var destNode = actx.createMediaStreamDestination();
        srcNode.connect(destNode);
        srcNode.connect(actx.destination);
        this._mediaAudioGraph = { actx: actx, destNode: destNode };
      }
      if (this._mediaAudioGraph.actx.state === "suspended") {
        await this._mediaAudioGraph.actx.resume();
      }
      var aTracks = this._mediaAudioGraph.destNode.stream.getAudioTracks();
      if (aTracks.length) canvasStream.addTrack(aTracks[0]);
    }

    var mimeCandidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
      "video/mp4"
    ];
    var chosenMime = "";
    for (var m = 0; m < mimeCandidates.length; m++) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mimeCandidates[m])) {
        chosenMime = mimeCandidates[m];
        break;
      }
    }

    this.burnCancelled = false;
    this.els.btnBurnStart.disabled = true;
    this.els.btnBurnCancel.style.display = "inline-flex";

    var chunks = [];
    var recorder = new MediaRecorder(canvasStream, chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 4500000 } : undefined);
    recorder.ondataavailable = function (ev) {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    var totalDur = this.getDuration();
    v.pause();
    v.currentTime = 0;

    await new Promise(function (resolve) {
      var onSeeked = function () { v.removeEventListener("seeked", onSeeked); resolve(); };
      v.addEventListener("seeked", onSeeked);
      setTimeout(resolve, 250);
    });

    return new Promise(function (resolve) {
      var paintTimer = null;

      function paintFrame() {
        var cur = v.currentTime || 0;
        if (!self.mediaIsAudioOnly && v.videoWidth > 0) {
          rCtx.fillStyle = "#000000";
          rCtx.fillRect(0, 0, outW, outH);
          var scale = Math.min(outW / v.videoWidth, outH / v.videoHeight);
          var dw = v.videoWidth * scale;
          var dh = v.videoHeight * scale;
          rCtx.drawImage(v, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
        } else {
          self._paintAudioBackingCanvas(rCtx, outW, outH, cur);
        }

        var activeSeg = self._findActiveSegment(cur);
        global.CaptionsModules.SubtitleRenderer.paintCaptionsOnCanvas(rCtx, outW, outH, cur, activeSeg, self.pm.project.style);

        var pct = Math.min(100, Math.round((cur / Math.max(0.1, totalDur)) * 100));
        self.els.burnStatus.textContent = "Renderizando duración completa: " + pct + "% (" + cur.toFixed(1) + "s / " + totalDur.toFixed(1) + "s)";
        self.setProgress(true, self.els.burnStatus.textContent, pct);

        if (self.burnCancelled) {
          clearInterval(paintTimer);
          v.pause();
          if (recorder.state !== "inactive") recorder.stop();
        }
      }

      recorder.onstop = function () {
        clearInterval(paintTimer);
        self.els.btnBurnStart.disabled = false;
        self.els.btnBurnCancel.style.display = "none";
        self.setProgress(false, "", 0);

        if (self.burnCancelled) {
          self.els.burnStatus.textContent = "Renderizado cancelado por el usuario.";
          self.notify("Renderizado cancelado.", "busy");
          resolve();
          return;
        }

        var ext = chosenMime.indexOf("mp4") !== -1 ? "mp4" : "webm";
        var outBlob = new Blob(chunks, { type: chosenMime || "video/webm" });
        global.CaptionsModules.ExportEngine.triggerBlobDownload("captions-burned-full." + ext, outBlob);
        self.els.burnStatus.textContent = "Video completo exportado (" + totalDur.toFixed(1) + "s · " + (outBlob.size / 1024).toFixed(0) + " KB).";
        self.notify("Video con subtítulos quemados descargado (." + ext.toUpperCase() + ").", "ok");
        resolve();
      };

      v.onended = function () {
        if (recorder.state !== "inactive") recorder.stop();
      };

      recorder.start(200);
      paintTimer = setInterval(paintFrame, 33);
      v.play().catch(function (err) {
        self.burnCancelled = true;
        if (recorder.state !== "inactive") recorder.stop();
        self.notify("Error iniciando reproducción para renderizado: " + err.message, "err");
      });
    });
  };

  /* ==========================================================================
   * MODULE 11: AppShell, Bilingual i18n, Settings Modal & PWA v3.0 Manager
   * ========================================================================== */
  function AppShell() {
    var self = this;
    this.pm = new global.CaptionsModules.ProjectManager();

    this.asr = new global.CaptionsModules.ASREngine({
      onProgress: function (p) {
        var pct = typeof p.progress === "number" ? Math.round(p.progress) : 50;
        var fname = p.file ? (" (" + p.file.split("/").pop() + ")") : "";
        self.setProgress(true, "Descargando / compilando ONNX" + fname + ": " + pct + "%", pct);
        if (pct >= 100) {
          setTimeout(function () { self.setProgress(false, "", 0); }, 700);
        }
      },
      onStatus: function (st) {
        self.updateTelemetry({ state: "ok", device: st.device, statusText: st.message });
      }
    });
    this.asr.providerId = this.pm.settings.asrProvider;
    this.asr.devicePref = this.pm.settings.devicePref;

    this.translator = new global.CaptionsModules.TranslationEngine(this.asr);
    this.translator.providerId = this.pm.settings.translationProvider;

    this.t = function (key) {
      var lang = self.pm.settings.uiLang === "en" ? "en" : "es";
      return (I18N[lang] && I18N[lang][key]) || (I18N.es[key]) || key;
    };

    this.live = new global.CaptionsModules.LiveCaptionsController({
      projectManager: this.pm,
      asrEngine: this.asr,
      translationEngine: this.translator,
      notify: function (m, k) { self.notify(m, k); },
      t: this.t,
      onTelemetry: function (d) { self.updateTelemetry(d); },
      onSendToStudio: function (segs) {
        self.switchMode("studio");
        self.studio.receiveLiveSegments(segs);
      }
    });

    this.studio = new VideoEditorController({
      projectManager: this.pm,
      asrEngine: this.asr,
      translationEngine: this.translator,
      notify: function (m, k) { self.notify(m, k); },
      t: this.t,
      onTelemetry: function (d) { self.updateTelemetry(d); },
      setProgress: function (vis, lbl, pct) { self.setProgress(vis, lbl, pct); }
    });
  }

  AppShell.prototype.init = function () {
    var self = this;
    document.documentElement.setAttribute("data-theme", this.pm.settings.theme || "obsidian");

    this.live.initDom();
    this.studio.initDom();
    this._initTopbarAndSettings();
    this.applyLanguage(this.pm.settings.uiLang || "es");
    this.switchMode(this.pm.settings.activeMode || "live");
    this.updateTelemetry({ state: "ok", statusText: this.t("hud_ready") });
    this._registerServiceWorker();
  };

  AppShell.prototype._initTopbarAndSettings = function () {
    var self = this;
    var btnModeLive = document.getElementById("btnModeLive");
    var btnModeStudio = document.getElementById("btnModeStudio");
    var btnLangSwitch = document.getElementById("btnLangSwitch");
    var btnThemeSwitch = document.getElementById("btnThemeSwitch");
    var btnOpenSettings = document.getElementById("btnOpenSettings");
    var modal = document.getElementById("settingsModal");
    var btnCloseSettings = document.getElementById("btnCloseSettings");

    btnModeLive.addEventListener("click", function () { self.switchMode("live"); });
    btnModeStudio.addEventListener("click", function () { self.switchMode("studio"); });

    btnLangSwitch.addEventListener("click", function () {
      var next = self.pm.settings.uiLang === "es" ? "en" : "es";
      self.applyLanguage(next);
    });

    btnThemeSwitch.addEventListener("click", function () {
      var nextTheme = self.pm.settings.theme === "obsidian" ? "paper" : "obsidian";
      self.pm.updateSettings({ theme: nextTheme });
      document.documentElement.setAttribute("data-theme", nextTheme);
    });

    // Settings Modal population
    var selAsr = document.getElementById("setAsrProvider");
    var selDev = document.getElementById("setDevicePref");
    var inpWin = document.getElementById("setChunkWindow");
    var inpOvl = document.getElementById("setChunkOverlap");
    var selTr = document.getElementById("setTransProvider");
    var inpKey = document.getElementById("setByokKey");
    var btnPreload = document.getElementById("btnPreloadAsr");
    var btnClearKey = document.getElementById("btnClearByokKey");

    function populateProviderOptions() {
      var isEn = self.pm.settings.uiLang === "en";
      selAsr.innerHTML = "";
      var asrProviders = global.CaptionsModules.ASREngine.PROVIDERS;
      Object.keys(asrProviders).forEach(function (k) {
        var o = document.createElement("option");
        o.value = k;
        o.textContent = isEn ? asrProviders[k].labelEn : asrProviders[k].labelEs;
        selAsr.appendChild(o);
      });
      selAsr.value = self.pm.settings.asrProvider;

      selTr.innerHTML = "";
      var trProviders = global.CaptionsModules.TranslationEngine.PROVIDERS;
      Object.keys(trProviders).forEach(function (k) {
        var o = document.createElement("option");
        o.value = k;
        o.textContent = isEn ? trProviders[k].labelEn : trProviders[k].labelEs;
        selTr.appendChild(o);
      });
      selTr.value = self.pm.settings.translationProvider;
    }

    this._refreshProviderDropdowns = populateProviderOptions;
    populateProviderOptions();

    selDev.value = this.pm.settings.devicePref || "auto";
    inpWin.value = this.pm.settings.chunkWindowSec || 4.2;
    inpOvl.value = this.pm.settings.chunkOverlapSec || 1.2;
    inpKey.value = this.pm.getByokApiKey();

    btnOpenSettings.addEventListener("click", function () {
      inpKey.value = self.pm.getByokApiKey();
      modal.classList.add("open");
    });

    btnCloseSettings.addEventListener("click", function () {
      var newAsr = selAsr.value;
      var newDev = selDev.value;
      var newWin = Math.max(2.2, Math.min(10, Number(inpWin.value) || 4.2));
      var newOvl = Math.max(0.5, Math.min(2.5, Number(inpOvl.value) || 1.2));
      var newTr = selTr.value;

      self.pm.updateSettings({
        asrProvider: newAsr,
        devicePref: newDev,
        chunkWindowSec: newWin,
        chunkOverlapSec: newOvl,
        translationProvider: newTr
      });
      self.pm.setByokApiKey(inpKey.value);
      self.asr.providerId = newAsr;
      self.asr.devicePref = newDev;
      self.translator.providerId = newTr;
      self.updateTelemetry({ state: "ok" });
      modal.classList.remove("open");
      self.notify(self.pm.settings.uiLang === "en" ? "Engine settings saved." : "Configuración de motores guardada.", "ok");
    });

    modal.addEventListener("click", function (ev) {
      if (ev.target === modal) modal.classList.remove("open");
    });

    btnClearKey.addEventListener("click", function () {
      inpKey.value = "";
      self.pm.setByokApiKey("");
      self.notify("API Key eliminada de sessionStorage.", "ok");
    });

    btnPreload.addEventListener("click", async function () {
      try {
        btnPreload.disabled = true;
        self.asr.devicePref = selDev.value;
        var res = await self.asr.preloadLocalModel(selAsr.value);
        self.notify("Modelo listo en Web Worker (" + (res.device || "wasm").toUpperCase() + ").", "ok");
      } catch (err) {
        self.notify("Error precargando modelo: " + err.message, "err");
      } finally {
        btnPreload.disabled = false;
      }
    });
  };

  AppShell.prototype.switchMode = function (mode) {
    var m = mode === "studio" ? "studio" : "live";
    this.pm.updateSettings({ activeMode: m });
    document.getElementById("btnModeLive").classList.toggle("active", m === "live");
    document.getElementById("btnModeStudio").classList.toggle("active", m === "studio");
    document.getElementById("workspaceLive").classList.toggle("active", m === "live");
    document.getElementById("workspaceStudio").classList.toggle("active", m === "studio");
    if (m === "studio") {
      this.studio.drawWaveform();
    }
  };

  AppShell.prototype.applyLanguage = function (lang) {
    var l = lang === "en" ? "en" : "es";
    this.pm.updateSettings({ uiLang: l });
    document.documentElement.lang = l;

    var btnLang = document.getElementById("btnLangSwitch");
    if (btnLang) btnLang.textContent = l === "es" ? "ES / EN" : "EN / ES";

    var self = this;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      var val = self.t(k);
      if (val) el.textContent = val;
    });

    if (this._refreshProviderDropdowns) this._refreshProviderDropdowns();
    if (!this.live.isRunning && !this.live.segments.length && this.live.els.stageOrig) {
      this.live.els.stageOrig.textContent = this.t("stage_idle_prompt");
    }
    this.live.renderFeeds();
    this.live.renderHistory();
  };

  AppShell.prototype.updateTelemetry = function (info) {
    info = info || {};
    var pillAsr = document.getElementById("hudAsrPill");
    var pillTrans = document.getElementById("hudTransPill");
    var pillDevice = document.getElementById("hudDevicePill");
    var pillStatus = document.getElementById("hudStatusPill");

    if (pillAsr) pillAsr.textContent = "ASR: " + this.pm.settings.asrProvider;
    if (pillTrans) pillTrans.textContent = "TRAD: " + this.pm.settings.translationProvider;
    var hasWebGpu = typeof navigator !== "undefined" && Boolean(navigator.gpu);
    var devLabel = info.device ? info.device.toUpperCase() : (hasWebGpu ? "WEBGPU/WASM" : "WASM");
    if (pillDevice) pillDevice.textContent = "HW: " + devLabel;

    if (pillStatus) {
      if (info.statusText) pillStatus.textContent = info.statusText;
      pillStatus.classList.remove("ok", "busy", "err");
      pillStatus.classList.add(info.state || "ok");
    }
  };

  AppShell.prototype.setProgress = function (visible, label, pct) {
    var strip = document.getElementById("modelProgressStrip");
    var lbl = document.getElementById("modelProgressLabel");
    var fill = document.getElementById("modelProgressFill");
    if (!strip) return;
    strip.classList.toggle("active", Boolean(visible));
    if (lbl && label) lbl.textContent = label;
    if (fill && typeof pct === "number") fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
  };

  AppShell.prototype.notify = function (msg, kind) {
    var banner = document.getElementById("toastBanner");
    if (!banner) return;
    banner.textContent = msg;
    banner.style.borderColor = kind === "err" ? "var(--danger)" : (kind === "busy" ? "var(--accent)" : "var(--emerald)");
    banner.classList.add("visible");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(function () {
      banner.classList.remove("visible");
    }, 4200);
  };

  AppShell.prototype._registerServiceWorker = function () {
    var self = this;
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./ai-captions-sw.js", { scope: "./" }).then(function (reg) {
        reg.addEventListener("updatefound", function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", function () {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              self.notify("Nueva versión v3.0 instalada en caché PWA.", "ok");
            }
          });
        });
      }).catch(function () {});
    });
  };

  global.CaptionsModules = global.CaptionsModules || {};
  global.CaptionsModules.VideoEditorController = VideoEditorController;
  global.CaptionsModules.AppShell = AppShell;

  document.addEventListener("DOMContentLoaded", function () {
    global.CaptionsLiveApp = new AppShell();
    global.CaptionsLiveApp.init();
  });
})(window);
