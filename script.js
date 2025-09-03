// Hello button on index
const helloBtn = document.getElementById('helloBtn');
if (helloBtn) {
    helloBtn.addEventListener('click', function () {
        alert('Hello from My First Website!');
    });
}

// Theme toggle
const themeToggle = document.getElementById('themeToggle');
function setTheme(theme){
    if (theme === 'dark') document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    try{ localStorage.setItem('theme', theme); }catch(e){}
    if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark');
}
function initTheme(){
    try{
        const saved = localStorage.getItem('theme');
        if (saved) { setTheme(saved); return; }
    }catch(e){}
    // preference from system
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
}
if (themeToggle) {
    themeToggle.addEventListener('click', function(){
        const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        setTheme(current === 'dark' ? 'light' : 'dark');
    });
}
initTheme();

// Utility: escape HTML for safe insertion
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Intro form handling
const introForm = document.getElementById('introForm');
if (introForm) {
    const preview = document.getElementById('preview');
    const previewName = document.getElementById('previewName');
    const previewEmail = document.getElementById('previewEmail');
    const previewMessage = document.getElementById('previewMessage');
    const resetBtn = document.getElementById('resetBtn');

    introForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = (document.getElementById('name').value || '').trim();
        const email = (document.getElementById('email').value || '').trim();
        const subject = (document.getElementById('subject') && document.getElementById('subject').value || '').trim();
        const message = (document.getElementById('message').value || '').trim();
        const countryCode = (document.getElementById('countryCode') && document.getElementById('countryCode').value) || '';
        const phone = (document.getElementById('phone') && document.getElementById('phone').value || '').trim();

        // Simple validation
        if (!name || !email) {
            alert('Please provide both name and email.');
            return;
        }

        const item = { id: Date.now(), name, email, subject, countryCode, phone, message, submittedAt: new Date().toISOString() };

        // Save into an array in localStorage
        try {
            const raw = localStorage.getItem('messages_local');
            const arr = raw ? JSON.parse(raw) : [];
            arr.unshift(item); // newest first
            localStorage.setItem('messages_local', JSON.stringify(arr));
            showConfirmation();
            renderMessages();
            introForm.reset();
        } catch (err) {
            alert('Could not save message locally.');
            console.error(err);
        }
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', function () {
            introForm.reset();
            if (preview) preview.classList.add('hidden');
            const conf = document.getElementById('confirmation');
            if (conf) conf.classList.add('hidden');
        });
    }

    // Load last submission if any
    // Render saved messages list
    function renderMessages() {
        const list = document.getElementById('messagesList');
        if (!list) return;
        try {
            const raw = localStorage.getItem('messages_local');
            const arr = raw ? JSON.parse(raw) : [];
            list.innerHTML = arr.map(m => `
                <li>
                    <strong>${escapeHtml(m.subject || '(no subject)')}</strong> — ${escapeHtml(m.name)} (${escapeHtml(m.email)})<br>
                    <small>${new Date(m.submittedAt).toLocaleString()}</small>
                    <p>${escapeHtml(m.message || '')}</p>
                </li>
            `).join('');
        } catch (err) {
            list.innerHTML = '<li>Could not load messages.</li>';
        }
    }

    function showConfirmation() {
        const conf = document.getElementById('confirmation');
        if (!conf) return;
        conf.classList.remove('hidden');
        setTimeout(() => conf.classList.add('hidden'), 4000);
    }

    renderMessages();
}

    // Profile save/load
    const saveProfileBtn = document.getElementById('saveProfile');
    const resetProfileBtn = document.getElementById('resetProfile');
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const profilePhone = document.getElementById('profilePhone');
    const profileOccupation = document.getElementById('profileOccupation');
    const profileExperience = document.getElementById('profileExperience');
    const profileProjectsCount = document.getElementById('profileProjectsCount');
    const profileProjectsDetails = document.getElementById('profileProjectsDetails');

    function loadProfile() {
        try {
            const raw = localStorage.getItem('profile_data');
            if (!raw) return;
            const p = JSON.parse(raw);
            if (profileName) profileName.value = p.name || '';
            if (profileEmail) profileEmail.value = p.email || '';
            if (profilePhone) profilePhone.value = p.phone || '';
            if (profileOccupation) profileOccupation.value = p.occupation || '';
            if (profileExperience) profileExperience.value = p.experience || '';
            if (profileProjectsCount) profileProjectsCount.value = p.projectsCount || '';
            if (profileProjectsDetails) profileProjectsDetails.value = p.projectsDetails || '';
            // load projects if present
            if (p.projects && Array.isArray(p.projects)) renderProjectBoxes(p.projects);
            // load skills: populate visual skill cards and legacy select if present
            if (p.skills && Array.isArray(p.skills)) {
                // render the card-style skill boxes on the Home editor
                if (typeof renderSkillCards === 'function') renderSkillCards(p.skills);
                // keep backward-compatible behavior for any selects
                setSelectedSkills(p.skills);
            }
            applyProfileToPage(p);
        } catch (err) {
            console.error('Failed to load profile', err);
        }
    }

    function applyProfileToPage(p) {
    const heroName = document.getElementById('heroName');
    const heroLead = document.getElementById('heroLead');
    const heroEmail = document.getElementById('heroEmail');
    const heroPhone = document.getElementById('heroPhone');
    if (heroName) heroName.textContent = p.name ? p.name : 'Your name will appear here';
    if (heroLead) heroLead.textContent = (p.occupation || '') ? `${p.occupation} — ${p.experience || '0'} yrs` : 'Occupation, years of experience and projects summary will appear here.';
    if (heroEmail) heroEmail.textContent = p.email || 'email@example.com';
    if (heroPhone) heroPhone.textContent = p.phone || '+1 555-555-5555';
        // update project list if provided
        const projectsSection = document.querySelector('section.card:nth-of-type(2) ul');
        if (projectsSection && p.projectsDetails) {
            const parts = String(p.projectsDetails).split(',').map(s => s.trim()).filter(Boolean);
            projectsSection.innerHTML = parts.map((t, i) => `<li><strong>Project ${i+1}</strong> — ${escapeHtml(t)}</li>`).join('');
        }
    }

    function saveProfile() {
        const p = {
            name: profileName ? profileName.value.trim() : '',
            email: profileEmail ? profileEmail.value.trim() : '',
            phone: profilePhone ? profilePhone.value.trim() : '',
            occupation: profileOccupation ? profileOccupation.value.trim() : '',
            experience: profileExperience ? profileExperience.value.trim() : '',
            projectsCount: profileProjectsCount ? profileProjectsCount.value.trim() : '',
            projectsDetails: profileProjectsDetails ? profileProjectsDetails.value.trim() : ''
        };
        // collect project boxes
        const projects = [];
        document.querySelectorAll('.project-card').forEach(pc => {
            const title = (pc.querySelector('.project-title') && pc.querySelector('.project-title').value) || '';
            const desc = (pc.querySelector('.project-desc') && pc.querySelector('.project-desc').value) || '';
            if (title || desc) projects.push({ title: title.trim(), desc: desc.trim() });
        });
        p.projects = projects;
            // collect skill cards (new behavior)
            const skills = [];
            document.querySelectorAll('.skill-card').forEach(sc => {
                const val = (sc.querySelector('.skill-input') && sc.querySelector('.skill-input').value) || '';
                if (val) skills.push(val.trim());
            });
            // dedupe case-insensitive and sort
            const deduped = [];
            skills.forEach(s => { if (!deduped.some(d => d.toLowerCase() === s.toLowerCase())) deduped.push(s); });
            deduped.sort((a,b)=> a.toLowerCase().localeCompare(b.toLowerCase()));
            p.skills = deduped;
        try {
            localStorage.setItem('profile_data', JSON.stringify(p));
            applyProfileToPage(p);
        } catch (err) {
            console.error('Failed to save profile', err);
        }
    }

    // Project boxes management
    const projectsContainer = document.getElementById('projectsContainer');
    const addProjectBtn = document.getElementById('addProject');
    function createProjectCard(project){
        const div = document.createElement('div');
        div.className = 'project-card';
        div.innerHTML = `
            <div class="project-actions">
                <button class="remove-project" title="Remove">✖</button>
            </div>
            <input class="project-title" placeholder="Project title" value="${escapeHtml(project && project.title || '')}">
            <textarea class="project-desc" placeholder="Short description">${escapeHtml(project && project.desc || '')}</textarea>
        `;
        const removeBtn = div.querySelector('.remove-project');
        removeBtn.addEventListener('click', ()=>{ div.remove(); });
        return div;
    }
    function renderProjectBoxes(list){
        if (!projectsContainer) return;
        projectsContainer.innerHTML='';
        list.forEach(p=> projectsContainer.appendChild(createProjectCard(p)) );
    }
    if (addProjectBtn) addProjectBtn.addEventListener('click', ()=>{
        if (!projectsContainer) return;
        projectsContainer.appendChild(createProjectCard({}));
    });

    function setSelectedSkills(skills){
        const sel = document.getElementById('profileSkills');
        if (!sel) return;
        Array.from(sel.options).forEach(o=> o.selected = skills.includes(o.value));
    }
        // Skill cards management (behaves like project boxes)
        const skillsContainer = document.getElementById('skillsContainer');
        const addSkillBoxBtn = document.getElementById('addSkillBox');
        function createSkillCard(skill){
            const div = document.createElement('div');
            div.className = 'skill-card';
            div.innerHTML = `
                <button class="remove-skill" title="Remove">✖</button>
                <input class="skill-input" placeholder="Skill name" value="${escapeHtml(skill||'')}">
            `;
            const removeBtn = div.querySelector('.remove-skill');
            removeBtn.addEventListener('click', ()=>{ div.remove(); });
            return div;
        }
        function renderSkillCards(list){
            if (!skillsContainer) return;
            skillsContainer.innerHTML='';
            list.forEach(s=> skillsContainer.appendChild(createSkillCard(s)) );
        }
        if (addSkillBoxBtn) addSkillBoxBtn.addEventListener('click', ()=>{
            if (!skillsContainer) return;
            skillsContainer.appendChild(createSkillCard(''));
        });

    // Populate public skills select for visitors
    function populatePublicSkills(){
        const pub = document.getElementById('publicSkills');
        const out = document.getElementById('publicSkillSelected');
        if (!pub) return;
        pub.innerHTML = '<option value="">(none)</option>';
        try{
            const raw = localStorage.getItem('profile_data');
            const p = raw ? JSON.parse(raw) : {};
            const skills = Array.isArray(p.skills) ? p.skills.slice() : [];
            // sort case-insensitive
            skills.sort((a,b)=> a.toLowerCase().localeCompare(b.toLowerCase()));
            skills.forEach(s=>{ const opt = document.createElement('option'); opt.value = s; opt.textContent = s; pub.appendChild(opt); });
            pub.addEventListener('change', ()=>{
                out.textContent = pub.value ? `Selected: ${pub.value}` : '';
            });
            renderSkillsList(skills);
        }catch(e){console.error(e)}
    }

    // call once on load
    populatePublicSkills();

    // re-populate when profile is saved
    if (saveProfileBtn) saveProfileBtn.addEventListener('click', ()=> setTimeout(populatePublicSkills, 50));

    // allow adding new custom skills from the public area
    const addSkillBtn = document.getElementById('addSkillBtn');
    const newSkillInput = document.getElementById('newSkill');
    if (addSkillBtn && newSkillInput) {
        addSkillBtn.addEventListener('click', ()=>{
            const v = (newSkillInput.value || '').trim();
            if (!v) return;
            addSkillGlobal(v);
            newSkillInput.value = '';
            populatePublicSkills();
        });
    }

    // Global function to add a skill (dedupe case-insensitive, preserve entered case)
    window.addSkillGlobal = function(skill){
        const v = (skill||'').trim();
        if (!v) return false;
        try{
            const raw = localStorage.getItem('profile_data');
            const p = raw ? JSON.parse(raw) : { skills: [] };
            p.skills = Array.isArray(p.skills) ? p.skills : [];
            // dedupe case-insensitive
            const exists = p.skills.some(s => s.toLowerCase() === v.toLowerCase());
            if (!exists) p.skills.push(v);
            // sort alphabetically case-insensitive
            p.skills.sort((a,b)=> a.toLowerCase().localeCompare(b.toLowerCase()));
            localStorage.setItem('profile_data', JSON.stringify(p));
            // update profileSkills select if present
            const profileSel = document.getElementById('profileSkills');
            if (profileSel){
                const current = Array.from(profileSel.options).map(o=>o.value);
                if (!current.some(c=>c.toLowerCase()===v.toLowerCase())){
                    const opt = document.createElement('option'); opt.value = v; opt.textContent = v; opt.selected = true; profileSel.appendChild(opt);
                }
                sortSelectOptions(profileSel);
            }
            // update public skills select
            populatePublicSkills();
            return true;
        }catch(e){console.error(e);return false}
    };

    // Utility: sort options of a select element alphabetically by text
    function sortSelectOptions(sel){
        if (!sel) return;
        const opts = Array.from(sel.options).map(o=>({ value:o.value, text:o.text, selected:o.selected }));
        opts.sort((a,b)=> a.text.toLowerCase().localeCompare(b.text.toLowerCase()));
        sel.innerHTML='';
        opts.forEach(o=>{ const opt = document.createElement('option'); opt.value=o.value; opt.textContent=o.text; if(o.selected) opt.selected=true; sel.appendChild(opt); });
    }

    // Render removable skills list for admin/public
    function renderSkillsList(skills){
        const container = document.getElementById('skillsList');
        if(!container) return;
        container.innerHTML='';
        skills.forEach(s=>{
            const span = document.createElement('span'); span.className='skill-chip';
            span.innerHTML = `<span>${escapeHtml(s)}</span><button aria-label="Remove ${escapeHtml(s)}">✖</button>`;
            const btn = span.querySelector('button');
            btn.addEventListener('click', ()=> removeSkill(s));
            container.appendChild(span);
        });
    }

    // Remove skill from profile_data and update UI
    function removeSkill(skill){
        try{
            const raw = localStorage.getItem('profile_data');
            const p = raw ? JSON.parse(raw) : { skills: [] };
            p.skills = (p.skills || []).filter(s => s.toLowerCase() !== skill.toLowerCase());
            localStorage.setItem('profile_data', JSON.stringify(p));
            // update selects
            const profileSel = document.getElementById('profileSkills'); if(profileSel) sortSelectOptions(profileSel);
            populatePublicSkills();
        }catch(e){console.error(e)}
    }

    if (saveProfileBtn) saveProfileBtn.addEventListener('click', saveProfile);
    if (resetProfileBtn) resetProfileBtn.addEventListener('click', function(){
        if (profileName) profileName.value = '';
        if (profileOccupation) profileOccupation.value = '';
        if (profileExperience) profileExperience.value = '';
        if (profileProjectsCount) profileProjectsCount.value = '';
        if (profileProjectsDetails) profileProjectsDetails.value = '';
        localStorage.removeItem('profile_data');
        applyProfileToPage({});
    });

    loadProfile();
