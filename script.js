const generateBtn = document.getElementById('generateBtn');
const generateResumeBtn = document.getElementById('generateResumeBtn');
const toggleReportBtn = document.getElementById('toggleReportBtn');
const saveDraftBtn = document.getElementById('saveDraftBtn');
const scoreText = document.getElementById('scoreText');
const progressFill = document.getElementById('progressFill');
const scoreValue = document.getElementById('scoreValue');
const scoreCaption = document.getElementById('scoreCaption');
const heroScore = document.getElementById('heroScore');
const insight1 = document.getElementById('insight1');
const insight2 = document.getElementById('insight2');
const insight3 = document.getElementById('insight3');
const statusMessage = document.getElementById('statusMessage');

function setStatus(message, isSuccess = true) {
    statusMessage.textContent = message;
    statusMessage.style.color = isSuccess ? '#0f6fff' : '#ef4444';
}

function calculateScore() {
    const fullName = document.getElementById('fullName').value.trim();
    const jobRole = document.getElementById('jobRole').value.trim();
    const summary = document.getElementById('summary').value.trim();
    const skills = document.getElementById('skills').value.trim();
    const email = document.getElementById('email').value.trim();

    let score = 40;

    if (fullName) score += 12;
    if (jobRole) score += 14;
    if (summary.length > 80) score += 14;
    if (skills) score += 12;
    if (email) score += 6;

    if (summary.toLowerCase().includes('led') || summary.toLowerCase().includes('managed')) score += 5;
    if (skills.toLowerCase().includes('python') || skills.toLowerCase().includes('sql')) score += 4;

    score = Math.min(score, 98);
    return score;
}

function updateInsights(score) {
    if (score >= 85) {
        insight1.textContent = 'Excellent keyword alignment for this role.';
        insight2.textContent = 'Achievements and metrics are clearly highlighted.';
        insight3.textContent = 'Formatting is ATS-friendly and easy to scan.';
    } else if (score >= 70) {
        insight1.textContent = 'Add a few more role-specific keywords.';
        insight2.textContent = 'Include measurable results in your bullet points.';
        insight3.textContent = 'Simplify formatting for better parsing.';
    } else {
        insight1.textContent = 'Add the job title and core skills to improve match.';
        insight2.textContent = 'Expand your summary with more impact-driven language.';
        insight3.textContent = 'Reduce tables and graphics to improve ATS readability.';
    }
}

function updateScoreUI() {
    const score = calculateScore();

    scoreText.textContent = `${score}%`;
    scoreValue.textContent = `${score}%`;
    heroScore.textContent = `${score}%`;
    progressFill.style.width = `${score}%`;

    const ring = document.querySelector('.score-ring');
    ring.style.background = `conic-gradient(var(--primary) ${score * 3.6}deg, #dbeafe 0deg)`;

    if (score >= 85) {
        scoreCaption.textContent = 'Your resume is highly optimized for ATS systems.';
    } else if (score >= 70) {
        scoreCaption.textContent = 'Good baseline. A few edits can push your score higher.';
    } else {
        scoreCaption.textContent = 'More tailoring is needed to improve ATS match.';
    }

    updateInsights(score);
}

function syncTemplate(name) {
    document.body.dataset.template = name;
    setStatus(`Template switched to ${name} view`);
}

function applyFilter(filter) {
    document.querySelectorAll('.job-item').forEach((item) => {
        const matches = filter === 'all' || item.dataset.status === filter;
        item.classList.toggle('hidden', !matches);
    });
}

document.querySelectorAll('.action-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
        document.querySelectorAll('.action-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        setStatus(`${pill.textContent} mode selected`);
    });
});

document.querySelectorAll('.template-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
        document.querySelectorAll('.template-tile').forEach((t) => t.classList.remove('active'));
        tile.classList.add('active');
        syncTemplate(tile.dataset.template);
    });
});

document.querySelectorAll('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        button.classList.add('active');
        applyFilter(button.dataset.filter);
    });
});

document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
        const skillsInput = document.getElementById('skills');
        const current = skillsInput.value.trim();
        const nextValue = current ? `${current}, ${chip.textContent}` : chip.textContent;
        skillsInput.value = nextValue;
        updateScoreUI();
        setStatus(`${chip.textContent} added to your skills`);
    });
});

document.querySelectorAll('.action-btn').forEach((button) => {
    button.addEventListener('click', () => {
        const label = button.textContent.trim();
        if (label === 'Tailor Resume') {
            setStatus('Resume tailored for the selected role');
        } else if (label === 'Check Keywords') {
            setStatus('Keyword scan completed');
        } else if (label === 'Export PDF') {
            setStatus('PDF export is ready');
        }
    });
});

generateBtn.addEventListener('click', () => {
    updateScoreUI();
    setStatus('Resume analysis refreshed');
});

generateResumeBtn.addEventListener('click', () => {
    updateScoreUI();
    setStatus('Resume generated successfully');
});

toggleReportBtn.addEventListener('click', () => {
    const current = scoreCaption.textContent;
    scoreCaption.textContent = current.includes('ATS report')
        ? 'Your resume is highly optimized for ATS systems.'
        : 'ATS report ready: keyword coverage, format check, and recruiter match summary.';
    setStatus('ATS report toggled');
});

saveDraftBtn.addEventListener('click', () => {
    const draft = {
        fullName: document.getElementById('fullName').value,
        jobRole: document.getElementById('jobRole').value,
        email: document.getElementById('email').value,
        summary: document.getElementById('summary').value,
        skills: document.getElementById('skills').value,
    };
    localStorage.setItem('resumeDraft', JSON.stringify(draft));
    setStatus('Draft saved locally');
});

document.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
        updateScoreUI();
    });
});

const savedDraft = localStorage.getItem('resumeDraft');
if (savedDraft) {
    const draft = JSON.parse(savedDraft);
    document.getElementById('fullName').value = draft.fullName || '';
    document.getElementById('jobRole').value = draft.jobRole || '';
    document.getElementById('email').value = draft.email || '';
    document.getElementById('summary').value = draft.summary || '';
    document.getElementById('skills').value = draft.skills || '';
}

updateScoreUI();
applyFilter('all');
