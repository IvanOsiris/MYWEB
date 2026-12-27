/* ==========================================================================
   VOKTRIA — Interactive Voice AI Simulator, DTMF Synth & Capacity Calculator (js/interactions.js)
   ========================================================================== */
(function () {
  'use strict';

  var FALLBACK_SCENARIOS = [
    {
      id: 'inbound-citas',
      title: 'Atención Entrante & Agendamiento 24/7',
      industry: 'Ventas B2B, Telecom y Servicios Corporativos',
      lang: 'es-MX',
      slaTargetSec: 2,
      intent: 'BOOK_APPOINTMENT',
      crmAction: 'Cita registrada + Confirmación enviada por WhatsApp',
      qaScore: '98/100',
      turns: [
        { speaker: 'VOKTRIA IA', lang: 'es-MX', time: '00:01', text: 'Gracias por comunicarte. Hablas con VOKTRIA, asistente telefónico automatizado. ¿Deseas agendar una cita, consultar estatus o hablar con un especialista?' },
        { speaker: 'Cliente', lang: 'es-MX', time: '00:07', text: 'Hola, necesito agendar una sesión comercial para mañana después de las cuatro de la tarde.' },
        { speaker: 'VOKTRIA IA', lang: 'es-MX', time: '00:11', text: 'Con gusto. Tengo disponibilidad mañana a las 16:30 y a las 17:15 horas. ¿Cuál horario prefieres que reserve a tu nombre?' },
        { speaker: 'Cliente', lang: 'es-MX', time: '00:17', text: 'A las 16:30 está perfecto, a nombre de Mariana López.' },
        { speaker: 'VOKTRIA IA', lang: 'es-MX', time: '00:21', text: 'Listo, Mariana. Tu cita quedó confirmada mañana a las 16:30. Acabo de enviarte el folio al CRM y la confirmación directa a tu WhatsApp.' }
      ]
    },
    {
      id: 'soporte-sla',
      title: 'Soporte Técnico & Escalamiento Híbrido',
      industry: 'Telecomunicaciones, SaaS y E-Commerce',
      lang: 'es-MX',
      slaTargetSec: 2,
      intent: 'PRIORITY_ESCALATION',
      crmAction: 'Ticket prioritario TCK-VOK-409 + Contexto transferido a agente',
      qaScore: '96/100',
      turns: [
        { speaker: 'Cliente', lang: 'es-MX', time: '00:01', text: 'Mi enlace empresarial lleva veinte minutos sin respuesta y tengo la operación detenida, necesito soporte urgente.' },
        { speaker: 'VOKTRIA IA', lang: 'es-MX', time: '00:05', text: 'Entiendo la urgencia. Ya identifiqué tu cuenta corporativa por tu número telefónico y ejecuté diagnóstico sobre tu nodo principal.' },
        { speaker: 'VOKTRIA IA', lang: 'es-MX', time: '00:10', text: 'Generé el ticket crítico TCK-VOK-409 con prioridad SLA nivel 1 y te transfiero en este instante con un ingeniero senior sin que tengas que repetir ningún dato.' }
      ]
    },
    {
      id: 'bilingual-us',
      title: 'Bilingual US/LATAM Customer Care (EN-US)',
      industry: 'Operaciones B2B/B2C Bilingües',
      lang: 'en-US',
      slaTargetSec: 1,
      intent: 'ORDER_RESOLUTION',
      crmAction: 'Bilingual transcript synced + Instant CRM update',
      qaScore: '97/100',
      turns: [
        { speaker: 'VOKTRIA AI', lang: 'en-US', time: '00:01', text: "Hello! You've reached VOKTRIA Automated Contact Desk. How can I help you with your account or order today?" },
        { speaker: 'Caller', lang: 'en-US', time: '00:06', text: 'Hi, I need to verify the delivery window for commercial shipment 8490 and update our receiving contact.' },
        { speaker: 'VOKTRIA AI', lang: 'en-US', time: '00:11', text: "Shipment 8490 is scheduled for delivery today between 2:00 PM and 4:00 PM. I've unlocked the receiving contact field in your CRM record and sent a live tracking link." }
      ]
    }
  ];

  var DTMF_FREQS = {
    '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
    '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
    '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
    '*': [941, 1209], '0': [941, 1336], '#': [941, 1477]
  };

  var audioCtx = null;

  function playDtmfTone(digit) {
    var pair = DTMF_FREQS[digit];
    if (!pair) return;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;
      var gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      gain.connect(audioCtx.destination);

      pair.forEach(function (freq) {
        var osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.16);
      });
    } catch (e) {
      /* Audio gesture restricted — fail silently */
    }
  }

  function initSimulator() {
    var feed = document.getElementById('simTranscriptFeed');
    var tabsWrap = document.getElementById('simScenarioTabs');
    var playBtn = document.getElementById('simPlayVoiceBtn');
    var stopBtn = document.getElementById('simStopVoiceBtn');
    var waveBox = document.getElementById('simWaveBars');
    var statusText = document.getElementById('simLiveStatus');
    var intentNode = document.getElementById('simIntentVal');
    var crmNode = document.getElementById('simCrmVal');
    var qaNode = document.getElementById('simQaVal');
    var dtmfReadout = document.getElementById('dtmfReadout');

    if (!feed || !tabsWrap) return;

    var scenarios = FALLBACK_SCENARIOS.slice();
    var activeIndex = 0;
    var simTimers = [];

    function clearPlayback() {
      simTimers.forEach(function (t) { clearTimeout(t); });
      simTimers = [];
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (e) {}
      if (waveBox) waveBox.classList.remove('is-speaking');
      if (statusText) statusText.textContent = 'MODO DEMO · LÍNEA LISTA';
    }

    function renderScenario(idx) {
      clearPlayback();
      activeIndex = idx;
      var sc = scenarios[idx] || scenarios[0];

      tabsWrap.querySelectorAll('.scenario-tab').forEach(function (btn, bIdx) {
        btn.setAttribute('aria-selected', bIdx === idx ? 'true' : 'false');
      });

      feed.innerHTML = '';
      sc.turns.forEach(function (turn) {
        var isAi = turn.speaker.indexOf('VOKTRIA') !== -1;
        var item = document.createElement('div');
        item.className = 'transcript-turn' + (isAi ? ' is-ai' : '');

        var meta = document.createElement('div');
        meta.className = 'turn-meta';
        var spk = document.createElement('span');
        spk.textContent = turn.speaker + ' [' + turn.lang + ']';
        var tm = document.createElement('span');
        tm.textContent = 'T+' + turn.time;
        meta.appendChild(spk);
        meta.appendChild(tm);

        var txt = document.createElement('p');
        txt.textContent = turn.text;

        item.appendChild(meta);
        item.appendChild(txt);
        feed.appendChild(item);
      });

      if (intentNode) intentNode.textContent = sc.intent;
      if (crmNode) crmNode.textContent = sc.crmAction;
      if (qaNode) qaNode.textContent = sc.qaScore + ' (Respuesta <= ' + sc.slaTargetSec + 's)';
    }

    /* Fetch scenarios.json progressively while rendering immediate fallback */
    renderScenario(0);
    fetch(window.location.pathname.indexOf('/voktria/') !== -1 ? '../assets/media/scenarios.json' : './assets/media/scenarios.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.scenarios) && data.scenarios.length > 0) {
          scenarios = data.scenarios;
          renderScenario(activeIndex);
        }
      })
      .catch(function () {
        /* Static fallback already rendered */
      });

    tabsWrap.querySelectorAll('.scenario-tab').forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        renderScenario(idx);
        if (window.voktriaTrack) {
          window.voktriaTrack('simulator_scenario_select', { scenario: (scenarios[idx] || {}).id });
        }
      });
    });

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        clearPlayback();
        var sc = scenarios[activeIndex] || scenarios[0];
        playDtmfTone('1');
        if (waveBox) waveBox.classList.add('is-speaking');
        if (statusText) statusText.textContent = 'SIMULACIÓN DE VOZ ACTIVA (' + sc.lang + ')';

        if (window.voktriaTrack) {
          window.voktriaTrack('voice_demo_start', { scenario: sc.id, lang: sc.lang });
        }

        if ('speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function') {
          try {
            var aiTurn = sc.turns.find(function (t) { return t.speaker.indexOf('VOKTRIA') !== -1; }) || sc.turns[0];
            var utter = new window.SpeechSynthesisUtterance(aiTurn.text);
            utter.lang = aiTurn.lang || 'es-MX';
            utter.rate = 1.02;
            utter.onend = function () {
              if (waveBox) waveBox.classList.remove('is-speaking');
              if (statusText) statusText.textContent = 'TRANSCRIPCIÓN SINCRONIZADA EN CRM';
            };
            utter.onerror = function () {
              if (waveBox) waveBox.classList.remove('is-speaking');
              if (statusText) statusText.textContent = 'FLUJO SIMULADO COMPLETADO';
            };
            window.speechSynthesis.speak(utter);
          } catch (e) {
            simTimers.push(setTimeout(clearPlayback, 3200));
          }
        } else {
          simTimers.push(setTimeout(clearPlayback, 3200));
        }
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', clearPlayback);
    }

    document.querySelectorAll('[data-dtmf]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-dtmf');
        playDtmfTone(key);
        if (dtmfReadout) {
          var current = dtmfReadout.getAttribute('data-seq') || '';
          var next = (current + key).slice(-8);
          dtmfReadout.setAttribute('data-seq', next);
          dtmfReadout.textContent = 'Señal DTMF ITU-T Q.23: ' + next;
        }
      });
    });
  }

  /* Operational Concurrency & Capacity Estimator */
  function initCalculator() {
    var volInput = document.getElementById('calcMonthlyCalls');
    var peakInput = document.getElementById('calcPeakLines');
    var ahtInput = document.getElementById('calcAvgMinutes');

    var volLabel = document.getElementById('calcMonthlyLabel');
    var peakLabel = document.getElementById('calcPeakLabel');
    var ahtLabel = document.getElementById('calcAhtLabel');

    var outAutoCalls = document.getElementById('outAutomatedCalls');
    var outHoursSaved = document.getElementById('outAgentHours');
    var outZeroHold = document.getElementById('outConcurrentCap');

    if (!volInput || !peakInput || !ahtInput) return;

    function recalculate() {
      var monthly = parseInt(volInput.value, 10) || 3000;
      var peak = parseInt(peakInput.value, 10) || 12;
      var mins = parseFloat(ahtInput.value) || 4;

      if (volLabel) volLabel.textContent = monthly.toLocaleString('es-MX') + ' llamadas/mes';
      if (peakLabel) peakLabel.textContent = peak + ' líneas simultáneas';
      if (ahtLabel) ahtLabel.textContent = mins + ' min promedio';

      /* Operational automation ratio for Tier-1 repetitive triage/booking (68% modeled benchmark) */
      var firstTierAutomated = Math.round(monthly * 0.68);
      var hoursFreed = Math.round((firstTierAutomated * mins) / 60);

      if (outAutoCalls) outAutoCalls.textContent = firstTierAutomated.toLocaleString('es-MX');
      if (outHoursSaved) outHoursSaved.textContent = hoursFreed.toLocaleString('es-MX') + ' h/mes';
      if (outZeroHold) outZeroHold.textContent = peak + ' / ' + peak + ' sin fila';
    }

    [volInput, peakInput, ahtInput].forEach(function (input) {
      input.addEventListener('input', recalculate);
      input.addEventListener('change', function () {
        if (window.voktriaTrack) {
          window.voktriaTrack('roi_calculator_interact', {
            monthly_calls: parseInt(volInput.value, 10),
            peak_lines: parseInt(peakInput.value, 10)
          });
        }
      });
    });

    recalculate();
  }

  /* Architecture Layer Tabs */
  function initArchitectureTabs() {
    var tabButtons = document.querySelectorAll('[data-arch-tab]');
    if (!tabButtons.length) return;

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-arch-tab');
        tabButtons.forEach(function (b) {
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        document.querySelectorAll('[data-arch-panel]').forEach(function (panel) {
          panel.hidden = panel.getAttribute('data-arch-panel') !== targetId;
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSimulator();
    initCalculator();
    initArchitectureTabs();
  });
})();
