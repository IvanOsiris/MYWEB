/* ==========================================================================
   VOKTRIA — B2B Demo Request Form Validation & Direct Lead Dispatch (js/forms.js)
   ========================================================================== */
(function () {
  'use strict';

  var OFFICIAL_WA_NUMBER = '525650208544';

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('voktriaDemoForm');
    if (!form) return;

    var statusBox = document.getElementById('demoFormStatus');
    var emailFallbackBtn = document.getElementById('sendViaEmailBtn');

    function setFieldError(inputEl, errorId, message) {
      var errEl = document.getElementById(errorId);
      if (inputEl) {
        inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errEl) {
        errEl.textContent = message || '';
      }
    }

    function collectAndValidate() {
      var honeypot = document.getElementById('companyWebsiteTrap');
      if (honeypot && honeypot.value.trim() !== '') {
        return { blocked: true };
      }

      var nameEl = document.getElementById('leadName');
      var companyEl = document.getElementById('leadCompany');
      var phoneEl = document.getElementById('leadPhone');
      var volumeEl = document.getElementById('leadVolume');
      var useCaseEl = document.getElementById('leadUseCase');

      var name = nameEl ? nameEl.value.trim() : '';
      var company = companyEl ? companyEl.value.trim() : '';
      var phone = phoneEl ? phoneEl.value.trim() : '';
      var volume = volumeEl ? volumeEl.value : '';
      var useCase = useCaseEl ? useCaseEl.value.trim() : '';

      var valid = true;

      if (name.length < 2) {
        setFieldError(nameEl, 'errLeadName', 'Ingresa tu nombre y apellido.');
        valid = false;
      } else {
        setFieldError(nameEl, 'errLeadName', '');
      }

      if (company.length < 2) {
        setFieldError(companyEl, 'errLeadCompany', 'Indica el nombre de tu empresa u operación.');
        valid = false;
      } else {
        setFieldError(companyEl, 'errLeadCompany', '');
      }

      var cleanDigits = phone.replace(/\D/g, '');
      if (cleanDigits.length < 10) {
        setFieldError(phoneEl, 'errLeadPhone', 'Ingresa un teléfono o WhatsApp válido de al menos 10 dígitos.');
        valid = false;
      } else {
        setFieldError(phoneEl, 'errLeadPhone', '');
      }

      return {
        valid: valid,
        data: {
          name: name,
          company: company,
          phone: phone,
          volume: volume,
          useCase: useCase || 'Automatización de atención telefónica y agentes de voz con IA'
        }
      };
    }

    function buildLeadMessage(d) {
      return [
        'Hola equipo VOKTRIA, solicito una demostración de Call Center Automatizado:',
        '• Nombre: ' + d.name,
        '• Empresa: ' + d.company,
        '• Teléfono/WhatsApp: ' + d.phone,
        '• Volumen mensual estimado: ' + d.volume,
        '• Objetivo operativo: ' + d.useCase
      ].join('\n');
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var res = collectAndValidate();
      if (res.blocked || !res.valid) return;

      var msg = buildLeadMessage(res.data);
      var waUrl = 'https://wa.me/' + OFFICIAL_WA_NUMBER + '?text=' + encodeURIComponent(msg);

      if (window.voktriaTrack) {
        window.voktriaTrack('generate_lead', {
          channel: 'whatsapp_form',
          volume_tier: res.data.volume
        });
      }

      if (statusBox) {
        statusBox.textContent = 'Solicitud validada. Abriendo canal directo de demostración por WhatsApp (+52 56 5020 8544)...';
        statusBox.classList.add('is-visible');
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    if (emailFallbackBtn) {
      emailFallbackBtn.addEventListener('click', function () {
        var res = collectAndValidate();
        if (res.blocked || !res.valid) return;

        var subject = 'Solicitud de Demo VOKTRIA — ' + res.data.company;
        var body = buildLeadMessage(res.data);

        if (window.voktriaTrack) {
          window.voktriaTrack('generate_lead', {
            channel: 'email_form',
            volume_tier: res.data.volume
          });
        }

        if (statusBox) {
          statusBox.textContent = 'Solicitud validada. Abriendo cliente de correo con los datos de tu operación...';
          statusBox.classList.add('is-visible');
        }

        window.location.href = 'mailto:ivanolguin333@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      });
    }
  });
})();
