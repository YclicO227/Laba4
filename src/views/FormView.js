export class FormView {
  constructor(form, { service, storageKey = 'draft:devhire-application' } = {}) {
    this.form = form;
    this.service = service;
    this.storageKey = storageKey;

    if (!this.form) return;
    this.form.setAttribute('novalidate', '');
    this.restoreDraft();
    this.preselectJobFromUrl();

    this.form.addEventListener('input', (event) => {
      this.saveDraft();
      const target = event.target;
      if (target && 'checkValidity' in target && target.getAttribute('aria-invalid') === 'true') {
        const valid = target.checkValidity();
        this.showError(target, valid ? '' : this.messageFor(target));
      }
    });

    this.form.addEventListener('reset', () => {
      this.clearDraft();
      this.fields().forEach((f) => this.showError(f, ''));
      this.setStatus('Draft cleared.');
    });

    this.form.addEventListener('submit', (event) => this.handleSubmit(event));
  }

  fields() {
    return [...this.form.elements].filter((el) => el.name);
  }

  values() {
    return Object.fromEntries(new FormData(this.form).entries());
  }

  preselectJobFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get('jobId');
    const select = this.form.elements.namedItem('roleId');
    if (jobId && select && !select.value) {
      const exists = [...select.options].some((opt) => opt.value === jobId);
      if (!exists) {
        const dynOpt = document.createElement('option');
        dynOpt.value = jobId;
        dynOpt.textContent = `Vacancy #${jobId}`;
        select.appendChild(dynOpt);
      }
      select.value = jobId;
    }
  }

  saveDraft() {
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(this.values()));
    } catch {
      // Storage may be disabled
    }
  }

  restoreDraft() {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return;
      const draft = JSON.parse(raw);
      this.fields().forEach((el) => {
        if (draft[el.name] !== undefined && draft[el.name] !== '') {
          el.value = draft[el.name];
        }
      });
    } catch {
      // Ignore corrupt draft
    }
  }

  clearDraft() {
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // Ignore storage errors
    }
  }

  setStatus(text, isError = false) {
    const box = this.form.querySelector('[data-status]');
    if (!box) return;
    box.textContent = text;
    box.classList.toggle('apply-form__status--error', isError);
  }

  showError(field, message) {
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    const box = this.form.querySelector(`[data-error-for="${field.name}"]`);
    if (box) {
      box.textContent = message;
    }
  }

  messageFor(field) {
    const v = field.validity;
    if (v.valueMissing) return 'This field is required.';
    if (v.typeMismatch && field.type === 'email') return 'Please enter a valid email address.';
    if (v.typeMismatch || v.patternMismatch) {
      return 'Please enter a valid https:// URL (e.g. https://github.com/username).';
    }
    if (v.tooShort) return `Please enter at least ${field.minLength} characters.`;
    if (v.tooLong) return `Maximum ${field.maxLength} characters allowed.`;
    if (v.rangeUnderflow) return `Minimum allowed value is ${field.min}.`;
    if (v.rangeOverflow) return `Maximum allowed value is ${field.max}.`;
    return 'Please check the entered value.';
  }

  validate() {
    let firstInvalid = null;
    this.fields().forEach((field) => {
      const valid = field.checkValidity();
      this.showError(field, valid ? '' : this.messageFor(field));
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    });
    firstInvalid?.focus();
    return !firstInvalid;
  }

  async handleSubmit(event) {
    event.preventDefault();
    this.setStatus('');
    if (!this.validate()) {
      this.setStatus('Please fix the highlighted fields before submitting.', true);
      return;
    }

    const submitBtn = this.form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      await this.service.createApplication(this.values());
      this.clearDraft();
      this.form.reset();
      this.setStatus('Application sent successfully! Draft cleared.');
    } catch (error) {
      this.saveDraft();
      this.setStatus(
        `${error.message} (Your draft is safely saved in localStorage.)`,
        true,
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }
}
