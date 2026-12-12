(() => {
  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let currentProfile = null;
  let activeUser = null;
  const clerkListeners = new WeakSet();

  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  const style = document.createElement('style');
  style.textContent = `
    #studywave-onboarding{position:fixed;inset:0;z-index:100;background:radial-gradient(#cfc1f366 1px,transparent 1px),#f3efff;background-size:18px 18px;display:grid;place-items:center;padding:16px;overflow:auto}
    #studywave-onboarding[hidden]{display:none}
    .sw-profile-card{width:min(100%,820px);max-height:calc(100vh - 32px);overflow:auto;background:#fffdfd;border:1.5px solid #ddd5ee;border-radius:25px;padding:clamp(20px,4vw,34px);box-shadow:0 18px 55px #392b6325}
    .sw-profile-card h1{font-size:clamp(25px,4vw,34px);margin:8px 0}.sw-profile-card>p{color:#77728e;margin:0 0 20px;line-height:1.55}
    .sw-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.sw-field{display:flex;flex-direction:column;gap:6px;min-width:0}.sw-field label,.sw-section-label{font:10px 'DM Mono',monospace;letter-spacing:.08em;color:#77728e;text-transform:uppercase}.sw-field input,.sw-field select{width:100%;min-height:44px;border:1.5px solid #e7e1f4;border-radius:12px;padding:10px 12px;background:#fff;color:#292447;font:600 14px Nunito,system-ui,sans-serif}.sw-profile-card fieldset{border:1.5px solid #e7e1f4;border-radius:16px;margin:18px 0 0;padding:14px}.sw-profile-card legend{padding:0 6px;font-weight:900}.sw-subject-list{display:grid;gap:8px}.sw-subject-row{display:grid;grid-template-columns:minmax(0,1fr) 140px 38px;gap:8px}.sw-subject-row input{min-width:0;border:1.5px solid #e7e1f4;border-radius:10px;padding:9px 10px;font:600 13px Nunito}.sw-subject-row button{border:0;border-radius:10px;background:#fff0f6;color:#5541b2;font-size:18px;cursor:pointer}.sw-form-note{font-size:12px;color:#77728e;line-height:1.5;margin:10px 0}.sw-form-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px}.sw-form-status{font-size:12px;color:#5541b2;min-height:18px}.sw-save{border:1.5px solid #292447;border-radius:13px;padding:12px 18px;background:#b8a4ff;color:#292447;font:900 13px Nunito;box-shadow:2px 3px 0 #292447;cursor:pointer}.sw-save:disabled{opacity:.65;cursor:wait}
    .welcome-after-login .welcome-card{width:min(100%,820px);max-height:calc(100vh - 32px);overflow:auto;text-align:left;padding:clamp(22px,4vw,36px)}.sw-welcome-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px}.sw-welcome-top h1{font-size:clamp(27px,4vw,38px);margin:8px 0}.sw-welcome-top p{color:#77728e;margin:0}.sw-edit-profile{border:1.5px solid #e7e1f4;background:#fff;border-radius:12px;padding:9px 12px;color:#292447;font:800 12px Nunito;cursor:pointer}.sw-welcome-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:24px}.sw-welcome-option{display:flex;align-items:center;gap:13px;text-align:left;min-height:76px;border:1.5px solid #e7e1f4;border-radius:16px;background:#fff;padding:14px;color:#292447;font:900 14px Nunito;cursor:pointer;box-shadow:0 3px 0 #eee9f7}.sw-welcome-option:hover{border-color:#b8a4ff;background:#fbf9ff}.sw-welcome-option span{font-size:24px}.sw-welcome-option small{display:block;color:#77728e;font-weight:600;font-size:11px;margin-top:3px}.sw-profile-heading{margin-bottom:18px}
    @media(max-width:600px){.sw-form-grid,.sw-welcome-options{grid-template-columns:1fr}.sw-subject-row{grid-template-columns:minmax(0,1fr) 92px 36px}.sw-form-actions{align-items:flex-start;flex-direction:column}.sw-save{width:100%}.sw-welcome-top{flex-direction:column}}
  `;
  document.head.appendChild(style);

  const onboarding = document.createElement('section');
  onboarding.id = 'studywave-onboarding';
  onboarding.hidden = true;
  onboarding.setAttribute('aria-label', 'Set up your Studywave profile');
  onboarding.innerHTML = '<div class="sw-profile-card"><div class="eyebrow">YOUR STUDY SPACE, YOUR WAY</div><h1>Let’s set up your profile ✨</h1><p>Tell Studywave what to call you and what you’re studying. Add only the details that help you; birthday and marks are optional.</p><div id="sw-onboarding-form"></div></div>';
  document.body.appendChild(onboarding);

  const sidebar = document.querySelector('.sidebar');
  const main = document.querySelector('.main');
  if (sidebar && main) {
    sidebar.querySelector('.sidebar-note')?.insertAdjacentHTML('beforebegin', '<button class="nav" data-view="profile-view" id="profile-nav"><span>☻</span>My profile</button>');
    document.querySelector('.mobile-nav')?.insertAdjacentHTML('beforeend', '<button data-view="profile-view" aria-label="My profile">☻</button>');
    const profileView = document.createElement('section');
    profileView.className = 'view';
    profileView.id = 'profile-view';
    profileView.innerHTML = '<div class="welcome"><div><div class="eyebrow">YOUR ACCOUNT</div><h1>My profile ✧</h1><p>Update the name, study details and preferences Studywave uses for your plans.</p></div></div><article class="panel"><div id="sw-profile-form"></div></article>';
    main.appendChild(profileView);
  }

  const gradeOptions = ['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];
  const styleOptions = ['Retrieval practice', 'Pomodoro', 'Spaced practice', 'Feynman technique', 'Aristotle method'];
  const goalOptions = ['Understand a chapter', 'Prepare for a test', 'Build a study habit', 'Catch up on classwork'];
  const optionMarkup = (items, selected) => items.map((item) => `<option value="${escapeHtml(item)}" ${item === selected ? 'selected' : ''}>${escapeHtml(item)}</option>`).join('');

  function subjectRow(item = {}) {
    return `<div class="sw-subject-row"><input name="subjectName" maxlength="40" placeholder="Subject" aria-label="Subject" value="${escapeHtml(item.subject || '')}"><input name="subjectMark" type="number" min="0" max="100" step="0.1" placeholder="% / 100" aria-label="Mark out of 100" value="${item.mark ?? ''}"><button type="button" class="sw-remove-subject" aria-label="Remove subject mark">×</button></div>`;
  }

  function profileFields(profile = {}, idPrefix = 'profile') {
    const rows = Array.isArray(profile.subjectMarks) && profile.subjectMarks.length ? profile.subjectMarks : [{}];
    return `<form class="sw-profile-form" id="${idPrefix}-form">
      <div class="sw-form-grid">
        <div class="sw-field"><label>NAME TO USE IN STUDYWAVE</label><input name="preferredName" maxlength="40" required autocomplete="nickname" placeholder="What should we call you?" value="${escapeHtml(profile.preferredName || '')}"></div>
        <div class="sw-field"><label>GRADE</label><select name="grade" required><option value="">Choose your class</option>${optionMarkup(gradeOptions, profile.grade)}</select></div>
        <div class="sw-field"><label>BOARD</label><select name="board">${optionMarkup(['CBSE / NCERT'], profile.board || 'CBSE / NCERT')}</select></div>
        <div class="sw-field"><label>BIRTHDAY · OPTIONAL</label><input name="birthday" type="date" autocomplete="bday" value="${escapeHtml(profile.birthday || '')}"></div>
        <div class="sw-field"><label>FOCUS SESSION · MINUTES</label><input name="focusMinutes" type="number" min="5" max="180" step="5" value="${clamp(Number(profile.focusMinutes) || 25, 5, 180)}"></div>
        <div class="sw-field"><label>BREAK · MINUTES</label><input name="breakMinutes" type="number" min="1" max="60" value="${clamp(Number(profile.breakMinutes) || 5, 1, 60)}"></div>
        <div class="sw-field"><label>YOUR STUDY GOAL</label><select name="goal">${optionMarkup(goalOptions, profile.goal || goalOptions[0])}</select></div>
        <div class="sw-field"><label>FAVORITE STUDY STYLE</label><select name="studyStyle">${optionMarkup(styleOptions, profile.studyStyle || styleOptions[0])}</select></div>
      </div>
      <fieldset><legend>Subject marks · optional</legend><p class="sw-form-note">Add marks you want your personal study plans to keep in mind. Enter each result as a percentage out of 100.</p><div class="sw-subject-list">${rows.map(subjectRow).join('')}</div><button type="button" class="landing-btn sw-add-subject" style="margin-top:10px">＋ Add a subject</button></fieldset>
      <p class="sw-form-note">Your profile is saved with your Clerk account so it follows your sign-in. Birthday and marks are optional. These self-entered details are for personalization and aren’t verified academic records.</p>
      <div class="sw-form-actions"><span class="sw-form-status" aria-live="polite"></span><button class="sw-save" type="submit">${idPrefix === 'onboarding' ? 'Save profile & continue ↗' : 'Save my profile ✦'}</button></div>
    </form>`;
  }

  function renderForms(profile) {
    const onboardingForm = $('sw-onboarding-form');
    const profileForm = $('sw-profile-form');
    if (onboardingForm) {
      onboardingForm.innerHTML = profileFields(profile, 'onboarding');
      wireForm(onboardingForm.querySelector('form'), true);
    }
    if (profileForm) {
      profileForm.innerHTML = profileFields(profile, 'profile');
      wireForm(profileForm.querySelector('form'), false);
    }
  }

  function collectProfile(form) {
    const values = new FormData(form);
    const subjectMarks = [...form.querySelectorAll('.sw-subject-row')].map((row) => {
      const subject = row.querySelector('[name="subjectName"]').value.trim();
      const rawMark = row.querySelector('[name="subjectMark"]').value;
      return subject && rawMark !== '' ? { subject, mark: clamp(Number(rawMark), 0, 100) } : null;
    }).filter(Boolean);
    return {
      preferredName: String(values.get('preferredName') || '').trim(),
      grade: values.get('grade'),
      board: values.get('board'),
      birthday: values.get('birthday') || null,
      focusMinutes: clamp(Number(values.get('focusMinutes')) || 25, 5, 180),
      breakMinutes: clamp(Number(values.get('breakMinutes')) || 5, 1, 60),
      goal: values.get('goal'),
      studyStyle: values.get('studyStyle'),
      subjectMarks,
      setupComplete: true,
    };
  }

  function updatePersonalizedText(profile) {
    const name = profile?.preferredName || activeUser?.firstName || 'student';
    const homeHeading = $('home')?.querySelector('.welcome h1');
    if (homeHeading) homeHeading.textContent = `Hey, ${name}! Ready when you are ✨`;
    const classSelect = $('learn-class');
    if (classSelect && profile?.grade) {
      const matchingOption = [...classSelect.options].find((option) => option.textContent.trim() === profile.grade);
      if (matchingOption) classSelect.value = matchingOption.value;
    }
  }

  function showWelcome(profile) {
    const welcome = $('welcome-after-login');
    if (!welcome) return;
    $('studywave-onboarding').hidden = true;
    const name = escapeHtml(profile.preferredName || 'student');
    welcome.innerHTML = `<div class="welcome-card"><div class="sw-welcome-top"><div><div class="eyebrow">YOUR SPACE IS READY</div><h1>Welcome, ${name}! ✨</h1><p>What would you like to do today?</p></div><button class="sw-edit-profile" data-welcome-action="profile-view">Edit profile ⚙</button></div><div class="sw-welcome-options">
      <button class="sw-welcome-option" data-welcome-action="learn-view"><span>📚</span><div>Learn something<small>Build a CBSE / NCERT chapter plan</small></div></button>
      <button class="sw-welcome-option" data-welcome-action="focus-view"><span>◷</span><div>Start a focus session<small>${profile.focusMinutes || 25} minutes on one thing</small></div></button>
      <button class="sw-welcome-option" data-welcome-action="techniques-view"><span>✦</span><div>Pick a study technique<small>Choose a guided way to study</small></div></button>
      <button class="sw-welcome-option" data-welcome-action="home"><span>🪩</span><div>Open my full workspace<small>See your Studywave desktop</small></div></button>
    </div></div>`;
    welcome.hidden = false;
    welcome.querySelectorAll('[data-welcome-action]').forEach((button) => button.addEventListener('click', () => openWorkspace(button.dataset.welcomeAction)));
    updatePersonalizedText(profile);
  }

  function openWorkspace(viewId = 'home') {
    $('studywave-onboarding').hidden = true;
    $('welcome-after-login').hidden = true;
    $('landing').hidden = true;
    $('workspace').style.display = 'block';
    const target = $(viewId) || $('home');
    document.querySelectorAll('.view').forEach((view) => view.classList.toggle('show', view === target));
    document.querySelectorAll('.nav[data-view]').forEach((nav) => nav.classList.toggle('active', nav.dataset.view === viewId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (viewId === 'profile-view') renderForms(currentProfile || {});
  }

  function showOnboarding(user) {
    $('auth-screen').hidden = true;
    $('welcome-after-login').hidden = true;
    $('landing').hidden = true;
    $('workspace').style.display = 'none';
    const fallbackName = user?.firstName || user?.username || user?.primaryEmailAddress?.emailAddress?.split('@')[0] || '';
    const saved = user?.unsafeMetadata?.studywaveProfile || {};
    currentProfile = {
      preferredName: saved.preferredName || fallbackName,
      grade: saved.grade || '',
      board: saved.board || 'CBSE / NCERT',
      birthday: saved.birthday || '',
      focusMinutes: saved.focusMinutes || 25,
      breakMinutes: saved.breakMinutes || 5,
      goal: saved.goal || goalOptions[0],
      studyStyle: saved.studyStyle || styleOptions[0],
      subjectMarks: Array.isArray(saved.subjectMarks) ? saved.subjectMarks : [],
      ...saved,
      setupComplete: false,
    };
    renderForms(currentProfile);
    $('studywave-onboarding').hidden = false;
  }

  function wireForm(form, isOnboarding) {
    form.querySelector('.sw-add-subject').addEventListener('click', () => {
      const list = form.querySelector('.sw-subject-list');
      if (list.children.length < 12) list.insertAdjacentHTML('beforeend', subjectRow());
    });
    form.addEventListener('click', (event) => {
      if (event.target.closest('.sw-remove-subject')) {
        const list = form.querySelector('.sw-subject-list');
        const row = event.target.closest('.sw-subject-row');
        if (list.children.length > 1) row.remove();
        else row.querySelectorAll('input').forEach((input) => { input.value = ''; });
      }
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const status = form.querySelector('.sw-form-status');
      const submit = form.querySelector('[type="submit"]');
      const profile = collectProfile(form);
      if (!profile.preferredName || !profile.grade) {
        status.textContent = 'Add your name and grade to continue.';
        return;
      }
      const user = window.__studywaveClerk?.user;
      if (!user?.updateMetadata) {
        status.textContent = 'Your signed-in profile is still loading. Please try again in a moment.';
        return;
      }
      submit.disabled = true;
      status.textContent = 'Saving your profile…';
      try {
        await user.updateMetadata({ unsafeMetadata: { studywaveProfile: profile } });
        currentProfile = profile;
        activeUser = window.__studywaveClerk?.user || activeUser;
        renderForms(profile);
        updatePersonalizedText(profile);
        if (isOnboarding) showWelcome(profile);
        else formStatusMessage('Saved to your Studywave profile ✦');
      } catch (error) {
        console.error('Studywave profile save failed:', error);
        status.textContent = 'Could not save right now. Check your connection and try again.';
        submit.disabled = false;
      }
    });
  }

  function formStatusMessage(message) {
    const status = $('profile-form')?.querySelector('.sw-form-status');
    if (status) status.textContent = message;
  }

  function bindClerk(clerk) {
    if (!clerk || clerkListeners.has(clerk)) return;
    clerkListeners.add(clerk);
    clerk.addListener(({ user, session }) => {
      if (!user || !session) {
        $('studywave-onboarding').hidden = true;
        $('welcome-after-login').hidden = true;
        $('workspace').style.display = 'none';
        $('landing').hidden = false;
        currentProfile = null;
        activeUser = null;
      }
    });
  }

  window.completeStudywaveSignIn = (user) => {
    activeUser = user || window.__studywaveClerk?.user || null;
    const saved = activeUser?.unsafeMetadata?.studywaveProfile;
    const complete = saved?.setupComplete && saved?.preferredName && saved?.grade;
    bindClerk(window.__studywaveClerk);
    if (complete) {
      currentProfile = { ...saved };
      renderForms(currentProfile);
      $('auth-screen').hidden = true;
      $('studywave-onboarding').hidden = true;
      $('landing').hidden = true;
      $('workspace').style.display = 'none';
      showWelcome(currentProfile);
    } else {
      showOnboarding(activeUser);
    }
  };

  document.querySelectorAll('.nav[data-view="profile-view"], .mobile-nav [data-view="profile-view"]').forEach((button) => {
    button.addEventListener('click', () => openWorkspace('profile-view'));
  });

  window.studywaveOpenWorkspace = openWorkspace;
})();